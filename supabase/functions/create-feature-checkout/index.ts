import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-FEATURE-CHECKOUT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { feature_key, billing_cycle = 'monthly' } = await req.json();
    logStep("Feature requested", { feature_key, billing_cycle });

    if (!feature_key) {
      throw new Error("feature_key is required");
    }

    // Get feature from database
    const { data: feature, error: featureError } = await supabase
      .from('available_features')
      .select('*')
      .eq('feature_key', feature_key)
      .eq('is_active', true)
      .single();

    if (featureError || !feature) {
      throw new Error(`Feature not found: ${feature_key}`);
    }

    // Determine which price ID to use
    const priceId = billing_cycle === 'yearly' 
      ? feature.stripe_yearly_price_id 
      : feature.stripe_monthly_price_id;

    if (!priceId) {
      throw new Error(`No Stripe price configured for ${feature.name} (${billing_cycle})`);
    }

    logStep("Feature found", { 
      featureName: feature.name, 
      priceId,
      billingCycle: billing_cycle 
    });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check for existing customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId: string | undefined;
    
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    }

    // Check if user is founding member (they shouldn't be buying features)
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_founding_member')
      .eq('id', user.id)
      .single();

    if (profile?.is_founding_member && feature.is_founding_member_included) {
      throw new Error("This feature is already included with your Founding Membership");
    }

    // Check if user already has this feature
    const { data: existingSubscription } = await supabase
      .from('feature_subscriptions')
      .select('id')
      .eq('user_id', user.id)
      .eq('feature_name', feature_key)
      .eq('status', 'active')
      .single();

    if (existingSubscription) {
      throw new Error("You already have an active subscription for this feature");
    }

    const origin = req.headers.get("origin") || "https://findyourmentor.lovable.app";
    
    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: `${origin}/toolbox?success=true&feature=${feature_key}`,
      cancel_url: `${origin}/toolbox`,
      metadata: {
        user_id: user.id,
        feature_key: feature_key,
        feature_name: feature.name,
        billing_cycle: billing_cycle,
        type: 'feature_subscription'
      },
      subscription_data: {
        metadata: {
          user_id: user.id,
          feature_key: feature_key,
          feature_name: feature.name,
          billing_cycle: billing_cycle,
          type: 'feature_subscription'
        },
      },
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(JSON.stringify({ url: session.url, sessionId: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
