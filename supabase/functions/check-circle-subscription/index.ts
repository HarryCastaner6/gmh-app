import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CHECK-CIRCLE-SUBSCRIPTION] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { circleId } = await req.json();

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(`Auth error: ${userError.message}`);

    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    // Check local subscription record first
    const query = supabase
      .from("circle_subscriptions")
      .select("*, circles(name, price_cents, pricing_model)")
      .eq("user_id", user.id)
      .in("status", ["active", "trialing"]);

    if (circleId) {
      query.eq("circle_id", circleId);
    }

    const { data: subscriptions } = await query;

    // Also check circle_members for free circles
    const memberQuery = supabase
      .from("circle_members")
      .select("*, circles(id, name, price_cents, pricing_model)")
      .eq("user_id", user.id)
      .eq("payment_status", "free");

    if (circleId) {
      memberQuery.eq("circle_id", circleId);
    }

    const { data: freeMembers } = await memberQuery;

    const allCircles = [
      ...(subscriptions || []).map(sub => ({
        circleId: sub.circle_id,
        circleName: sub.circles?.name,
        status: sub.status,
        type: "subscription",
        currentPeriodEnd: sub.current_period_end,
        cancelAtPeriodEnd: sub.cancel_at_period_end,
      })),
      ...(freeMembers || []).map(member => ({
        circleId: member.circle_id,
        circleName: member.circles?.name,
        status: "active",
        type: "free",
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
      })),
    ];

    logStep("Subscriptions found", { count: allCircles.length });

    return new Response(JSON.stringify({
      hasActiveSubscription: allCircles.length > 0,
      circles: allCircles,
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
