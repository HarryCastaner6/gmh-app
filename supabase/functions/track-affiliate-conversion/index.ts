import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ConversionRequest {
  userId: string;
  membershipId: string;
  amountCents: number;
  membershipType: string;
}

const logStep = (step: string, details?: any) => {
  console.log(`[TRACK-CONVERSION] ${step}`, details ? JSON.stringify(details) : '');
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, membershipId, amountCents, membershipType }: ConversionRequest = await req.json();
    
    if (!userId || !membershipId || !amountCents) {
      throw new Error("Missing required fields");
    }

    logStep(`Tracking conversion for user ${userId}, membership ${membershipId}, amount $${amountCents / 100}`);

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Find the direct referral record (tier 1)
    const { data: referral, error: referralError } = await supabaseClient
      .from('affiliate_referrals')
      .select('id, referrer_email, referred_user_id')
      .eq('referred_user_id', userId)
      .eq('status', 'pending')
      .maybeSingle();

    if (referralError) {
      logStep('Error fetching referral', referralError);
    }

    if (!referral) {
      logStep('No pending referral found for this user');
      return new Response(JSON.stringify({ 
        success: true,
        message: "No referral to track"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Get tier 1 referrer's profile
    const { data: tier1Referrer, error: tier1Error } = await supabaseClient
      .from('profiles')
      .select('id, email, membership_type, is_founding_member')
      .eq('email', referral.referrer_email)
      .single();

    if (tier1Error || !tier1Referrer) {
      logStep('Error fetching tier 1 referrer profile', tier1Error);
      throw new Error('Tier 1 referrer profile not found');
    }

    // Commission rates:
    // Tier 1: Founding = 20%, Regular = 10%
    // Tier 2: Founding = 10%, Regular = 5%
    const isTier1Founding = tier1Referrer.is_founding_member === true || tier1Referrer.membership_type === 'founding';
    const tier1Rate = isTier1Founding ? 0.20 : 0.10;
    const tier1CommissionCents = Math.floor(amountCents * tier1Rate);

    // Create tier 1 commission
    if (tier1CommissionCents > 0) {
      const { error: commissionError } = await supabaseClient
        .from('affiliate_commissions')
        .insert({
          affiliate_user_id: tier1Referrer.id,
          membership_id: membershipId,
          commission_type: 'direct',
          commission_rate: tier1Rate,
          commission_amount_cents: tier1CommissionCents,
          status: 'pending'
        });

      if (commissionError) {
        logStep('Error creating tier 1 commission', commissionError);
        throw new Error('Failed to create tier 1 commission record');
      }

      logStep(`Tier 1 commission: $${tier1CommissionCents / 100} (${tier1Rate * 100}%) for ${referral.referrer_email}`);
    }

    // --- TIER 2: Find who referred the tier 1 referrer ---
    let tier2CommissionCents = 0;
    let tier2Rate = 0;

    const { data: tier2Referral, error: tier2RefError } = await supabaseClient
      .from('affiliate_referrals')
      .select('id, referrer_email')
      .eq('referred_user_id', tier1Referrer.id)
      .in('status', ['converted', 'pending'])
      .maybeSingle();

    if (tier2RefError) {
      logStep('Error fetching tier 2 referral', tier2RefError);
    }

    if (tier2Referral) {
      // Get tier 2 referrer's profile
      const { data: tier2Referrer, error: tier2ProfileError } = await supabaseClient
        .from('profiles')
        .select('id, email, membership_type, is_founding_member')
        .eq('email', tier2Referral.referrer_email)
        .single();

      if (tier2ProfileError) {
        logStep('Error fetching tier 2 referrer profile', tier2ProfileError);
      }

      if (tier2Referrer) {
        const isTier2Founding = tier2Referrer.is_founding_member === true || tier2Referrer.membership_type === 'founding';
        tier2Rate = isTier2Founding ? 0.10 : 0.05;
        tier2CommissionCents = Math.floor(amountCents * tier2Rate);

        if (tier2CommissionCents > 0) {
          const { error: t2CommError } = await supabaseClient
            .from('affiliate_commissions')
            .insert({
              affiliate_user_id: tier2Referrer.id,
              membership_id: membershipId,
              commission_type: 'second_tier',
              commission_rate: tier2Rate,
              commission_amount_cents: tier2CommissionCents,
              status: 'pending'
            });

          if (t2CommError) {
            logStep('Error creating tier 2 commission', t2CommError);
          } else {
            logStep(`Tier 2 commission: $${tier2CommissionCents / 100} (${tier2Rate * 100}%) for ${tier2Referral.referrer_email}`);
          }
        }
      }
    } else {
      logStep('No tier 2 referrer found');
    }

    // Update referral status to converted
    const { error: updateError } = await supabaseClient
      .from('affiliate_referrals')
      .update({
        status: 'converted',
        converted_at: new Date().toISOString(),
        conversion_value_cents: amountCents
      })
      .eq('id', referral.id);

    if (updateError) {
      logStep('Error updating referral status', updateError);
    }

    return new Response(JSON.stringify({ 
      success: true,
      message: "Conversion tracked successfully",
      tier1: {
        commission_amount_cents: tier1CommissionCents,
        commission_rate: tier1Rate,
        referrer_email: referral.referrer_email,
      },
      tier2: tier2CommissionCents > 0 ? {
        commission_amount_cents: tier2CommissionCents,
        commission_rate: tier2Rate,
        referrer_email: tier2Referral?.referrer_email,
      } : null,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    logStep('Track conversion error', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
