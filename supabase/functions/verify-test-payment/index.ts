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
  console.log(`[VERIFY-TEST-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting payment verification");

    const { sessionId } = await req.json();
    if (!sessionId) {
      throw new Error("Session ID is required");
    }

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

    // Check if user is admin
    const { data: isAdmin, error: adminError } = await supabaseClient.rpc('is_admin', { user_id: user.id });
    if (adminError || !isAdmin) {
      throw new Error("Admin access required");
    }

    logStep("Admin access verified", { email: user.email });

    // Initialize Stripe
    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session from Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    logStep("Retrieved Stripe session", { 
      sessionId: session.id,
      paymentStatus: session.payment_status,
      status: session.status
    });

    // Get payment intent details if available
    let paymentDetails = null;
    if (session.payment_intent) {
      const paymentIntent = await stripe.paymentIntents.retrieve(
        typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent.id
      );
      paymentDetails = {
        id: paymentIntent.id,
        status: paymentIntent.status,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        created: new Date(paymentIntent.created * 1000).toISOString(),
        charges: paymentIntent.charges.data.map((charge: any) => ({
          id: charge.id,
          status: charge.status,
          amount: charge.amount,
          currency: charge.currency,
          paid: charge.paid,
          refunded: charge.refunded,
          created: new Date(charge.created * 1000).toISOString()
        }))
      };
      logStep("Retrieved payment intent", paymentDetails);
    }

    // Get customer details
    let customerDetails = null;
    if (session.customer) {
      const customer = await stripe.customers.retrieve(
        typeof session.customer === 'string' ? session.customer : session.customer.id
      );
      if (!customer.deleted) {
        customerDetails = {
          id: customer.id,
          email: customer.email,
          name: customer.name,
          created: new Date(customer.created * 1000).toISOString()
        };
      }
      logStep("Retrieved customer details", customerDetails);
    }

    const verificationResult = {
      session: {
        id: session.id,
        status: session.status,
        payment_status: session.payment_status,
        amount_total: session.amount_total,
        currency: session.currency,
        customer_email: session.customer_details?.email || session.customer_email,
        created: new Date(session.created * 1000).toISOString(),
        url: session.url
      },
      payment: paymentDetails,
      customer: customerDetails,
      verification: {
        is_successful: session.payment_status === 'paid' && session.status === 'complete',
        is_test_payment: session.metadata?.test_payment === 'true',
        timestamp: new Date().toISOString()
      }
    };

    logStep("Payment verification completed", {
      isSuccessful: verificationResult.verification.is_successful,
      isTestPayment: verificationResult.verification.is_test_payment
    });

    return new Response(JSON.stringify(verificationResult), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("❌ Payment verification failed", { error: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});