import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Helper logging function for enhanced debugging
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CREATE-TEST-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting $1 test payment creation");

    // Verify admin access
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      throw new Error("Missing Authorization header");
    }
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user?.email) throw new Error("User not authenticated");

    // Check if user is admin using RPC to avoid missing-profile errors
    const { data: isAdmin, error: adminError } = await supabaseClient.rpc('is_admin', { user_id: user.id });
    logStep("Admin check result", { isAdmin, adminError: adminError?.message });

    if (adminError) {
      throw new Error(`Admin check error: ${adminError.message}`);
    }

    if (!isAdmin) {
      throw new Error("Admin access required for test payments");
    }

    logStep("Admin access verified", { email: user.email });

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check for existing Stripe customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Found existing Stripe customer", { customerId });
    } else {
      logStep("No existing customer found, will create during checkout");
    }

    // Create test checkout session for $1
    const origin = req.headers.get("origin") || Deno.env.get("SUPABASE_URL") || "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      ...(customerId ? { customer: customerId } : { customer_email: user.email }),
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { 
              name: "Payment System Test - $1",
              description: "Test payment to verify Stripe integration is working correctly"
            },
            unit_amount: 100, // $1.00 in cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/stripe-payment-test?test=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/stripe-payment-test?test=canceled`,
      metadata: {
        test_payment: 'true',
        admin_email: user.email,
        timestamp: new Date().toISOString()
      }
    });

    logStep("Test checkout session created successfully", { 
      sessionId: session.id,
      amount: 100,
      currency: 'usd'
    });

    return new Response(JSON.stringify({ 
      url: session.url,
      sessionId: session.id,
      amount: 100 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("❌ Test payment creation failed", { error: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});