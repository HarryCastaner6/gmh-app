import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-CIRCLE-CHECKOUT] ${step}${detailsStr}`);
};

// Dynamic platform fee based on mentor's subscription plan
function getPlatformFeePercent(subscriptionPlan: string | null): number {
  switch (subscriptionPlan) {
    case 'founding_member':
      return 0; // 0% for founding members
    case 'pro':
      return 2.7; // 2.7% for Pro plan
    case 'starter':
      return 9; // 9% for Starter plan
    case 'free':
    default:
      return 9; // Default to starter rate (free tier can't monetize anyway)
  }
}

// Pre-defined Stripe price IDs for each tier
const TIER_PRICE_IDS: Record<string, string> = {
  community: '', // Free tier - no Stripe price needed
  pro: 'price_1SddMWHV1XqavKa5M1Y1vQEl', // $97/month - Leadership tier
  scale: 'price_1SddMwHV1XqavKa5XsDFA5Dj', // $297/month - Mastermind tier
};

// Get tier from price
function getTierFromPrice(priceCents: number): string {
  if (priceCents === 0) return 'community';
  if (priceCents <= 9700) return 'pro';
  return 'scale';
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { circleId, userId } = await req.json();

    if (!circleId || !userId) {
      throw new Error("Missing required parameters");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: authData, error: authError } = await supabaseClient.auth.getUser(token);
    if (authError) throw new Error(`Auth error: ${authError.message}`);

    const user = authData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Get circle details including stripe IDs and guide info with subscription plan
    const { data: circle, error: circleError } = await supabaseClient
      .from("circles")
      .select(`
        *,
        guide:profiles!circles_guide_id_fkey(
          id,
          stripe_connect_account_id,
          stripe_connect_charges_enabled,
          subscription_plan,
          transaction_fee_percentage
        )
      `)
      .eq("id", circleId)
      .single();

    if (circleError) throw new Error(`Circle not found: ${circleError.message}`);
    
    // Get mentor's subscription plan and calculate platform fee
    const mentorPlan = circle.guide?.subscription_plan || null;
    const platformFeePercent = circle.guide?.transaction_fee_percentage ?? getPlatformFeePercent(mentorPlan);
    
    logStep("Circle found", { 
      circleId: circle.id, 
      name: circle.name, 
      priceCents: circle.price_cents,
      stripePriceId: circle.stripe_price_id,
      guideConnected: !!circle.guide?.stripe_connect_account_id,
      mentorPlan,
      platformFeePercent
    });

    // Handle free circles
    if (circle.pricing_model === "free" || circle.price_cents === 0) {
      throw new Error("This is a free circle - use join-free-circle endpoint instead");
    }

    // Check if user is already a member
    const { data: existingMember } = await supabaseClient
      .from("circle_members")
      .select("id, payment_status")
      .eq("circle_id", circleId)
      .eq("user_id", userId)
      .single();

    if (existingMember?.payment_status === "active") {
      throw new Error("You are already a member of this circle");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check if customer exists
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
    }
    logStep("Customer lookup", { customerId: customerId || "new customer" });

    // Build checkout session config
    const origin = req.headers.get("origin") || "https://findyourmentor.lovable.app";
    
    // Determine if we should use Stripe Connect (payment goes to mentor)
    const guideConnectId = circle.guide?.stripe_connect_account_id;
    const guideChargesEnabled = circle.guide?.stripe_connect_charges_enabled;
    
    // Determine which price ID to use - with fallback for invalid/deleted prices
    // IMPORTANT: TIER_PRICE_IDS are for MENTOR platform subscriptions, NOT circle member pricing
    // Circle member pricing must always use the circle's price_cents, not tier defaults
    let priceId = circle.stripe_price_id;
    let priceValidated = false;
    
    // Try stored price first, but validate it exists AND matches the circle's current price
    if (priceId) {
      try {
        const existingPrice = await stripe.prices.retrieve(priceId);
        // Verify the price matches the circle's current price_cents
        if (existingPrice.unit_amount === circle.price_cents) {
          logStep("Using stored Stripe price (validated)", { priceId, amount: existingPrice.unit_amount });
          priceValidated = true;
        } else {
          logStep("Stored price amount mismatch, will create new price", { 
            storedAmount: existingPrice.unit_amount,
            circleAmount: circle.price_cents
          });
          priceId = null;
        }
      } catch (priceError) {
        logStep("Stored price invalid, will create new price", { 
          invalidPriceId: priceId,
          error: priceError instanceof Error ? priceError.message : String(priceError)
        });
        priceId = null;
      }
    }
    
    // Create a dynamic price for this circle based on its actual price_cents
    // Do NOT use TIER_PRICE_IDS - those are for mentor platform subscriptions ($97/$297), not circle member pricing
    if (!priceId || !priceValidated) {
      logStep("Creating dynamic price for circle", { 
        priceCents: circle.price_cents,
        circleName: circle.name
      });
      
      // Validate or create product for this circle
      let productId = circle.stripe_product_id;
      
      // Validate the stored product exists in Stripe
      if (productId) {
        try {
          await stripe.products.retrieve(productId);
          logStep("Using existing Stripe product (validated)", { productId });
        } catch (productError) {
          logStep("Stored product invalid, will create new product", { 
            invalidProductId: productId,
            error: productError instanceof Error ? productError.message : String(productError)
          });
          productId = null;
        }
      }
      
      // Create new product if needed
      if (!productId) {
        const product = await stripe.products.create({
          name: circle.name,
          description: circle.short_description || circle.description || `Subscription to ${circle.name}`,
          metadata: { circle_id: circleId },
        });
        productId = product.id;
        logStep("Created new Stripe product", { productId });
      }
      
      // Create price for the product
      const newPrice = await stripe.prices.create({
        product: productId,
        unit_amount: circle.price_cents,
        currency: circle.currency || "usd",
        recurring: circle.pricing_model === "subscription" ? {
          interval: circle.billing_period === "yearly" ? "year" : "month",
        } : undefined,
        metadata: { circle_id: circleId },
      });
      
      priceId = newPrice.id;
      logStep("Created new Stripe price", { priceId, productId });
      
      // Update circle with new price ID for future use
      await supabaseClient
        .from("circles")
        .update({ 
          stripe_price_id: priceId,
          stripe_product_id: productId,
        })
        .eq("id", circleId);
      
      logStep("Updated circle with new Stripe IDs");
    }

    let sessionConfig: Stripe.Checkout.SessionCreateParams = {
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      mode: circle.pricing_model === "subscription" ? "subscription" : "payment",
      success_url: `${origin}/circles/${circleId}?payment=success`,
      cancel_url: `${origin}/circles/${circleId}/payment?canceled=true`,
      metadata: {
        circle_id: circleId,
        user_id: userId,
        mentor_id: circle.guide_id,
        platform_fee_percent: platformFeePercent.toString(),
      },
      line_items: [{
        price: priceId,
        quantity: 1,
      }],
    };

    // If guide has Stripe Connect set up, route payment to them with dynamic platform fee
    if (guideConnectId && guideChargesEnabled) {
      const applicationFee = Math.round(circle.price_cents * (platformFeePercent / 100));
      
      if (circle.pricing_model === "subscription") {
        sessionConfig.subscription_data = {
          application_fee_percent: platformFeePercent,
          transfer_data: {
            destination: guideConnectId,
          },
        };
      } else {
        sessionConfig.payment_intent_data = {
          application_fee_amount: applicationFee,
          transfer_data: {
            destination: guideConnectId,
          },
        };
      }
      logStep("Stripe Connect payment routing with dynamic fee", { 
        guideConnectId, 
        applicationFee,
        platformFeePercent,
        mentorPlan
      });
    } else {
      logStep("No Stripe Connect - payment goes to platform");
    }

    // Attempt to create checkout session, with fallback if Connect destination is invalid
    let session;
    try {
      session = await stripe.checkout.sessions.create(sessionConfig);
      logStep("Checkout session created", { sessionId: session.id, url: session.url });
    } catch (stripeError: any) {
      const errMsg = stripeError?.message || String(stripeError);
      // If the Connect destination is invalid (test mode account, deleted, etc.), retry without Connect
      if (errMsg.includes("No such destination") || errMsg.includes("account could not be found")) {
        logStep("Stripe Connect destination invalid, falling back to platform-only payment", { error: errMsg });
        
        // Remove Connect-specific config
        delete sessionConfig.subscription_data;
        delete sessionConfig.payment_intent_data;
        
        // Mark the mentor's connect account as invalid in the database
        if (circle.guide_id) {
          await supabaseClient
            .from("profiles")
            .update({ 
              stripe_connect_charges_enabled: false,
            })
            .eq("id", circle.guide_id);
          logStep("Disabled invalid Connect account for mentor", { mentorId: circle.guide_id });
        }
        
        session = await stripe.checkout.sessions.create(sessionConfig);
        logStep("Fallback checkout session created (platform-only)", { sessionId: session.id, url: session.url });
      } else {
        throw stripeError;
      }
    }

    return new Response(JSON.stringify({ url: session.url }), {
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