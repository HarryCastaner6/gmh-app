import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GHL-WEBHOOK] ${step}${detailsStr}`);
};

interface WebhookPayload {
  event: 'user_registered' | 'founding_membership_purchased' | 'circle_pro_upgraded' | 'circle_created';
  user_id: string;
  email: string;
  full_name?: string;
  plan_type?: string;
  circle_id?: string;
  circle_name?: string;
  metadata?: Record<string, any>;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function invoked");

    const payload: WebhookPayload = await req.json();
    logStep("Payload received", { event: payload.event, email: payload.email });

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check if GHL webhooks are enabled
    const { data: flagData } = await supabase
      .from('feature_flags')
      .select('is_enabled')
      .eq('flag_key', 'ghl_webhooks')
      .single();

    if (!flagData?.is_enabled) {
      logStep("GHL webhooks disabled via feature flag");
      return new Response(JSON.stringify({ skipped: true, reason: 'disabled' }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Check user communication preferences
    const { data: profile } = await supabase
      .from('profiles')
      .select('can_receive_marketing, can_receive_product_updates, full_name')
      .eq('id', payload.user_id)
      .single();

    // For transactional events (purchases, circle creation), always send
    // For marketing events (registration), respect preferences
    const isTransactional = ['founding_membership_purchased', 'circle_pro_upgraded', 'circle_created'].includes(payload.event);
    
    if (!isTransactional && profile && !profile.can_receive_marketing) {
      logStep("User opted out of marketing emails", { userId: payload.user_id });
      return new Response(JSON.stringify({ skipped: true, reason: 'opted_out' }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    // Determine user segment tags
    const { data: membershipData } = await supabase
      .from('profiles')
      .select('is_founding_member, circle_pro_until, subscription_plan')
      .eq('id', payload.user_id)
      .single();

    const tags: string[] = [];
    if (membershipData?.is_founding_member) tags.push('founding_member');
    if (membershipData?.circle_pro_until && new Date(membershipData.circle_pro_until) > new Date()) {
      tags.push('circle_pro');
    }
    if (!membershipData?.is_founding_member && !membershipData?.circle_pro_until) {
      tags.push('regular_user');
    }

    // Build GHL-compatible webhook payload
    const ghlPayload = {
      event: payload.event,
      contact: {
        email: payload.email,
        name: payload.full_name || profile?.full_name || '',
        tags,
        customField: {
          user_id: payload.user_id,
          plan_type: payload.plan_type || membershipData?.subscription_plan || 'free',
          circle_id: payload.circle_id || '',
          circle_name: payload.circle_name || '',
          event_timestamp: new Date().toISOString(),
        },
      },
    };

    // Send to GHL webhook URL (stored as secret)
    const ghlWebhookUrl = Deno.env.get("GHL_WEBHOOK_URL");
    
    if (ghlWebhookUrl) {
      const response = await fetch(ghlWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ghlPayload),
      });

      logStep("GHL webhook sent", { 
        status: response.status, 
        event: payload.event 
      });
    } else {
      logStep("GHL_WEBHOOK_URL not configured, logging payload only", ghlPayload);
    }

    // Log the event for audit
    await supabase.from('analytics_events').insert({
      user_id: payload.user_id,
      event_type: `ghl_${payload.event}`,
      event_data: ghlPayload,
    });

    return new Response(JSON.stringify({ success: true, event: payload.event }), {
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
