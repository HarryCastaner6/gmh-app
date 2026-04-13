import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError || !userData.user) throw new Error("Not authenticated");
    const user = userData.user;

    // Check if user is admin
    const { data: profile } = await supabaseClient
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single();

    if (!profile?.is_admin) {
      throw new Error("Only admins can process refunds");
    }

    const { payment_intent_id, amount_cents, reason, circle_id, member_user_id } = await req.json();

    if (!payment_intent_id) {
      throw new Error("payment_intent_id is required");
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Create refund
    const refundParams: any = {
      payment_intent: payment_intent_id,
    };
    if (amount_cents) {
      refundParams.amount = amount_cents;
    }
    if (reason) {
      refundParams.reason = reason; // "duplicate", "fraudulent", "requested_by_customer"
    }

    const refund = await stripe.refunds.create(refundParams);
    console.log("[REFUND] Refund created:", refund.id);

    // If circle membership, deactivate it
    if (circle_id && member_user_id) {
      await supabaseClient
        .from("circle_members")
        .update({ payment_status: "refunded" })
        .eq("circle_id", circle_id)
        .eq("user_id", member_user_id);

      // Cancel subscription if exists
      const { data: sub } = await supabaseClient
        .from("circle_subscriptions")
        .select("stripe_subscription_id")
        .eq("circle_id", circle_id)
        .eq("user_id", member_user_id)
        .eq("status", "active")
        .single();

      if (sub?.stripe_subscription_id) {
        try {
          await stripe.subscriptions.cancel(sub.stripe_subscription_id);
          await supabaseClient
            .from("circle_subscriptions")
            .update({ status: "cancelled" })
            .eq("circle_id", circle_id)
            .eq("user_id", member_user_id);
        } catch (cancelErr) {
          console.error("[REFUND] Failed to cancel subscription:", cancelErr);
        }
      }

      // Update transaction status
      await supabaseClient
        .from("circle_transactions")
        .update({ payout_status: "refunded" })
        .eq("circle_id", circle_id)
        .eq("finder_id", member_user_id)
        .eq("payout_status", "pending");
    }

    return new Response(JSON.stringify({
      success: true,
      refund_id: refund.id,
      status: refund.status,
      amount: refund.amount,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    console.error("[REFUND] Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
