// v3 - Uses proper Stripe product/price IDs for reliable subscription detection
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-PLAN-CHECKOUT] ${step}${detailsStr}`);
};

// Price IDs for each plan (Live mode)
const PRICE_IDS = {
  starter: 'price_1T986p3fNROcKl4R7L5pTd3p',  // $7/month Basic Circle Upgrade
  pro: 'price_1T986q3fNROcKl4RMy4E2fw1',      // $97/month Professional Circle Upgrade
  founding_member: 'price_1T986s3fNROcKl4RB3TwnooV', // Founding Member
};

// Plan configuration for reference
const PLAN_CONFIGS = {
  starter: { name: 'Basic Circle Upgrade', amountCents: 700, mode: 'subscription' as const },
  pro: { name: 'Professional Circle Upgrade', amountCents: 9700, mode: 'subscription' as const },
  founding_member: { name: 'Founding Member', amountCents: 149700, mode: 'payment' as const },
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    
    logStep("Stripe key verified");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
    
    const supabase = createClient(supabaseUrl!, supabaseAnonKey!);

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { plan, returnPath } = await req.json();
    logStep("Plan requested", { plan });

    if (!plan || !['starter', 'pro', 'founding_member'].includes(plan)) {
      throw new Error("Invalid plan. Must be 'starter', 'pro', or 'founding_member'");
    }

    const planConfig = PLAN_CONFIGS[plan as keyof typeof PLAN_CONFIGS];
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Check for existing customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId: string | undefined;
    
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing customer", { customerId });
    }

    const origin = req.headers.get("origin") || "https://findyourmentor.lovable.app";

     // Helper to safely accept a caller-provided return path (avoid open redirects)
     const safeReturnPath = (typeof returnPath === "string" && returnPath.startsWith("/") && !returnPath.startsWith("//"))
       ? returnPath
       : null;
    
    // Check if coming from circle creation flow via referer or explicit returnPath
    const referer = req.headers.get("referer") || "";
    const isFromCircleCreation = safeReturnPath
      ? (safeReturnPath.includes("/create-circle") || safeReturnPath.includes("/circle-management"))
      : (referer.includes("/create-circle") || referer.includes("/circle-management"));

    // NOTE: Do not URL-encode {CHECKOUT_SESSION_ID} placeholder.
    const appendQuery = (base: string, query: string) => (base.includes("?") ? `${base}&${query}` : `${base}?${query}`);
    
    // Build success/cancel URLs
    const baseReturnUrl = safeReturnPath
      ? `${origin}${safeReturnPath}`
      : isFromCircleCreation
        ? `${origin}/create-circle`
        : `${origin}/subscription-success`;

    const successUrl = appendQuery(baseReturnUrl, `plan=${plan}&session_id={CHECKOUT_SESSION_ID}`);
    const cancelUrl = safeReturnPath ? baseReturnUrl : `${origin}/pricing`;
    
    let sessionConfig: Stripe.Checkout.SessionCreateParams;

    // Use proper price IDs based on environment
    const priceId = PRICE_IDS[plan as keyof typeof PRICE_IDS];
    
    if (priceId) {
      logStep("Using price ID", { priceId });
      
      sessionConfig = {
        customer: customerId,
        customer_email: customerId ? undefined : user.email,
        line_items: [{
          price: priceId,
          quantity: 1,
        }],
        mode: planConfig.mode,
        success_url: successUrl,
          cancel_url: cancelUrl,
        metadata: {
          user_id: user.id,
          plan_type: plan,
        },
      };
    } else {
      // Fallback: use price_data for flexibility
      logStep("Using dynamic price_data (no price ID found)");
      
      sessionConfig = {
        customer: customerId,
        customer_email: customerId ? undefined : user.email,
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: planConfig.name,
            },
            unit_amount: planConfig.amountCents,
            ...(planConfig.mode === 'subscription' ? { recurring: { interval: 'month' } } : {}),
          },
          quantity: 1,
        }],
        mode: planConfig.mode,
        success_url: successUrl,
          cancel_url: cancelUrl,
        metadata: {
          user_id: user.id,
          plan_type: plan,
        },
      };
    }

    // For subscriptions, add metadata to subscription_data
    if (planConfig.mode === 'subscription') {
      sessionConfig.subscription_data = {
        metadata: {
          user_id: user.id,
          plan_type: plan,
        },
      };
    }

    const session = await stripe.checkout.sessions.create(sessionConfig);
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
