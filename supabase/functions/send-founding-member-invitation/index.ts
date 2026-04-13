import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-FOUNDING-INVITATION] ${step}${detailsStr}`);
};

function generateSecureToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email, full_name, test_mode = false } = await req.json();
    
    if (!email || !full_name) {
      throw new Error("Email and full name are required");
    }

    logStep("Processing invitation", { email, full_name, test_mode });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if user already has an account
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('id, email, is_founding_member, account_status')
      .eq('email', email)
      .maybeSingle();

    if (existingProfile && existingProfile.account_status === 'active' && !test_mode) {
      logStep("User already has active account", { email });
      return new Response(JSON.stringify({ 
        success: false,
        message: "User already has an active account" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 400,
      });
    }
    
    // In test mode, allow resending even if account exists
    if (test_mode && existingProfile && existingProfile.account_status === 'active') {
      logStep("Test mode: Sending invitation to existing active account", { email });
    }

    // Generate secure invitation token
    const invitationToken = generateSecureToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiration

    // Find or create membership record
    let membershipId;
    if (existingProfile?.id) {
      // Update existing membership
      const { data: membership } = await supabaseClient
        .from('memberships')
        .select('id')
        .eq('user_id', existingProfile.id)
        .eq('membership_type', 'founding')
        .maybeSingle();

      if (membership) {
        membershipId = membership.id;
        await supabaseClient
          .from('memberships')
          .update({
            invitation_token: invitationToken,
            invitation_sent_at: new Date().toISOString(),
            invitation_expires_at: expiresAt.toISOString()
          })
          .eq('id', membershipId);
      }
    }

    // Create invitation tracking record
    const { data: invitation, error: invitationError } = await supabaseClient
      .from('founding_member_invitations')
      .insert({
        membership_id: membershipId,
        recipient_email: email,
        recipient_name: full_name,
        invitation_token: invitationToken,
        expires_at: expiresAt.toISOString(),
        status: 'sent'
      })
      .select()
      .single();

    if (invitationError) throw invitationError;

    logStep("Invitation record created", { invitationId: invitation.id });

    // Generate setup link (use request origin for test mode, production URL otherwise)
    const publicSiteUrl = test_mode 
      ? req.headers.get("origin") || "https://findyourmentor.com"
      : Deno.env.get("PUBLIC_SITE_URL") || "https://findyourmentor.com";
    const setupLink = `${publicSiteUrl}/founding-member-setup`;

    // Send email via GoHighLevel webhook
    const ghlWebhookUrl = "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/76f146e6-a831-4214-b986-40e10665510e";
    
    const firstName = full_name.split(' ')[0] || full_name;
    const affiliateLink = `https://findyourmentor.com/founding-member-registration?ref=${encodeURIComponent(email)}`;
    
    const emailSubject = test_mode 
      ? `Set Up Your Find Your Mentor Founding Member Account (TEST)` 
      : `Set Up Your Find Your Mentor Founding Member Account`;
    
    const expiration_date = expiresAt.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
    
    const webhookData = {
      email: email,
      full_name: full_name,
      first_name: firstName,
      last_name: full_name.split(' ').slice(1).join(' ') || '',
      setup_link: setupLink,
      affiliate_link: affiliateLink,
      invitation_token: invitationToken,
      expires_at: expiresAt.toISOString(),
      expiration_date: expiration_date,
      email_subject: emailSubject,
      greeting: `Dear ${firstName}`,
      intro_message: `Thank you for your founding member purchase! We're excited to have you join the Find Your Mentor community.`,
      test_banner: test_mode ? '⚠️ THIS IS A TEST EMAIL ⚠️' : '',
      setup_heading: 'COMPLETE YOUR ACCOUNT SETUP',
      setup_instructions: 'To access your exclusive founding member benefits and affiliate links, please complete your account setup by clicking the button below:',
      link_expiry_notice: 'This secure link will expire in 7 days.',
      benefits_heading: 'YOUR EXCLUSIVE FOUNDING MEMBER BENEFITS',
      benefit_1: 'Lifetime Access to all platform features',
      benefit_2: 'Priority Matching with top-tier mentors',
      benefit_3: 'Exclusive Events and networking opportunities',
      benefit_4: 'Early Access to new features and programs',
      benefit_5: 'Founding Member Badge on your profile',
      benefit_6: 'Affiliate Program with generous commissions (20% on founding member referrals!)',
      affiliate_heading: 'YOUR AFFILIATE LINK',
      affiliate_description: 'Once you complete setup, you will have access to your unique affiliate link:',
      commission_heading: 'Share this link to earn:',
      commission_1: '20% Commission on all Founding Member referrals',
      commission_2: '10% Commission on regular membership referrals',
      commission_3: 'Real-time tracking and monthly payouts',
      help_heading: 'NEED HELP?',
      help_text: 'If you have any questions or need assistance, reply to this email or contact our support team.',
      closing_message: 'Welcome to the Find Your Mentor family!',
      signature: 'The Find Your Mentor Team',
      footer_text: `This invitation expires on ${expiration_date}`,
      source: 'Find Your Mentor - Founding Member Invitation',
      event_type: 'founding_member_invitation',
      test_mode: test_mode
    };

    logStep("Sending invitation email via GoHighLevel", { url: ghlWebhookUrl, dataKeys: Object.keys(webhookData) });

    const webhookResponse = await fetch(ghlWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookData)
    });

    const responseText = await webhookResponse.text();
    
    if (webhookResponse.ok) {
      logStep("Invitation email sent successfully", { 
        status: webhookResponse.status,
        response: responseText 
      });
    } else {
      logStep("Invitation email webhook failed", { 
        status: webhookResponse.status, 
        statusText: webhookResponse.statusText,
        response: responseText,
        sentData: webhookData
      });
      
      // Still continue - don't fail the whole invitation if webhook fails
      console.error('GoHighLevel webhook error:', {
        url: ghlWebhookUrl,
        status: webhookResponse.status,
        response: responseText
      });
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: test_mode ? "Test invitation sent successfully" : "Invitation sent successfully",
      invitation_id: invitation.id,
      setup_link: setupLink
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in send-founding-member-invitation", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});