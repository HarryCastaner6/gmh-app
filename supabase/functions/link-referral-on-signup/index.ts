import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, email, referralCode } = await req.json();

    if (!userId || !email) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing userId or email" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 400 }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Attempt to resolve referral source
    const code = referralCode || null;

    // If no code was provided, try to infer from the user's profile referral_code
    let effectiveCode = code;
    if (!effectiveCode) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('referral_code')
        .eq('id', userId)
        .single();
      effectiveCode = profile?.referral_code || null;
    }

    if (!effectiveCode) {
      // No code to link; still succeed to avoid blocking UX
      return new Response(
        JSON.stringify({ success: true, message: "No referral code found to link" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
      );
    }

    // 1) Try to update the most recent pending referral for this code
    const { data: existingReferrals, error: fetchErr } = await supabase
      .from('affiliate_referrals')
      .select('id, referred_user_id, status')
      .or(`referral_code.eq.${effectiveCode},referrer_email.eq.${effectiveCode}`)
      .order('created_at', { ascending: false })
      .limit(1);

    if (fetchErr) {
      console.error('Error fetching existing referrals:', fetchErr);
    }

    let referralId: string | null = null;
    let action = 'updated';

    if (existingReferrals && existingReferrals.length > 0) {
      const latest = existingReferrals[0];
      referralId = latest.id;

      // Only update if not already linked
      if (!latest.referred_user_id) {
        const { error: updateErr } = await supabase
          .from('affiliate_referrals')
          .update({ referred_user_id: userId })
          .eq('id', latest.id);

        if (updateErr) {
          console.error('Error updating referral:', updateErr);
        }
      } else {
        action = 'already_linked';
      }
    } else {
      // 2) Create a new referral row as a failsafe if none exists
      const { data: inserted, error: insertErr } = await supabase
        .from('affiliate_referrals')
        .insert({
          referrer_email: effectiveCode,
          referral_code: effectiveCode,
          referred_user_id: userId,
          status: 'pending',
          created_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (insertErr) {
        console.error('Error inserting referral:', insertErr);
        return new Response(
          JSON.stringify({ success: false, message: 'Failed to link referral', error: insertErr.message }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
        );
      }

      referralId = inserted?.id || null;
      action = 'inserted';
    }

    // 3) Update backup table for observability (best effort)
    const sessionId = `session_${Date.now()}_${Math.random()}`;
    await supabase.from('affiliate_clicks_backup').insert({
      referral_code: effectiveCode,
      referrer_email: effectiveCode,
      user_id: userId,
      session_id: sessionId,
      status: 'linked',
      note: `Linked at signup for ${email}`,
      page_url: 'link-referral-on-signup',
      user_agent: 'edge-func',
    });

    return new Response(
      JSON.stringify({ success: true, action, referral_id: referralId, code: effectiveCode }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error: any) {
    console.error('Link referral on signup error:', error);
    return new Response(
      JSON.stringify({ success: false, message: error?.message || 'Unknown error' }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
