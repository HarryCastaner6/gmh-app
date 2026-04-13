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
    const { userId, email, fullName } = await req.json();
    
    if (!userId || !email || !fullName) {
      throw new Error("Missing required fields: userId, email, or fullName");
    }

    console.log(`Auto-registering user as affiliate: ${email}`);

    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Check if user already has affiliate status
    const { data: existingProfile } = await supabaseClient
      .from('profiles')
      .select('is_pap_affiliate, pap_affiliate_id')
      .eq('id', userId)
      .single();

    if (existingProfile?.is_pap_affiliate) {
      console.log(`User ${email} is already registered as affiliate`);
      return new Response(JSON.stringify({ 
        success: true,
        message: "User already registered as affiliate",
        already_registered: true
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Register user as affiliate in our system
    const { error: updateError } = await supabaseClient
      .from('profiles')
      .update({
        is_pap_affiliate: true,
        pap_affiliate_id: email,
        pap_refid: email
      })
      .eq('id', userId);

    if (updateError) {
      console.error('Profile update error:', updateError);
      throw new Error('Failed to update profile with affiliate status');
    }

    console.log(`Successfully auto-registered affiliate: ${email}`);

    return new Response(JSON.stringify({ 
      success: true,
      message: "User successfully registered as affiliate"
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error('Auto-register affiliate error:', error);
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