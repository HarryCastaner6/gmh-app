import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ADMIN-CREATE-FOUNDING-MEMBER] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email, password, full_name, phone, interested_services } = await req.json();
    
    if (!email || !password || !full_name) {
      throw new Error("Email, password, and full name are required");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if user already exists
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();
    
    let userId;
    
    if (existingProfile) {
      userId = existingProfile.id;
      logStep("Found existing user via profile", { userId });
      
      // Update password for existing user
      const { error: updateError } = await supabaseClient.auth.admin.updateUserById(
        userId,
        { password: password }
      );
      
      if (updateError) throw updateError;
      logStep("Updated password for existing user");
      
      // Generate referral code
      const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      const referralCode = `${emailPrefix}${randomSuffix}`;

      // Update profile to founding member
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .update({
          full_name: full_name,
          phone: phone || null,
          is_founding_member: true,
          membership_type: 'founding',
          account_status: 'active',
          is_pap_affiliate: true,
          pap_affiliate_id: email,
          pap_refid: email,
          referral_code: referralCode,
          verified_at: new Date().toISOString(),
          activation_date: new Date().toISOString()
        })
        .eq('id', userId);

      if (profileError) throw profileError;
      logStep("Updated existing profile to founding member");
    } else {
      // Generate referral code
      const emailPrefix = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      const referralCode = `${emailPrefix}${randomSuffix}`;

      // Create new user account
      const { data: newUser, error: signUpError } = await supabaseClient.auth.admin.createUser({
        email: email,
        password: password,
        email_confirm: true,
        user_metadata: {
          full_name: full_name,
          phone: phone,
          account_type: 'finder',
          is_founding_member: true
        }
      });

      if (signUpError) throw signUpError;
      userId = newUser.user.id;
      logStep("Created new user account", { userId });

      // Create profile
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .insert({
          id: userId,
          full_name: full_name,
          email: email,
          phone: phone || null,
          is_founding_member: true,
          membership_type: 'founding',
          account_type: 'finder',
          account_status: 'active',
          is_pap_affiliate: true,
          pap_affiliate_id: email,
          pap_refid: email,
          referral_code: referralCode,
          verified_at: new Date().toISOString(),
          activation_date: new Date().toISOString()
        });

      if (profileError) throw profileError;
      logStep("Created founding member profile");
    }

    // Generate affiliate link
    const affiliateLink = `${req.headers.get("origin")}/founding-member-registration?ref=${encodeURIComponent(email)}`;

    return new Response(JSON.stringify({ 
      success: true,
      userId,
      email,
      affiliateLink,
      message: "Founding member account created successfully"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in admin-create-founding-member", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
