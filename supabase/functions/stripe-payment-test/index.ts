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
  console.log(`[STRIPE-PAYMENT-TEST] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting comprehensive Stripe payment system test");

    // Test 1: Environment Variables
    logStep("Test 1: Checking environment variables");
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not found");
    if (!supabaseUrl) throw new Error("SUPABASE_URL not found");
    if (!supabaseServiceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY not found");
    
    logStep("✅ All environment variables present");

    // Test 2: Stripe Connection
    logStep("Test 2: Testing Stripe connection");
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    
    try {
      const account = await stripe.accounts.retrieve();
      logStep("✅ Stripe connection successful", { accountId: account.id, country: account.country });
    } catch (stripeError) {
      const errorMessage = stripeError instanceof Error ? stripeError.message : String(stripeError);
      throw new Error(`Stripe connection failed: ${errorMessage}`);
    }

    // Test 3: Supabase Connection
    logStep("Test 3: Testing Supabase connection");
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey, { 
      auth: { persistSession: false } 
    });

    try {
      const { data: testData, error: testError } = await supabaseClient
        .from('membership_stats')
        .select('total_memberships_sold')
        .limit(1);
      
      if (testError) throw testError;
      logStep("✅ Supabase connection successful", { membershipsSold: testData?.[0]?.total_memberships_sold || 0 });
    } catch (supabaseError) {
      const errorMessage = supabaseError instanceof Error ? supabaseError.message : String(supabaseError);
      throw new Error(`Supabase connection failed: ${errorMessage}`);
    }

    // Test 4: Stripe Products and Prices
    logStep("Test 4: Checking Stripe products and prices");
    try {
      const products = await stripe.products.list({ limit: 5 });
      const prices = await stripe.prices.list({ limit: 5 });
      
      logStep("✅ Stripe products and prices accessible", {
        productCount: products.data.length,
        priceCount: prices.data.length
      });
    } catch (productError) {
      const errorMessage = productError instanceof Error ? productError.message : String(productError);
      throw new Error(`Stripe products/prices check failed: ${errorMessage}`);
    }

    // Test 5: Membership Pricing Function
    logStep("Test 5: Testing membership pricing function");
    try {
      const { data: pricingData, error: pricingError } = await supabaseClient
        .rpc('get_current_membership_pricing');
      
      if (pricingError) throw pricingError;
      if (!pricingData || pricingData.length === 0) {
        throw new Error("No membership tiers available");
      }
      
      const currentTier = pricingData[0];
      logStep("✅ Membership pricing function working", {
        tierName: currentTier.tier_name,
        priceCents: currentTier.price_cents,
        membershipsRemaining: currentTier.memberships_remaining
      });
    } catch (pricingError) {
      const errorMessage = pricingError instanceof Error ? pricingError.message : String(pricingError);
      throw new Error(`Membership pricing function failed: ${errorMessage}`);
    }

    // Test 6: Database Tables Access
    logStep("Test 6: Testing database table access");
    try {
      const { data: profilesTest } = await supabaseClient.from('profiles').select('id').limit(1);
      const { data: membershipsTest } = await supabaseClient.from('memberships').select('id').limit(1);
      const { data: tiersTest } = await supabaseClient.from('membership_tiers').select('id').limit(1);
      
      logStep("✅ Database tables accessible", {
        profilesCount: profilesTest?.length || 0,
        membershipsCount: membershipsTest?.length || 0,
        tiersCount: tiersTest?.length || 0
      });
    } catch (dbError) {
      const errorMessage = dbError instanceof Error ? dbError.message : String(dbError);
      throw new Error(`Database access failed: ${errorMessage}`);
    }

    // Test 7: Test Checkout Session Creation (without customer)
    logStep("Test 7: Testing checkout session creation");
    try {
      const testSession = await stripe.checkout.sessions.create({
        customer_email: "test@example.com",
        line_items: [{
          price_data: {
            currency: "usd",
            product_data: { 
              name: "Test Product",
              description: "Test checkout session creation"
            },
            unit_amount: 1000,
          },
          quantity: 1,
        }],
        mode: "payment",
        success_url: `${req.headers.get("origin") || 'https://example.com'}/test-success`,
        cancel_url: `${req.headers.get("origin") || 'https://example.com'}/test-cancel`,
      });
      
      logStep("✅ Checkout session creation successful", { sessionId: testSession.id });
    } catch (checkoutError) {
      const errorMessage = checkoutError instanceof Error ? checkoutError.message : String(checkoutError);
      throw new Error(`Checkout session creation failed: ${errorMessage}`);
    }

    // Test Results Summary
    const testResults = {
      success: true,
      timestamp: new Date().toISOString(),
      tests: [
        "✅ Environment variables configured",
        "✅ Stripe API connection established",
        "✅ Supabase database connection verified",
        "✅ Stripe products and prices accessible",
        "✅ Membership pricing function operational",
        "✅ Database tables accessible",
        "✅ Checkout session creation working"
      ],
      recommendations: [
        "Payment system is fully operational",
        "Ready for production transactions",
        "All integrations working correctly"
      ]
    };

    logStep("✅ ALL TESTS PASSED - Payment system is operational");

    return new Response(JSON.stringify(testResults), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("❌ TEST FAILED", { error: errorMessage });
    
    const testResults = {
      success: false,
      timestamp: new Date().toISOString(),
      error: errorMessage,
      recommendations: [
        "Check Stripe secret key configuration",
        "Verify Supabase connection settings",
        "Ensure all required database functions exist",
        "Check network connectivity to external services"
      ]
    };

    return new Response(JSON.stringify(testResults), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});