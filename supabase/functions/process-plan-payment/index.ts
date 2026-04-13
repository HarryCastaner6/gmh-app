import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PROCESS-PLAN-PAYMENT] ${step}${detailsStr}`);
};

// Plan configuration
const PLAN_CONFIG = {
  starter: { transactionFee: 7.0, canMonetize: true, storageLimitBytes: 10 * 1024 * 1024 * 1024 }, // 10GB, 7% fee
  pro: { transactionFee: 2.7, canMonetize: true, storageLimitBytes: 50 * 1024 * 1024 * 1024 },    // 50GB
  founding_member: { transactionFee: 0, canMonetize: true, storageLimitBytes: null }              // Unlimited, 0% fee
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { session_id } = await req.json();
    if (!session_id) throw new Error("session_id is required");
    logStep("Processing session", { session_id });

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY is not set");

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ['subscription', 'payment_intent']
    });

    if (session.payment_status !== 'paid') {
      throw new Error(`Payment not completed. Status: ${session.payment_status}`);
    }

    logStep("Session retrieved", { 
      paymentStatus: session.payment_status,
      mode: session.mode,
      metadata: session.metadata 
    });

    const userId = session.metadata?.user_id;
    const planType = session.metadata?.plan_type as 'starter' | 'pro' | 'founding_member';

    if (!userId || !planType) {
      throw new Error("Missing user_id or plan_type in session metadata");
    }

    const planConfig = PLAN_CONFIG[planType];
    if (!planConfig) {
      throw new Error(`Invalid plan type: ${planType}`);
    }

    // Get subscription details if applicable
    let subscriptionId: string | null = null;
    let subscriptionEnd: string | null = null;

    if (session.mode === 'subscription' && session.subscription) {
      const subscription = session.subscription as Stripe.Subscription;
      subscriptionId = subscription.id;
      
      // Handle subscription end date safely - it may be in different formats
      if (subscription.current_period_end) {
        const endTimestamp = typeof subscription.current_period_end === 'number' 
          ? subscription.current_period_end 
          : parseInt(String(subscription.current_period_end), 10);
        
        if (!isNaN(endTimestamp) && endTimestamp > 0) {
          subscriptionEnd = new Date(endTimestamp * 1000).toISOString();
        }
      }
      logStep("Subscription details", { subscriptionId, subscriptionEnd });
    }

    // Handle founding member special logic
    let foundingMemberNumber: number | null = null;
    let foundingMemberWave: number | null = null;

    if (planType === 'founding_member') {
      // Get the next founding member number
      const { data: maxNumber } = await supabase
        .from('profiles')
        .select('founding_member_number')
        .not('founding_member_number', 'is', null)
        .order('founding_member_number', { ascending: false })
        .limit(1)
        .single();

      foundingMemberNumber = (maxNumber?.founding_member_number || 0) + 1;
      
      // Determine wave
      if (foundingMemberNumber <= 100) {
        foundingMemberWave = null; // First 100 get numbered badges
      } else if (foundingMemberNumber <= 1000) {
        foundingMemberWave = 1;
      } else if (foundingMemberNumber <= 2000) {
        foundingMemberWave = 2;
      } else if (foundingMemberNumber <= 3000) {
        foundingMemberWave = 3;
      } else if (foundingMemberNumber <= 4000) {
        foundingMemberWave = 4;
      } else {
        foundingMemberWave = 5;
      }

      logStep("Founding member assignment", { foundingMemberNumber, foundingMemberWave });
    }

    // Update user profile
    const updateData: any = {
      subscription_plan: planType,
      transaction_fee_percentage: planConfig.transactionFee,
      can_monetize_circles: planConfig.canMonetize,
      storage_limit_bytes: planConfig.storageLimitBytes,
      subscription_stripe_id: subscriptionId,
      subscription_current_period_end: subscriptionEnd,
      updated_at: new Date().toISOString()
    };

    if (planType === 'founding_member') {
      updateData.is_founding_member = true;
      updateData.founding_member_number = foundingMemberNumber;
      updateData.founding_member_wave = foundingMemberWave;
    }

    const { error: updateError } = await supabase
      .from('profiles')
      .update(updateData)
      .eq('id', userId);

    if (updateError) {
      logStep("Error updating profile", { error: updateError });
      throw new Error(`Failed to update profile: ${updateError.message}`);
    }

    logStep("Profile updated successfully", { userId, planType });

    return new Response(JSON.stringify({ 
      success: true,
      plan: planType,
      foundingMemberNumber,
      foundingMemberWave,
      canMonetize: planConfig.canMonetize,
      transactionFee: planConfig.transactionFee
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
