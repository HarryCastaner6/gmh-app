import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const VERSION = "v2.1.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-PLAN-SUBSCRIPTION][${VERSION}] ${step}${detailsStr}`);
};

// Product IDs for plan detection (supports both live and test mode)
const PLAN_PRODUCT_IDS: Record<string, 'starter' | 'pro'> = {
  // Live mode products (current)
  'prod_U7MqNr6HS02T4i': 'starter',      // Basic Circle Upgrade (Live)
  'prod_U7MqiHd8DunWHG': 'pro',          // Professional Circle Upgrade (Live)
  // Legacy products (kept for backward compatibility)
  'prod_U7MasnQ5JZgfy8': 'starter',
  'prod_U7MaZ4EbjitRPx': 'pro',
  'prod_TufLGCZFT8h2w8': 'starter',
  'prod_TufSyvNUKNaesu': 'pro',
  'prod_Tmzns1mH19ncAV': 'starter',
  'prod_Tmzp6V5tGGpZDH': 'pro',
  'prod_Tufhhye5AgIlcA': 'starter',
  'prod_Tufh5lr2trj1uw': 'pro',
  'prod_TuafTuVDY9sfDY': 'starter',
  'prod_TuageZD86jzd4Z': 'pro',
};

// Price amounts for plan detection (in cents) - used as fallback for dynamic prices
const PLAN_AMOUNTS: Record<number, 'starter' | 'pro'> = {
  700: 'starter',   // $7/month = Starter
  9700: 'pro',      // $97/month = Pro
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

    // Check if user is a founding member (they bypass subscription checks)
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_founding_member, subscription_plan')
      .eq('id', user.id)
      .single();

    if (profile?.is_founding_member) {
      logStep("User is founding member");
      return new Response(JSON.stringify({
        plan: 'founding_member',
        canMonetize: true,
        transactionFeePercentage: 0,
        subscriptionEnd: null,
        isActive: true,
        _version: VERSION
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Find Stripe customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    
    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({
        plan: 'free',
        canMonetize: false,
        transactionFeePercentage: 0,
        subscriptionEnd: null,
        isActive: false,
        _version: VERSION
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found customer", { customerId });

    // Check for active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: 'active',
      limit: 20,
      expand: ['data.items.data.price']
    });

    logStep("Found subscriptions", { count: subscriptions.data.length });

    // Find subscription for our monetization plans
    let activePlan: 'free' | 'starter' | 'pro' = 'free';
    let subscriptionEnd: string | null = null;
    let stripeSubscriptionId: string | null = null;

    for (const sub of subscriptions.data) {
      try {
        const priceItem = sub.items.data[0]?.price;
        if (!priceItem) continue;
        
        const productId = typeof priceItem.product === 'string' ? priceItem.product : priceItem.product?.id;
        const priceAmount = priceItem.unit_amount || 0;
        
        logStep("Checking subscription", { 
          subId: sub.id, 
          productId, 
          priceAmount,
          priceId: priceItem.id 
        });

        // First try to match by product ID
        let planType = PLAN_PRODUCT_IDS[productId as string];
        
        // If no product match, try to match by price amount (for dynamic prices)
        if (!planType && priceAmount) {
          planType = PLAN_AMOUNTS[priceAmount];
          if (planType) {
            logStep("Matched by price amount", { priceAmount, planType });
          }
        }
        
        if (planType) {
          // Prefer Pro over Starter if multiple subscriptions exist
          if (planType === 'pro' || activePlan === 'free') {
            activePlan = planType;
            
            // Safely parse subscription end date
            if (sub.current_period_end && typeof sub.current_period_end === 'number') {
              try {
                subscriptionEnd = new Date(sub.current_period_end * 1000).toISOString();
              } catch (dateError) {
                logStep("Date parsing error, using null", { current_period_end: sub.current_period_end });
                subscriptionEnd = null;
              }
            }
            
            stripeSubscriptionId = sub.id;
            logStep("Found active plan subscription", { planType, subscriptionEnd, subId: sub.id });
            
            // If we found Pro, we can stop looking
            if (planType === 'pro') break;
          }
        }
      } catch (subError) {
        logStep("Error processing subscription, skipping", { 
          subId: sub.id, 
          error: subError instanceof Error ? subError.message : String(subError) 
        });
        continue;
      }
    }

    // Determine transaction fee based on plan
    // Starter = 7% fee, Pro = 2.7% fee
    const transactionFee = activePlan === 'pro' ? 2.7 : activePlan === 'starter' ? 7.0 : 0;
    const canMonetize = activePlan !== 'free';

    logStep("Plan determined", { activePlan, canMonetize, transactionFee });

    // Update profile with subscription info
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        subscription_plan: activePlan,
        transaction_fee_percentage: transactionFee,
        can_monetize_circles: canMonetize,
        subscription_stripe_id: stripeSubscriptionId,
        subscription_current_period_end: subscriptionEnd,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.id);

    if (updateError) {
      logStep("Profile update error", { error: updateError.message });
    } else {
      logStep("Profile updated successfully");
    }

    return new Response(JSON.stringify({
      plan: activePlan,
      canMonetize,
      transactionFeePercentage: transactionFee,
      subscriptionEnd,
      isActive: canMonetize,
      stripeSubscriptionId,
      _version: VERSION
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ 
      error: errorMessage,
      _version: VERSION 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
