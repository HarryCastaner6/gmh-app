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

  try {
    const { session_id } = await req.json();
    
    if (!session_id) {
      throw new Error("No session ID provided");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
      apiVersion: "2025-08-27.basil",
    });

    // Retrieve the checkout session
    const session = await stripe.checkout.sessions.retrieve(session_id);
    
    if (session.payment_status !== 'paid') {
      throw new Error("Payment not completed");
    }

    const metadata = session.metadata!;
    const userId = metadata.user_id;
    const referrerId = metadata.referrer_id || null;
    const membershipType = metadata.membership_type;
    const tierName = metadata.tier_name;
    const membershipNumber = parseInt(metadata.membership_number);
    const priceCents = parseInt(metadata.price_cents);

    // Check if membership already exists for this session
    const { data: existingMembership } = await supabaseClient
      .from('memberships')
      .select('*')
      .eq('stripe_payment_intent_id', session.payment_intent as string)
      .single();

    if (existingMembership) {
      return new Response(JSON.stringify({ 
        success: true, 
        membership: existingMembership 
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Find the correct tier
    const { data: tierData } = await supabaseClient
      .from('membership_tiers')
      .select('*')
      .eq('tier_name', tierName)
      .single();

    // Create the membership record
    const { data: membership, error: membershipError } = await supabaseClient
      .from('memberships')
      .insert({
        user_id: userId,
        membership_type: membershipType,
        tier_id: tierData?.id,
        purchase_price_cents: priceCents,
        stripe_payment_intent_id: session.payment_intent as string,
        commission_eligible: membershipType !== 'golden_circle',
        referrer_id: referrerId,
        membership_number: membershipNumber,
        status: 'active'
      })
      .select()
      .single();

    if (membershipError) {
      throw new Error(`Failed to create membership: ${membershipError.message}`);
    }

    // Update user profile
    await supabaseClient
      .from('profiles')
      .update({
        membership_id: membership.id,
        membership_type: membershipType,
        is_founding_member: true
      })
      .eq('id', userId);

    // Track affiliate conversion
    try {
      const { error: conversionError } = await supabaseClient.functions.invoke('track-affiliate-conversion', {
        body: {
          userId,
          membershipId: membership.id,
          amountCents: priceCents,
          membershipType
        }
      });

      if (conversionError) {
        console.error('Failed to track affiliate conversion:', conversionError);
      } else {
        console.log('Affiliate conversion tracked successfully');
      }
    } catch (conversionError) {
      console.error('Failed to track affiliate conversion:', conversionError);
      // Don't fail the payment if conversion tracking fails
    }

    return new Response(JSON.stringify({ 
      success: true, 
      membership 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('Process membership payment error:', error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});