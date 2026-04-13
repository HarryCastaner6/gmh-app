import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[VERIFY-CIRCLE-PAYMENT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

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
    if (userError || !userData.user) throw new Error("Not authenticated");

    const user = userData.user;
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { circleId } = await req.json();
    if (!circleId) throw new Error("circleId is required");

    logStep("Checking payment for circle", { circleId });

    // First check if user is already a member
    const { data: existingMember } = await supabase
      .from("circle_members")
      .select("id, payment_status")
      .eq("circle_id", circleId)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingMember?.payment_status === "active") {
      logStep("User is already an active member");
      return new Response(JSON.stringify({ 
        success: true, 
        message: "Already a member",
        alreadyMember: true 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check Stripe for recent successful payments for this user and circle
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Find customer by email
    const customers = await stripe.customers.list({ email: user.email!, limit: 1 });
    if (customers.data.length === 0) {
      logStep("No Stripe customer found");
      return new Response(JSON.stringify({ 
        success: false, 
        message: "No payment found" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const customerId = customers.data[0].id;
    logStep("Found customer", { customerId });

    // List recent checkout sessions for this customer
    const sessions = await stripe.checkout.sessions.list({
      customer: customerId,
      limit: 10,
    });

    // Find a successful session for this circle
    const matchingSession = sessions.data.find(session => 
      session.metadata?.circle_id === circleId &&
      session.metadata?.user_id === user.id &&
      session.payment_status === "paid"
    );

    if (!matchingSession) {
      logStep("No matching paid session found for circle");
      return new Response(JSON.stringify({ 
        success: false, 
        message: "No completed payment found for this circle" 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    logStep("Found matching paid session", { sessionId: matchingSession.id });

    // Get circle details
    const { data: circle } = await supabase
      .from("circles")
      .select("price_cents, guide_id")
      .eq("id", circleId)
      .single();

    const mentorId = matchingSession.metadata?.mentor_id || circle?.guide_id;
    const platformFeePercent = parseFloat(matchingSession.metadata?.platform_fee_percent || "15");

    // Create subscription record
    const { error: subError } = await supabase
      .from("circle_subscriptions")
      .upsert({
        circle_id: circleId,
        user_id: user.id,
        stripe_subscription_id: matchingSession.subscription as string || null,
        stripe_customer_id: customerId,
        status: "active",
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      }, { onConflict: "circle_id,user_id" });

    if (subError) {
      logStep("Error creating subscription", { error: subError });
    }

    // Add user to circle_members
    const { error: memberError } = await supabase
      .from("circle_members")
      .upsert({
        circle_id: circleId,
        user_id: user.id,
        role: "member",
        payment_status: "active",
        joined_at: new Date().toISOString(),
      }, { onConflict: "circle_id,user_id" });

    if (memberError) {
      logStep("Error adding member", { error: memberError });
      throw new Error("Failed to add member: " + memberError.message);
    }

    // Record transaction if not already recorded
    if (circle && mentorId) {
      const { data: existingTx } = await supabase
        .from("circle_transactions")
        .select("id")
        .eq("stripe_payment_intent_id", matchingSession.payment_intent as string)
        .maybeSingle();

      if (!existingTx) {
        const grossAmount = circle.price_cents;
        const platformFee = Math.round(grossAmount * (platformFeePercent / 100));
        const mentorPayout = grossAmount - platformFee;

        await supabase
          .from("circle_transactions")
          .insert({
            circle_id: circleId,
            finder_id: user.id,
            mentor_id: mentorId,
            gross_amount_cents: grossAmount,
            platform_fee_cents: platformFee,
            platform_fee_percentage: platformFeePercent,
            mentor_payout_cents: mentorPayout,
            stripe_payment_intent_id: matchingSession.payment_intent as string,
            transaction_type: matchingSession.subscription ? "subscription" : "one_time",
            payout_status: "completed",
          });

        logStep("Transaction recorded");
      }
    }

    // Update circle member count
    const { count } = await supabase
      .from("circle_members")
      .select("*", { count: "exact", head: true })
      .eq("circle_id", circleId)
      .eq("payment_status", "active");

    await supabase
      .from("circles")
      .update({ current_members: count || 0 })
      .eq("id", circleId);

    logStep("Member added successfully", { circleId, userId: user.id });

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Payment verified and access granted" 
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
