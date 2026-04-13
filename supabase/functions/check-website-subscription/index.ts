import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// The Stripe product ID for mentor website subscription
const MENTOR_WEBSITE_PRODUCT_ID = "prod_TqbMWMUT8MuYSS";

const logStep = (step: string, details?: unknown) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CHECK-WEBSITE-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");
    logStep("Stripe key verified");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    logStep("Authorization header found");

    const token = authHeader.replace("Bearer ", "");
    logStep("Authenticating user with token");

    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated or email not available");
    logStep("User authenticated", { userId: user.id, email: user.email });

    // Check if user is a founding member OR has manually granted access
    const { data: profileData } = await supabaseClient
      .from("profiles")
      .select("is_founding_member, has_website_access, is_mentor")
      .eq("id", user.id)
      .single();

    // Website access is now controlled per-mentor via has_website_access flag,
    // founding member status, or active Stripe subscription

    if (profileData?.is_founding_member) {
      logStep("User is founding member - granting access");
      return new Response(JSON.stringify({ 
        hasAccess: true, 
        reason: "Founding member benefit",
        subscriptionEnd: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check if admin has manually granted access (e.g., for partners, testing)
    if (profileData?.has_website_access === true) {
      logStep("User has manually granted website access");
      return new Response(JSON.stringify({ 
        hasAccess: true, 
        reason: "Access granted",
        subscriptionEnd: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });

    if (customers.data.length === 0) {
      logStep("No customer found, no subscription");
      return new Response(JSON.stringify({ 
        hasAccess: false, 
        reason: "No active subscription",
        subscriptionEnd: null
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found Stripe customer", { customerId });

    // Check for active subscriptions with the mentor website product
    const subscriptions = await stripe.subscriptions.list({
      customer: customerId,
      status: "active",
      limit: 100,
    });

    // Find subscription that includes the mentor website product
    let hasWebsiteSubscription = false;
    let subscriptionEnd: string | null = null;

    for (const subscription of subscriptions.data) {
      for (const item of subscription.items.data) {
        if (item.price.product === MENTOR_WEBSITE_PRODUCT_ID) {
          hasWebsiteSubscription = true;
          subscriptionEnd = new Date(subscription.current_period_end * 1000).toISOString();
          break;
        }
      }
      if (hasWebsiteSubscription) break;
    }

    if (hasWebsiteSubscription) {
      logStep("Active website subscription found", { subscriptionEnd });
      
      // Update the profile to mark website access
      const { error: updateError } = await supabaseClient
        .from("profiles")
        .update({ has_website_access: true })
        .eq("id", user.id);
      
      if (updateError) {
        logStep("Error updating has_website_access", { error: updateError.message });
      } else {
        logStep("Updated has_website_access to true");
      }
      
      return new Response(JSON.stringify({
        hasAccess: true,
        reason: "Active subscription",
        subscriptionEnd,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    logStep("No website subscription found");
    
    // Update the profile to remove website access
    const { error: updateError } = await supabaseClient
      .from("profiles")
      .update({ has_website_access: false })
      .eq("id", user.id);
    
    if (updateError) {
      logStep("Error updating has_website_access", { error: updateError.message });
    } else {
      logStep("Updated has_website_access to false");
    }
    
    return new Response(JSON.stringify({
      hasAccess: false,
      reason: "No active subscription",
      subscriptionEnd: null,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in check-website-subscription", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
