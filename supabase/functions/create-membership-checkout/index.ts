import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Get authenticated user
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated");

    const { referral_code } = await req.json();

    // Get current pricing
    const { data: pricingData, error: pricingError } = await supabaseClient
      .rpc('get_current_membership_pricing');
    
    if (pricingError) throw new Error(`Pricing error: ${pricingError.message}`);
    if (!pricingData || pricingData.length === 0) {
      throw new Error("No membership tiers available");
    }

    const currentTier = pricingData[0];
    const isGoldenCircle = currentTier.is_golden_circle;
    
    // Check if memberships are available
    if (currentTier.memberships_remaining <= 0) {
      throw new Error("No memberships available at this tier");
    }

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if user already has a membership
    const { data: existingMembership } = await supabaseClient
      .from('memberships')
      .select('*')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .single();

    if (existingMembership) {
      throw new Error("User already has an active membership");
    }

    // Find referrer if referral code provided
    let referrerId = null;
    if (referral_code) {
      const { data: referrer } = await supabaseClient
        .from('profiles')
        .select('id')
        .eq('referral_code', referral_code)
        .single();
      
      if (referrer) {
        referrerId = referrer.id;
      }
    }

    // Check for existing Stripe customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }

    // Get next membership number
    const { data: statsData } = await supabaseClient
      .from('membership_stats')
      .select('total_memberships_sold')
      .single();
    
    const nextMembershipNumber = (statsData?.total_memberships_sold || 0) + 1;

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { 
              name: currentTier.tier_name,
              description: isGoldenCircle 
                ? "Golden Circle Founding Member - Lifetime Access + Advisory Board Status"
                : `${currentTier.tier_name} Founding Member - Lifetime Access + Affiliate Benefits`
            },
            unit_amount: currentTier.price_cents,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${req.headers.get("origin")}/membership-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get("origin")}/founding-members`,
      metadata: {
        user_id: user.id,
        referrer_id: referrerId || '',
        membership_type: isGoldenCircle ? 'golden_circle' : 'founding',
        tier_name: currentTier.tier_name,
        membership_number: nextMembershipNumber.toString(),
        price_cents: currentTier.price_cents.toString()
      }
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Membership checkout error:', error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});