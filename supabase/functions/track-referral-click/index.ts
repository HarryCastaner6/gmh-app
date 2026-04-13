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
    const { referrerEmail, referralCode, ipAddress, userAgent, url } = await req.json();
    
    if (!referrerEmail) {
      throw new Error("Missing referrer email");
    }

    console.log(`Tracking referral click from: ${referrerEmail}`);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // BACKUP TRACKING: Always log to backup table first
    const sessionId = `session_${Date.now()}_${Math.random()}`;
    const backupRecord = {
      referral_code: referralCode || referrerEmail,
      referrer_email: referrerEmail,
      session_id: sessionId,
      ip_address: ipAddress,
      user_agent: userAgent,
      page_url: url,
      status: 'tracked'
    };

    const { error: backupError } = await supabaseClient
      .from('affiliate_clicks_backup')
      .insert(backupRecord);

    if (backupError) {
      console.error('Backup tracking failed:', backupError);
    } else {
      console.log('Backup click tracked successfully');
    }

    // Insert referral tracking record
    const { data, error } = await supabaseClient
      .from('affiliate_referrals')
      .insert({
        referrer_email: referrerEmail,
        referral_code: referralCode || referrerEmail,
        ip_address: ipAddress,
        user_agent: userAgent,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error tracking referral:', error);
      // Don't fail if tracking fails
      return new Response(JSON.stringify({ 
        success: true,
        message: "Referral noted but tracking failed",
        error: error.message,
        backup_logged: !backupError
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    console.log(`Referral click tracked successfully:`, data);

    return new Response(JSON.stringify({ 
      success: true,
      message: "Referral click tracked successfully",
      referral_id: data.id,
      backup_logged: !backupError
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error('Track referral click error:', error);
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