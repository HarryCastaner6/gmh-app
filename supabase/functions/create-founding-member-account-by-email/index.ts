import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-FOUNDING-ACCOUNT-BY-EMAIL] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email, password } = await req.json();
    
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    logStep("Processing account creation", { email: normalizedEmail });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // Verify founding membership invitation exists
    const { data: invitation, error: invitationError } = await supabaseClient
      .from('founding_member_invitations')
      .select('id, membership_id, recipient_email')
      .ilike('recipient_email', normalizedEmail)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (invitationError || !invitation) {
      throw new Error("No founding member invitation found for this email");
    }

    logStep("Invitation found", { invitationId: invitation.id, membershipId: invitation.membership_id });

    // Get membership details if available
    let membershipId = invitation.membership_id;
    let existingMembership = null;
    
    if (membershipId) {
      const { data: membershipData } = await supabaseClient
        .from('memberships')
        .select('id, user_id, purchase_price_cents, referrer_id')
        .eq('id', membershipId)
        .maybeSingle();
      existingMembership = membershipData;
      logStep("Existing membership check", { found: !!membershipData, membershipData });
    }

    // Check if user already exists
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('id, email, account_status')
      .eq('email', normalizedEmail)
      .maybeSingle();

    let userId;

    if (existingProfile) {
      // Check if auth user exists
      const { data: adminUser, error: getUserErr } = await supabaseClient.auth.admin.getUserById(existingProfile.id);
      if (!adminUser?.user || getUserErr) {
        logStep("Auth user missing, creating new user", { profileId: existingProfile.id });
        const { data: newUser, error: createError } = await supabaseClient.auth.admin.createUser({
          email: normalizedEmail,
          password,
          email_confirm: true,
          user_metadata: {
            full_name: normalizedEmail.split('@')[0],
            account_type: 'finder',
            is_founding_member: true
          }
        });
        if (createError) throw createError;
        userId = newUser.user.id;
        // Remove stale profile to avoid duplicates
        await supabaseClient.from('profiles').delete().eq('id', existingProfile.id);
        logStep("New auth user created and old profile removed", { newUserId: userId });
      } else {
        // Update password for existing user
        logStep("Updating password for existing user", { userId: existingProfile.id });
        const { error: updateError } = await supabaseClient.auth.admin.updateUserById(
          existingProfile.id,
          { password }
        );
        if (updateError) throw updateError;
        userId = existingProfile.id;
      }
    } else {
      // Create new user
      logStep("Creating new user");
      const { data: newUser, error: createError } = await supabaseClient.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: normalizedEmail.split('@')[0],
          account_type: 'finder',
          is_founding_member: true
        }
      });

      if (createError) throw createError;
      userId = newUser.user.id;
      logStep("User created", { userId });
    }

    // Update or create profile
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .upsert({
        id: userId,
        email: normalizedEmail,
        account_status: 'active',
        is_founding_member: true,
        is_pap_affiliate: true,
        activation_date: new Date().toISOString(),
        membership_type: 'founding'
      });

    if (profileError) throw profileError;
    logStep("Profile updated");

    // Update or create membership record if needed (non-blocking)
    try {
      if (existingMembership?.id) {
        logStep("Attempting to update existing membership", { membershipId: existingMembership.id });
        const { error: membershipUpdateError } = await supabaseClient
          .from('memberships')
          .update({
            user_id: userId,
            status: 'active',
            updated_at: new Date().toISOString()
          })
          .eq('id', existingMembership.id);

        if (membershipUpdateError) throw membershipUpdateError;
        logStep("Membership activated", { membershipId: existingMembership.id });
      } else {
        logStep("Creating new membership (no existing membership found)");
        // Determine next numeric membership number
        const { data: lastMembership } = await supabaseClient
          .from('memberships')
          .select('membership_number')
          .order('membership_number', { ascending: false })
          .limit(1)
          .maybeSingle();
        const nextNumber = (lastMembership?.membership_number && typeof lastMembership.membership_number === 'number')
          ? (lastMembership.membership_number as number) + 1
          : 100000;
        
        // Create new membership if one doesn't exist
        const { error: createMembershipError } = await supabaseClient
          .from('memberships')
          .insert({
            user_id: userId,
            membership_type: 'founding',
            membership_number: nextNumber,
            status: 'active',
            purchase_price_cents: 99700,
            commission_eligible: true
          });

        if (createMembershipError) throw createMembershipError;
        logStep("Membership created", { membershipNumber: nextNumber });
      }
    } catch (membershipErr) {
      const msg = membershipErr instanceof Error ? membershipErr.message : JSON.stringify(membershipErr);
      logStep("Membership handling failed - continuing without blocking", { error: msg, membershipErr });
      // Intentionally do not throw to allow account creation to succeed
    }

    return new Response(JSON.stringify({ 
      success: true,
      user_id: userId,
      message: "Account created successfully"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    logStep("ERROR", { message: errorMessage, error });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
