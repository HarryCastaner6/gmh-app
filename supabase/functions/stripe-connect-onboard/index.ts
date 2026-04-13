import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-CONNECT-ONBOARD] ${step}${detailsStr}`);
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

    // Get user profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("stripe_connect_account_id, full_name")
      .eq("id", user.id)
      .single();

    if (profileError) throw profileError;
    logStep("Profile fetched", { hasConnectAccount: !!profile?.stripe_connect_account_id });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    
    let accountId = profile?.stripe_connect_account_id;

    // Create Stripe Connect account if doesn't exist
    if (!accountId) {
      logStep("Creating new Connect account");
      
      const account = await stripe.accounts.create({
        type: "express",
        email: user.email,
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        business_profile: {
          name: profile?.full_name || user.email,
          product_description: "Mentoring circle subscriptions and one-time payments",
        },
      });

      accountId = account.id;
      logStep("Connect account created", { accountId });

      // Save to profile
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ 
          stripe_connect_account_id: accountId,
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);

      if (updateError) {
        logStep("Failed to save account ID", { error: updateError.message });
        throw updateError;
      }
    }

    // Create account link for onboarding
    const origin = req.headers.get("origin") || "https://findyourmentor.lovable.app";
    
    // Check if request includes a return path
    let returnUrl = `${origin}/create-circle?stripe_connected=true`;
    let refreshUrl = `${origin}/create-circle?stripe_refresh=true`;
    
    try {
      const body = await req.json().catch(() => ({}));
      if (body.returnPath) {
        returnUrl = `${origin}${body.returnPath}?stripe_connected=true`;
        refreshUrl = `${origin}${body.returnPath}?stripe_refresh=true`;
      }
    } catch {
      // Use default URLs
    }
    
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: refreshUrl,
      return_url: returnUrl,
      type: "account_onboarding",
    });

    logStep("Account link created", { url: accountLink.url });

    return new Response(JSON.stringify({ 
      url: accountLink.url,
      accountId: accountId 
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
