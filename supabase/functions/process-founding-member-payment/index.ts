import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PROCESS-FOUNDING-MEMBER-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { session_id } = await req.json();
    
    if (!session_id) {
      throw new Error("Session ID is required");
    }

    logStep("Processing session", { sessionId: session_id });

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

    // Store payment info in a pending state - account will be created when user sets password
    logStep("Payment verified - user will create account with password", { email: userEmail });

    // Update affiliate tracking to "Paid" status
    try {
      // Find the form_filled_out record for this session and update to paid
      const { error: updateClickError } = await supabaseClient
        .from('affiliate_clicks_backup')
        .update({
          status: 'paid',
          conversion_value_cents: session.amount_total || 149700, // Dynamic founding membership price
          converted_at: new Date().toISOString()
        })
        .eq('session_id', session_id)
        .eq('status', 'form_filled_out');

      if (updateClickError) {
        logStep("Error updating affiliate click to paid status", { error: updateClickError });
      } else {
        logStep("Successfully updated affiliate tracking to paid status");
      }

      // Also update or create the main affiliate_referrals record if exists
      // Note: We can't link to userId yet since account isn't created
    } catch (affiliateTrackingError) {
      logStep("Non-fatal error updating affiliate tracking", { error: affiliateTrackingError });
    }

    // Send account activation webhook to GoHighLevel
    try {
      const ghlWebhookUrl = "https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/11570753-3930-453e-ad29-52cc40774690";
      
      const firstName = userName.split(' ')[0] || userName;
      const affiliateLink = `https://findyourmentor.com/founding-member-registration?ref=${encodeURIComponent(userEmail)}`;
      
      const webhookData = {
        email: userEmail,
        full_name: userName,
        first_name: firstName,
        last_name: userName.split(' ').slice(1).join(' ') || '',
        phone: userPhone || '',
        interested_services: interestedServices || '',
        membership_type: 'founding',
        account_status: 'active',
        payment_amount: `$${((session.amount_total || 149700) / 100).toFixed(2)}`,
        payment_status: 'completed',
        stripe_session_id: session_id,
        activation_date: new Date().toISOString(),
        affiliate_link: affiliateLink,
        email_subject: 'Welcome to Find Your Mentor - Your Founding Member Benefits Await!',
        email_subject_plain: 'Welcome to Find Your Mentor - Your Founding Member Benefits Await!',
        email_body_plain: `Dear ${firstName},

Congratulations and welcome to the Find Your Mentor family! 

We're thrilled to have you as one of our exclusive Founding Members. You're now part of an elite community dedicated to meaningful mentorship connections that transform lives and careers.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

YOUR EXCLUSIVE FOUNDING MEMBER BENEFITS

✓ Lifetime Access to all platform features
✓ Priority Matching with top-tier mentors
✓ Exclusive Events and networking opportunities
✓ Early Access to new features and programs
✓ Founding Member Badge on your profile
✓ Affiliate Program with generous commissions

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

START EARNING WITH YOUR UNIQUE AFFILIATE LINK

As a Founding Member, you have access to our exclusive affiliate program. Share your unique link with friends, colleagues, and your network to earn commissions on every successful referral!

Your Unique Affiliate Link:
${affiliateLink}

HOW YOUR AFFILIATE PROGRAM WORKS:

• 20% Commission on all Founding Member referrals you bring in
• 10% Commission on regular membership referrals
• Real-time tracking of your clicks and conversions
• Monthly payouts directly to your preferred payment method
• Full transparency with detailed reporting in your dashboard

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NEXT STEPS TO GET STARTED

1. Complete Your Profile
   Set up your profile to start connecting with mentors

2. Browse Mentors
   Explore our curated list of verified mentors in your field

3. Share Your Link
   Start sharing your affiliate link to earn commissions

4. Book Your First Session
   Schedule a mentorship session that fits your goals

5. Join Our Community
   Participate in exclusive Founding Member events

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💡 Pro Tip: The best time to start is now! Log in to your account and complete your profile to unlock the full potential of your Founding Membership.

Complete Your Profile Now:
https://findyourmentor.com/profile-setup

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

NEED HELP?

If you have any questions or need assistance getting started, our support team is here to help. Simply reply to this email or reach out through your member dashboard.

Thank you for believing in our mission to create meaningful mentorship connections. We're excited to see the impact you'll make!

Welcome aboard,
The Find Your Mentor Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PAYMENT CONFIRMATION

Payment Amount: $${((session.amount_total || 149700) / 100).toFixed(2)}
Payment Status: Completed
Transaction ID: ${session_id}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Find Your Mentor
Connecting mentors and mentees for transformative growth

You're receiving this email because you became a Founding Member at Find Your Mentor.`,
        source: 'Find Your Mentor - Founding Member Payment Completed',
        event_type: 'founding_member_payment'
      };

      logStep("Sending account activation webhook to GoHighLevel", { url: ghlWebhookUrl, data: webhookData });

      const webhookResponse = await fetch(ghlWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData)
      });

      if (webhookResponse.ok) {
        logStep("GoHighLevel activation webhook sent successfully", { status: webhookResponse.status });
      } else {
        logStep("GoHighLevel activation webhook failed", { status: webhookResponse.status, statusText: webhookResponse.statusText });
      }
    } catch (webhookError) {
      logStep("GoHighLevel activation webhook error", { error: webhookError });
      // Don't throw the error - we don't want webhook failures to block the account activation
    }

    // Store the payment record in contact submissions for admin tracking
    const { error: contactError } = await supabaseClient
      .from('contact_submissions')
      .insert({
        first_name: userName.split(' ')[0] || userName,
        last_name: userName.split(' ').slice(1).join(' ') || '',
        email: userEmail,
        subject: 'Founding Membership Payment Completed',
        message: `Phone: ${userPhone || 'Not provided'}\n\nInterested Services: ${interestedServices || 'None specified'}\n\nStripe Session ID: ${session_id}\nPayment Amount: $${((session.amount_total || 149700) / 100).toFixed(2)}\nPayment Status: Completed`,
        status: 'founding_member_paid'
      });

    if (contactError) {
      logStep("Contact submission error", { error: contactError });
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: "Payment verified - proceed to password setup" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in process-founding-member-payment", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});