import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-FOUNDING-MEMBER-ACCOUNT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { session_id, password } = await req.json();
    
    if (!session_id || !password) {
      throw new Error("Session ID and password are required");
    }

    logStep("Processing account creation", { sessionId: session_id });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    if (session.payment_status !== 'paid') {
      throw new Error("Payment not completed");
    }

    logStep("Payment verified", { paymentStatus: session.payment_status });

    const userEmail = session.metadata?.user_email;
    const userName = session.metadata?.user_name;
    const userPhone = session.metadata?.user_phone;
    const interestedServices = session.metadata?.interested_services;

    if (!userEmail || !userName) {
      throw new Error("Missing user information in session metadata");
    }

    // Check if user already exists
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('email', userEmail)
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
    } else {
      // Create new user account with the password they set
      const { data: newUser, error: signUpError } = await supabaseClient.auth.admin.createUser({
        email: userEmail,
        password: password,
        email_confirm: true,
        user_metadata: {
          full_name: userName,
          phone: userPhone,
          account_type: 'finder',
          is_founding_member: true
        }
      });

      if (signUpError) throw signUpError;
      userId = newUser.user.id;
      logStep("Created new user account", { userId });
    }

    // Generate referral code
    const emailPrefix = userEmail.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    const randomSuffix = Math.random().toString(36).substring(2, 6);
    const referralCode = `${emailPrefix}${randomSuffix}`;

    // Create/update profile - now active since payment is complete, with affiliate access
    const { error: profileError } = await supabaseClient
      .from('profiles')
      .upsert({
        id: userId,
        full_name: userName,
        email: userEmail,
        phone: userPhone || null,
        is_founding_member: true,
        membership_type: 'founding',
        account_type: 'finder',
        account_status: 'active',
        is_pap_affiliate: true, // Grant affiliate access
        pap_affiliate_id: userEmail,
        pap_refid: userEmail,
        referral_code: referralCode,
        verified_at: new Date().toISOString(),
        activation_date: new Date().toISOString()
      });

    if (profileError) {
      logStep("Profile creation error", { error: profileError });
      throw profileError;
    }

    logStep("Account activated successfully - founding member");

    // Create founding membership record with session_id and interested_services
    const interestedServicesArray = interestedServices ? JSON.parse(interestedServices) : [];
    const { data: membershipData, error: membershipError } = await supabaseClient
      .from('memberships')
      .insert({
        user_id: userId,
        membership_type: 'founding',
        purchase_price_cents: 50, // TEST: $0.50
        payment_status: 'completed',
        stripe_session_id: session_id,
        interested_services: interestedServicesArray,
        commission_eligible: true,
        purchased_at: new Date().toISOString()
      })
      .select()
      .single();

    if (membershipError) {
      logStep("Membership record creation error", { error: membershipError });
      throw membershipError;
    }

    logStep("Membership record created successfully", { membershipId: membershipData.id });

    // Update affiliate tracking to "Paid" status
    try {
      const { error: updateClickError } = await supabaseClient
        .from('affiliate_clicks_backup')
        .update({
          status: 'paid',
          conversion_value_cents: 50, // TEST: $0.50 founding membership
          converted_at: new Date().toISOString()
        })
        .eq('session_id', session_id)
        .eq('status', 'form_filled_out');

      if (updateClickError) {
        logStep("Error updating affiliate click to paid status", { error: updateClickError });
      } else {
        logStep("Successfully updated affiliate tracking to paid status");
      }

      // Get the referral info from the session metadata or affiliate_clicks_backup
      const { data: clickData } = await supabaseClient
        .from('affiliate_clicks_backup')
        .select('referrer_email')
        .eq('session_id', session_id)
        .eq('status', 'paid')
        .maybeSingle();

      if (clickData?.referrer_email) {
        // Check if affiliate_referrals record exists
        const { data: existingReferral } = await supabaseClient
          .from('affiliate_referrals')
          .select('*')
          .eq('referred_user_id', userId)
          .eq('referrer_email', clickData.referrer_email)
          .maybeSingle();

        if (existingReferral) {
          // Update existing referral
          await supabaseClient
            .from('affiliate_referrals')
            .update({
              status: 'converted',
              converted_at: new Date().toISOString(),
              conversion_value_cents: 50 // TEST: $0.50
            })
            .eq('id', existingReferral.id);
          
          logStep("Updated existing affiliate referral to paid", { referralId: existingReferral.id });
        } else {
          // Create new affiliate_referrals record
          const { data: newReferral, error: referralError } = await supabaseClient
            .from('affiliate_referrals')
            .insert({
              referrer_email: clickData.referrer_email,
              referred_user_id: userId,
              status: 'converted',
              converted_at: new Date().toISOString(),
              conversion_value_cents: 50, // TEST: $0.50
              referral_code: clickData.referrer_email
            })
            .select()
            .single();

          if (referralError) {
            logStep("Error creating affiliate referral record", { error: referralError });
          } else {
            logStep("Created new affiliate referral record", { referralId: newReferral.id });
          }
        }

        // Calculate and create affiliate commission
        try {
          // Get referrer's profile to check membership type
          const { data: referrerProfile } = await supabaseClient
            .from('profiles')
            .select('id, email, membership_type, is_founding_member')
            .eq('email', clickData.referrer_email)
            .maybeSingle();

          if (referrerProfile) {
            // Founding members get 20% commission
            const commissionRate = referrerProfile.is_founding_member || referrerProfile.membership_type === 'founding' ? 0.20 : 0.10;
            const commissionAmount = Math.round(50 * commissionRate); // TEST: $0.50 * 20% = $0.10

            const { error: commissionError } = await supabaseClient
              .from('affiliate_commissions')
              .insert({
                affiliate_user_id: referrerProfile.id,
                membership_id: membershipData.id,
                commission_type: 'direct',
                commission_rate: commissionRate,
                commission_amount_cents: commissionAmount,
                status: 'pending'
              });

            if (commissionError) {
              logStep("Error creating affiliate commission", { error: commissionError });
            } else {
              logStep("Created affiliate commission", { 
                affiliateUserId: referrerProfile.id, 
                commissionAmount, 
                rate: commissionRate 
              });
            }
          }
        } catch (commissionError) {
          logStep("Non-fatal error calculating commission", { error: commissionError });
        }
      }
    } catch (affiliateTrackingError) {
      logStep("Non-fatal error updating affiliate tracking", { error: affiliateTrackingError });
    }

    // Send welcome email with affiliate links via GoHighLevel webhook
    try {
      const ghlWebhookUrl = "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/11570753-3930-453e-ad29-52cc40774690";
      
      // Generate affiliate link
      const affiliateLink = `${req.headers.get("origin")}/founding-member-registration?ref=${encodeURIComponent(userEmail)}`;
      
      // Craft the complete welcome email HTML
      const emailSubject = "Welcome to Find Your Mentor - Your Founding Member Benefits Await! 🎉";
      const emailSubjectPlain = "Welcome to Find Your Mentor - Your Founding Member Benefits Await!";
      
      const emailBodyPlain = `Dear ${userName},

Congratulations and welcome to the Find Your Mentor family!

We're thrilled to have you as one of our exclusive Founding Members. You're now part of an elite community dedicated to meaningful mentorship connections that transform lives and careers.

YOUR EXCLUSIVE FOUNDING MEMBER BENEFITS:
- Lifetime Access to all platform features
- Priority Matching with top-tier mentors
- Exclusive Events and networking opportunities
- Early Access to new features and programs
- Founding Member Badge on your profile
- Affiliate Program with generous commissions

START EARNING WITH YOUR UNIQUE AFFILIATE LINK

As a Founding Member, you have access to our exclusive affiliate program. Share your unique link with friends, colleagues, and your network to earn commissions on every successful referral!

Your Unique Affiliate Link:
${affiliateLink}

HOW YOUR AFFILIATE PROGRAM WORKS:
- 20% Commission on all Founding Member referrals you bring in
- 10% Commission on regular membership referrals
- Real-time tracking of your clicks and conversions
- Monthly payouts directly to your preferred payment method
- Full transparency with detailed reporting in your dashboard

NEXT STEPS TO GET STARTED:
1. Complete Your Profile: Set up your profile to start connecting with mentors
2. Browse Mentors: Explore our curated list of verified mentors in your field
3. Share Your Link: Start sharing your affiliate link to earn commissions
4. Book Your First Session: Schedule a mentorship session that fits your goals
5. Join Our Community: Participate in exclusive Founding Member events

Pro Tip: The best time to start is now! Log in to your account and complete your profile to unlock the full potential of your Founding Membership.

If you have any questions or need assistance getting started, our support team is here to help. Simply reply to this email or reach out through your member dashboard.

Thank you for believing in our mission to create meaningful mentorship connections. We're excited to see the impact you'll make!

Welcome aboard,
The Find Your Mentor Team

Complete Your Profile: ${req.headers.get("origin")}/profile-setup

---
Find Your Mentor
Connecting mentors and mentees for transformative growth

You're receiving this email because you became a Founding Member at Find Your Mentor.
Payment Amount: $0.50 (TEST) | Payment Status: Completed
Transaction ID: ${session_id}`;
      
      const emailBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; }
    .highlight-box { background: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }
    .affiliate-link { background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; font-weight: bold; }
    .benefits { background: #f0f4ff; padding: 20px; border-radius: 5px; margin: 20px 0; }
    .benefit-item { padding: 10px 0; border-bottom: 1px solid #d0d7e8; }
    .benefit-item:last-child { border-bottom: none; }
    .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; border-radius: 0 0 10px 10px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0; font-size: 28px;">🎉 Welcome to Find Your Mentor!</h1>
      <p style="margin: 10px 0 0 0; font-size: 16px;">You're Now a Founding Member</p>
    </div>
    
    <div class="content">
      <p style="font-size: 18px;"><strong>Dear ${userName},</strong></p>
      
      <p>Congratulations and welcome to the Find Your Mentor family! 🌟</p>
      
      <p>We're thrilled to have you as one of our exclusive <strong>Founding Members</strong>. You're now part of an elite community dedicated to meaningful mentorship connections that transform lives and careers.</p>
      
      <div class="highlight-box">
        <h3 style="margin-top: 0; color: #667eea;">🎁 Your Exclusive Founding Member Benefits:</h3>
        <div class="benefits">
          <div class="benefit-item">✅ <strong>Lifetime Access</strong> to all platform features</div>
          <div class="benefit-item">✅ <strong>Priority Matching</strong> with top-tier mentors</div>
          <div class="benefit-item">✅ <strong>Exclusive Events</strong> and networking opportunities</div>
          <div class="benefit-item">✅ <strong>Early Access</strong> to new features and programs</div>
          <div class="benefit-item">✅ <strong>Founding Member Badge</strong> on your profile</div>
          <div class="benefit-item">✅ <strong>Affiliate Program</strong> with generous commissions</div>
        </div>
      </div>
      
      <h3 style="color: #667eea;">🚀 Start Earning with Your Unique Affiliate Link</h3>
      
      <p>As a Founding Member, you have access to our exclusive affiliate program. Share your unique link with friends, colleagues, and your network to earn commissions on every successful referral!</p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${affiliateLink}" class="affiliate-link" style="color: white;">🔗 Your Unique Affiliate Link</a>
        <p style="font-size: 14px; color: #666; margin-top: 10px;">Click to copy: <code style="background: #f0f0f0; padding: 5px 10px; border-radius: 3px;">${affiliateLink}</code></p>
      </div>
      
      <div class="highlight-box">
        <h4 style="margin-top: 0;">💰 How Your Affiliate Program Works:</h4>
        <ul style="margin: 10px 0; padding-left: 20px;">
          <li><strong>20% Commission</strong> on all Founding Member referrals you bring in</li>
          <li><strong>10% Commission</strong> on regular membership referrals</li>
          <li>Real-time tracking of your clicks and conversions</li>
          <li>Monthly payouts directly to your preferred payment method</li>
          <li>Full transparency with detailed reporting in your dashboard</li>
        </ul>
      </div>
      
      <h3 style="color: #667eea;">🎯 Next Steps to Get Started:</h3>
      
      <ol style="line-height: 2;">
        <li><strong>Complete Your Profile:</strong> Set up your profile to start connecting with mentors</li>
        <li><strong>Browse Mentors:</strong> Explore our curated list of verified mentors in your field</li>
        <li><strong>Share Your Link:</strong> Start sharing your affiliate link to earn commissions</li>
        <li><strong>Book Your First Session:</strong> Schedule a mentorship session that fits your goals</li>
        <li><strong>Join Our Community:</strong> Participate in exclusive Founding Member events</li>
      </ol>
      
      <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px;">
        <p style="margin: 0;"><strong>💡 Pro Tip:</strong> The best time to start is now! Log in to your account and complete your profile to unlock the full potential of your Founding Membership.</p>
      </div>
      
      <p>If you have any questions or need assistance getting started, our support team is here to help. Simply reply to this email or reach out through your member dashboard.</p>
      
      <p>Thank you for believing in our mission to create meaningful mentorship connections. We're excited to see the impact you'll make!</p>
      
      <p style="margin-top: 30px;">
        <strong>Welcome aboard,</strong><br>
        The Find Your Mentor Team
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${req.headers.get("origin")}/profile-setup" style="background: #28a745; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Complete Your Profile Now →</a>
      </div>
    </div>
    
    <div class="footer">
      <p><strong>Find Your Mentor</strong></p>
      <p>Connecting mentors and mentees for transformative growth</p>
      <p style="font-size: 12px; margin-top: 15px;">You're receiving this email because you became a Founding Member at Find Your Mentor.<br>
      Payment Amount: $0.50 (TEST) | Payment Status: Completed<br>
      Transaction ID: ${session_id}</p>
    </div>
  </div>
</body>
</html>
      `;
      
      const webhookData = {
        email: userEmail,
        full_name: userName,
        first_name: userName.split(' ')[0] || userName,
        last_name: userName.split(' ').slice(1).join(' ') || '',
        phone: userPhone || '',
        interested_services: interestedServices || '',
        membership_type: 'founding',
        account_status: 'active',
        payment_amount: '$0.50', // TEST AMOUNT
        payment_status: 'completed',
        stripe_session_id: session_id,
        activation_date: new Date().toISOString(),
        affiliate_link: affiliateLink,
        email_subject: emailSubject,
        email_subject_plain: emailSubjectPlain,
        email_body: emailBody,
        email_body_plain: emailBodyPlain,
        source: 'Find Your Mentor - Founding Member Account Created',
        event_type: 'founding_member_welcome'
      };

      logStep("Sending welcome email webhook to GoHighLevel", { url: ghlWebhookUrl, email: userEmail });

      const webhookResponse = await fetch(ghlWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData)
      });

      if (webhookResponse.ok) {
        logStep("GoHighLevel welcome email webhook sent successfully", { status: webhookResponse.status });
      } else {
        const responseText = await webhookResponse.text();
        logStep("GoHighLevel welcome email webhook failed", { status: webhookResponse.status, response: responseText });
      }
    } catch (webhookError) {
      logStep("GoHighLevel welcome email webhook error", { error: webhookError });
    }

    // Store payment record
    const { error: contactError } = await supabaseClient
      .from('contact_submissions')
      .insert({
        first_name: userName.split(' ')[0] || userName,
        last_name: userName.split(' ').slice(1).join(' ') || '',
        email: userEmail,
        subject: 'Founding Membership Payment Completed',
        message: `Phone: ${userPhone || 'Not provided'}\n\nInterested Services: ${interestedServices || 'None specified'}\n\nStripe Session ID: ${session_id}\nPayment Amount: $0.50 (TEST)\nPayment Status: Completed`,
        status: 'founding_member_paid'
      });

    if (contactError) {
      logStep("Contact submission error", { error: contactError });
    }

    return new Response(JSON.stringify({ 
      success: true,
      userId,
      message: "Account created successfully"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-founding-member-account", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
