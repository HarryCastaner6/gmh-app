// Supabase Edge Function: forward-webhook
// Forwards webhook payloads to third-party endpoints (e.g., GoHighLevel)
// CORS enabled and JWT verification disabled via config.toml

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, payload } = await req.json();

    if (!url || !payload) {
      return new Response(JSON.stringify({ error: 'Missing url or payload' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Basic URL validation - only allow https
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'https:') {
        return new Response(JSON.stringify({ error: 'Only https URLs are allowed' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }
    } catch (_) {
      return new Response(JSON.stringify({ error: 'Invalid URL' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    // Forward to third-party webhook
    const forwardRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const ok = forwardRes.ok;
    let bodyText = '';
    try {
      bodyText = await forwardRes.text();
    } catch (_) {}

    const responseBody = {
      success: ok,
      status: forwardRes.status,
      statusText: forwardRes.statusText,
      body: bodyText || null,
    };

    return new Response(JSON.stringify(responseBody), {
      status: ok ? 200 : 502,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (error) {
    console.error('forward-webhook error', error);
    return new Response(JSON.stringify({ success: false, error: String(error) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
});