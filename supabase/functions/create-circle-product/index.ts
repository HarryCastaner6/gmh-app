import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CIRCLE-PRODUCT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { 
      circleId,
      name,
      description,
      priceCents,
      pricingModel,
      billingPeriod,
      currency = "usd"
    } = await req.json();

    logStep("Request data", { circleId, name, priceCents, pricingModel, billingPeriod });

    if (!circleId || !name || priceCents === undefined || !pricingModel) {
      throw new Error("Missing required fields");
    }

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
    if (!user) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // If free, no Stripe product needed
    if (pricingModel === "free" || priceCents === 0) {
      logStep("Free circle, no Stripe product needed");
      
      const { error: updateError } = await supabase
        .from("circles")
        .update({
          pricing_model: "free",
          price_cents: 0,
          updated_at: new Date().toISOString()
        })
        .eq("id", circleId)
        .eq("guide_id", user.id);

      if (updateError) throw updateError;

      return new Response(JSON.stringify({ 
        success: true,
        pricingModel: "free"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // IMPORTANT: Always create products/prices on the PLATFORM account (not connected account).
    // The checkout flow uses transfer_data to route payments to the mentor's connected account.
    // Creating products on the connected account would cause a mismatch.
    const product = await stripe.products.create({
      name: `Circle: ${name}`,
      description: description || `Access to the ${name} circle`,
      metadata: {
        circle_id: circleId,
        created_by: user.id,
      },
    });

    logStep("Product created on platform account", { productId: product.id });

    // Create price based on pricing model
    const priceParams: Stripe.PriceCreateParams = {
      product: product.id,
      currency: currency,
      unit_amount: priceCents,
      metadata: {
        circle_id: circleId,
      },
    };

    if (pricingModel === "subscription") {
      priceParams.recurring = {
        interval: billingPeriod === "yearly" ? "year" : billingPeriod === "weekly" ? "week" : "month",
      };
    }

    const price = await stripe.prices.create(priceParams);
    logStep("Price created on platform account", { priceId: price.id });

    // Update circle with Stripe IDs
    const { error: updateError } = await supabase
      .from("circles")
      .update({
        stripe_product_id: product.id,
        stripe_price_id: price.id,
        pricing_model: pricingModel,
        billing_period: billingPeriod,
        price_cents: priceCents,
        currency: currency,
        updated_at: new Date().toISOString()
      })
      .eq("id", circleId)
      .eq("guide_id", user.id);

    if (updateError) throw updateError;
    logStep("Circle updated with Stripe IDs");

    return new Response(JSON.stringify({ 
      success: true,
      productId: product.id,
      priceId: price.id,
      pricingModel,
    }), {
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
