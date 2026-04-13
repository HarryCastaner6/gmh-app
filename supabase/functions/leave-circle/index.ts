import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[LEAVE-CIRCLE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { circleId, subscriptionId } = await req.json();
    if (!circleId) throw new Error("circleId is required");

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
    if (!user) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id });

    // Get current membership to record paid amount
    const { data: membership } = await supabase
      .from("circle_members")
      .select("id, payment_status")
      .eq("circle_id", circleId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (!membership) {
      throw new Error("You are not a member of this circle");
    }

    // Get circle price for recording what was paid
    const { data: circle } = await supabase
      .from("circles")
      .select("price_cents, current_members")
      .eq("id", circleId)
      .single();

    // Cancel Stripe subscription if provided
    if (subscriptionId) {
      try {
        const stripe = new Stripe(stripeKey, { apiVersion: "2025-04-30.basil" });
        await stripe.subscriptions.cancel(subscriptionId);
        logStep("Stripe subscription cancelled", { subscriptionId });
      } catch (stripeErr: any) {
        logStep("Stripe cancellation warning (continuing)", { error: stripeErr.message });
        // Continue even if Stripe cancel fails - membership should still be removed
      }
    }

    // Update circle_subscriptions status
    await supabase
      .from("circle_subscriptions")
      .update({ status: "cancelled", cancel_at_period_end: false })
      .eq("circle_id", circleId)
      .eq("user_id", user.id);

    // Update membership status
    const { error: updateError } = await supabase
      .from("circle_members")
      .update({
        payment_status: "left",
        left_at: new Date().toISOString(),
        paid_amount_cents: circle?.price_cents || 0,
      })
      .eq("circle_id", circleId)
      .eq("user_id", user.id);

    if (updateError) throw new Error(`Failed to update membership: ${updateError.message}`);

    // Decrement member count
    if (circle && circle.current_members > 0) {
      await supabase
        .from("circles")
        .update({ current_members: circle.current_members - 1 })
        .eq("id", circleId);
    }

    logStep("Member successfully left circle");

    return new Response(
      JSON.stringify({ success: true, message: "Successfully left the circle" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
