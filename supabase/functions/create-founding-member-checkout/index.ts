import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-FOUNDING-MEMBER-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { userInfo, referralCode } = await req.json();
    
    if (!userInfo || !userInfo.fullName || !userInfo.email) {
      throw new Error("User information is required");
    }

    logStep("User info received", { email: userInfo.email, name: userInfo.fullName, referralCode });

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if a Stripe customer already exists for this email
    const customers = await stripe.customers.list({ 
      email: userInfo.email, 
      limit: 1 
    });
    
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing Stripe customer", { customerId });
    } else {
      // Create new customer
      const customer = await stripe.customers.create({
        email: userInfo.email,
        name: userInfo.fullName,
        phone: userInfo.phone || undefined,
      });
      customerId = customer.id;
      logStep("Created new Stripe customer", { customerId });
    }

    // Determine founding membership price based on how many have been sold
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Count existing founding members
    const { count: foundingCount } = await supabaseAdmin
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('is_founding_member', true);

    const totalSold = foundingCount || 0;
    const INTRO_LIMIT = 100;
    const INTRO_PRICE_CENTS = 149700; // $1,497
    const STANDARD_PRICE_CENTS = 299700; // $2,997
    const priceCents = totalSold < INTRO_LIMIT ? INTRO_PRICE_CENTS : STANDARD_PRICE_CENTS;
    const priceLabel = totalSold < INTRO_LIMIT ? '$1,497.00 (Introductory Offer)' : '$2,997.00';

    logStep("Founding membership pricing", { totalSold, priceCents, isIntroPrice: totalSold < INTRO_LIMIT });

    // Create checkout session for founding membership
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Founding Member',
              description: totalSold < INTRO_LIMIT 
                ? `Exclusive founding membership - Introductory offer (${INTRO_LIMIT - totalSold} spots remaining at this price!)`
                : 'Exclusive founding membership with lifetime benefits',
            },
            unit_amount: priceCents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.get("origin")}/founding-member-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/founding-member-registration`,
      metadata: {
        user_email: userInfo.email,
        user_name: userInfo.fullName,
        user_phone: userInfo.phone || '',
        interested_services: JSON.stringify(userInfo.interestedServices || []),
        membership_type: 'founding'
      }
    });

    logStep("Created checkout session", { sessionId: session.id, url: session.url });

    // Track affiliate referral "Form Filled Out" status if referralCode exists
    if (referralCode) {
      logStep("Tracking form fill for affiliate referral", { referralCode });
      try {
        // Create a backup record tracking that the form was filled out
        await supabaseClient
          .from('affiliate_clicks_backup')
          .insert({
            referrer_email: referralCode,
            referral_code: referralCode,
            page_url: `founding-member-form: ${userInfo.fullName} (${userInfo.email})`,
            status: 'form_filled_out',
            session_id: session.id,
            converted_at: new Date().toISOString(),
            conversion_value_cents: 0 // Not yet paid
          });
        
    logStep("Successfully tracked form fill", { email: userInfo.email });
      } catch (referralTrackingError) {
        logStep("Non-fatal error tracking form fill", { error: referralTrackingError });
        // Don't block checkout if referral tracking fails
      }
    }

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in create-founding-member-checkout", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});