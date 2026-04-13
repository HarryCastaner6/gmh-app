import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[STRIPE-CIRCLE-WEBHOOK] ${step}${detailsStr}`);
};

serve(async (req) => {
  try {
    logStep("Webhook received");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    const webhookSecret = Deno.env.get("STRIPE_CIRCLE_WEBHOOK_SECRET");
    
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    let event: Stripe.Event;

    if (webhookSecret && signature) {
      try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
      } catch (err) {
        logStep("Webhook signature verification failed", { error: err });
        return new Response(JSON.stringify({ error: "Invalid signature" }), { status: 400 });
      }
    } else {
      event = JSON.parse(body);
      logStep("No webhook secret configured, parsing body directly");
    }

    logStep("Event received", { type: event.type, id: event.id });

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        logStep("Checkout session completed", { sessionId: session.id });

        const sessionType = session.metadata?.type;
        
        // Handle feature subscription checkout
        if (sessionType === 'feature_subscription') {
          const userId = session.metadata?.user_id;
          const featureKey = session.metadata?.feature_key;
          const featureName = session.metadata?.feature_name;
          const billingCycle = session.metadata?.billing_cycle || 'monthly';

          if (!userId || !featureKey) {
            logStep("Missing feature subscription metadata", { userId, featureKey });
            break;
          }

          logStep("Processing feature subscription", { userId, featureKey, featureName });

          // Create feature subscription record
          const { error: featureSubError } = await supabase
            .from("feature_subscriptions")
            .upsert({
              user_id: userId,
              feature_name: featureKey,
              feature_price_cents: session.amount_total || 0,
              billing_cycle: billingCycle,
              status: "active",
              stripe_subscription_id: session.subscription as string,
              stripe_price_id: session.metadata?.price_id || null,
              started_at: new Date().toISOString(),
              current_period_end: new Date(Date.now() + (billingCycle === 'yearly' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
            }, { onConflict: "user_id,feature_name" });

          if (featureSubError) {
            logStep("Error creating feature subscription", { error: featureSubError });
          } else {
            logStep("Feature subscription created", { userId, featureKey });
          }

          // Special handling for mentor_webpage - grant access
          if (featureKey === 'mentor_webpage') {
            const { error: profileError } = await supabase
              .from("profiles")
              .update({ has_website_access: true })
              .eq("id", userId);

            if (profileError) {
              logStep("Error updating has_website_access", { error: profileError.message });
            } else {
              logStep("Updated has_website_access to true for user", { userId });
            }
          }

          // Special handling for vanity URL - can extend later
          if (featureKey === 'mentor_webpage_vanity_url') {
            logStep("Vanity URL subscription activated", { userId });
            // Future: Enable custom handle functionality
          }

          break;
        }

        // Handle circle subscription checkout (existing logic)
        const circleId = session.metadata?.circle_id;
        const userId = session.metadata?.user_id;
        const mentorId = session.metadata?.mentor_id;
        const platformFeePercent = parseFloat(session.metadata?.platform_fee_percent || "15");

        if (!circleId || !userId) {
          logStep("Missing circle metadata", { circleId, userId });
          break;
        }

        // Get circle details for transaction record
        const { data: circle } = await supabase
          .from("circles")
          .select("price_cents, guide_id")
          .eq("id", circleId)
          .single();

        // Create circle subscription record
        const { error: subError } = await supabase
          .from("circle_subscriptions")
          .upsert({
            circle_id: circleId,
            user_id: userId,
            stripe_subscription_id: session.subscription as string,
            stripe_customer_id: session.customer as string,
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
            user_id: userId,
            role: "member",
            payment_status: "active",
            joined_at: new Date().toISOString(),
          }, { onConflict: "circle_id,user_id" });

        if (memberError) {
          logStep("Error adding member", { error: memberError });
        }

        // Record transaction with fee split
        if (circle && mentorId) {
          const grossAmount = circle.price_cents;
          const platformFee = Math.round(grossAmount * (platformFeePercent / 100));
          const mentorPayout = grossAmount - platformFee;

          const { error: txError } = await supabase
            .from("circle_transactions")
            .insert({
              circle_id: circleId,
              finder_id: userId,
              mentor_id: mentorId,
              gross_amount_cents: grossAmount,
              platform_fee_cents: platformFee,
              platform_fee_percentage: platformFeePercent,
              mentor_payout_cents: mentorPayout,
              stripe_payment_intent_id: session.payment_intent as string,
              transaction_type: session.subscription ? "subscription" : "one_time",
              payout_status: "completed",
            });

          if (txError) {
            logStep("Error recording transaction", { error: txError });
          } else {
            logStep("Transaction recorded", { 
              grossAmount, 
              platformFee, 
              platformFeePercent,
              mentorPayout 
            });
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

        logStep("Member added successfully", { circleId, userId });
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription updated", { subscriptionId: subscription.id, status: subscription.status });

        const { error } = await supabase
          .from("circle_subscriptions")
          .update({
            status: subscription.status,
            cancel_at_period_end: subscription.cancel_at_period_end,
            current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_subscription_id", subscription.id);

        if (error) logStep("Error updating subscription", { error });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        logStep("Subscription cancelled", { subscriptionId: subscription.id });

        // Get the subscription record to find user and circle
        const { data: subData } = await supabase
          .from("circle_subscriptions")
          .select("circle_id, user_id")
          .eq("stripe_subscription_id", subscription.id)
          .single();

        if (subData) {
          // Update subscription status
          await supabase
            .from("circle_subscriptions")
            .update({
              status: "cancelled",
              updated_at: new Date().toISOString(),
            })
            .eq("stripe_subscription_id", subscription.id);

          // Update member payment status
          await supabase
            .from("circle_members")
            .update({ payment_status: "cancelled" })
            .eq("circle_id", subData.circle_id)
            .eq("user_id", subData.user_id);

          // Update member count
          const { count } = await supabase
            .from("circle_members")
            .select("*", { count: "exact", head: true })
            .eq("circle_id", subData.circle_id)
            .eq("payment_status", "active");

          await supabase
            .from("circles")
            .update({ current_members: count || 0 })
            .eq("id", subData.circle_id);

          logStep("Member removed on cancellation", { circleId: subData.circle_id, userId: subData.user_id });
        }
        break;
      }

      case "invoice.payment_succeeded": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Invoice payment succeeded", { invoiceId: invoice.id });

        if (invoice.subscription) {
          await supabase
            .from("circle_subscriptions")
            .update({
              status: "active",
              updated_at: new Date().toISOString(),
            })
            .eq("stripe_subscription_id", invoice.subscription as string);
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        logStep("Invoice payment failed", { invoiceId: invoice.id });

        if (invoice.subscription) {
          await supabase
            .from("circle_subscriptions")
            .update({
              status: "past_due",
              updated_at: new Date().toISOString(),
            })
            .eq("stripe_subscription_id", invoice.subscription as string);
        }
        break;
      }

      default:
        logStep("Unhandled event type", { type: event.type });
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { "Content-Type": "application/json" },
      status: 500,
    });
  }
});
