import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_ANON_KEY") ?? ""
  );

  try {
    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    
    if (!user?.email) {
      throw new Error("User not authenticated");
    }

    // Get the desired handle from the request body
    const { desiredHandle } = await req.json();
    
    if (!desiredHandle || typeof desiredHandle !== "string") {
      throw new Error("Desired handle is required");
    }

    // Validate handle format
    const handleRegex = /^[a-z0-9_-]{3,30}$/;
    if (!handleRegex.test(desiredHandle.toLowerCase())) {
      throw new Error("Invalid handle format");
    }

    // Check if handle is still available (double-check server-side)
    const { data: existing } = await supabaseClient
      .from("profiles")
      .select("id")
      .eq("handle", desiredHandle.toLowerCase())
      .neq("id", user.id)
      .single();

    if (existing) {
      throw new Error("Handle is no longer available");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Check for existing customer
    const customers = await stripe.customers.list({ email: user.email, limit: 1 });
    let customerId = customers.data[0]?.id;

    // Create custom handle product/price if not exists (yearly $15)
    const products = await stripe.products.list({ limit: 100 });
    let handleProduct = products.data.find(p => p.name === "Custom Profile Handle");
    
    if (!handleProduct) {
      handleProduct = await stripe.products.create({
        name: "Custom Profile Handle",
        description: "Get a custom profile URL handle instead of a random string",
      });
    }

    // Check for existing price at $15/year
    const prices = await stripe.prices.list({ product: handleProduct.id, limit: 10 });
    let handlePrice = prices.data.find(p => 
      p.unit_amount === 1500 && 
      p.recurring?.interval === "year"
    );

    if (!handlePrice) {
      handlePrice = await stripe.prices.create({
        product: handleProduct.id,
        unit_amount: 1500, // $15
        currency: "usd",
        recurring: { interval: "year" },
      });
    }

    // Create checkout session with desired handle in metadata
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : user.email,
      line_items: [{ price: handlePrice.id, quantity: 1 }],
      mode: "subscription",
      success_url: `${req.headers.get("origin")}/profile?handle_success=true&handle=${encodeURIComponent(desiredHandle.toLowerCase())}`,
      cancel_url: `${req.headers.get("origin")}/profile`,
      metadata: {
        user_id: user.id,
        type: "custom_handle",
        desired_handle: desiredHandle.toLowerCase(),
      },
    });

    return new Response(
      JSON.stringify({ url: session.url }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error creating handle checkout:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
