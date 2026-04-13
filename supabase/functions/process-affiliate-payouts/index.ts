import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  console.log(`[PROCESS-PAYOUTS] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting Stripe Connect payout processing");

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not configured");

    const stripe = new Stripe(stripeKey, {
      apiVersion: "2025-08-27.basil",
    });

    // Get pending payouts
    const { data: pendingPayouts, error: payoutsError } = await supabaseAdmin
      .rpc('get_pending_payouts', { batch_size: 50 });

    if (payoutsError) {
      logStep("Error fetching pending payouts", payoutsError);
      throw payoutsError;
    }

    logStep(`Found ${pendingPayouts?.length || 0} pending payouts`);

    const results = {
      processed: 0,
      failed: 0,
      skipped: 0,
      errors: [] as any[]
    };

    for (const payout of pendingPayouts || []) {
      try {
        logStep(`Processing payout ${payout.payout_id}`, {
          affiliate: payout.affiliate_email,
          amount: payout.amount_cents / 100
        });

        // Get affiliate's Stripe Connect account
        const { data: affiliateProfile, error: profileError } = await supabaseAdmin
          .from('profiles')
          .select('stripe_connect_account_id, stripe_connect_charges_enabled')
          .eq('id', payout.affiliate_user_id)
          .single();

        if (profileError || !affiliateProfile?.stripe_connect_account_id) {
          logStep(`No Stripe Connect account for ${payout.affiliate_email} — skipping`);
          
          await supabaseAdmin.rpc('fail_payout', {
            payout_id: payout.payout_id,
            failure_reason: 'Affiliate has not connected a Stripe account. They must complete Stripe Connect onboarding to receive payouts.'
          });

          results.skipped++;
          results.errors.push({
            payoutId: payout.payout_id,
            error: 'No Stripe Connect account'
          });
          continue;
        }

        // Mark as processing
        await supabaseAdmin.rpc('mark_payout_processing', {
          payout_id: payout.payout_id
        });

        // Create Stripe transfer to the affiliate's connected account
        const transfer = await stripe.transfers.create({
          amount: payout.amount_cents,
          currency: 'usd',
          destination: affiliateProfile.stripe_connect_account_id,
          description: `FindYourMentor affiliate commission payout`,
          metadata: {
            payout_id: payout.payout_id,
            affiliate_email: payout.affiliate_email,
          },
        });

        logStep(`Stripe transfer created`, { transferId: transfer.id, amount: payout.amount_cents });

        // Mark as completed
        await supabaseAdmin.rpc('complete_payout', {
          payout_id: payout.payout_id,
          transaction_id: transfer.id,
          processed_by_id: '00000000-0000-0000-0000-000000000000'
        });

        // Send email notification (non-critical)
        try {
          await supabaseAdmin.functions.invoke('send-promotional-email', {
            body: {
              to: payout.affiliate_email,
              subject: 'Payout Completed - FindYourMentor',
              type: 'payout_completed',
              data: {
                amount: (payout.amount_cents / 100).toFixed(2),
                method: 'Stripe Connect',
                transactionId: transfer.id,
              }
            }
          });
        } catch (emailError) {
          logStep('Email notification failed (non-critical)', emailError);
        }

        results.processed++;
        logStep(`Payout completed`, { payoutId: payout.payout_id });

      } catch (error: any) {
        logStep(`Error processing payout ${payout.payout_id}`, error.message);
        
        await supabaseAdmin.rpc('fail_payout', {
          payout_id: payout.payout_id,
          failure_reason: error.message
        });

        results.failed++;
        results.errors.push({
          payoutId: payout.payout_id,
          error: error.message
        });
      }
    }

    logStep("Payout processing completed", results);

    return new Response(JSON.stringify({
      success: true,
      ...results
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error: any) {
    logStep("ERROR in process-affiliate-payouts", error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
