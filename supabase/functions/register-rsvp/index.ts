// Supabase Edge Function: register-rsvp
// Public endpoint to create or idempotently confirm an RSVP
// Uses service role to bypass RLS safely; never exposes the key to the client

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface RSVPBody {
  event_id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  additional_info?: string | null;
  user_id?: string | null;
}

Deno.serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body: RSVPBody = await req.json();
    if (!body?.event_id || !body?.email || !body?.full_name) {
      return new Response(JSON.stringify({ success: false, message: 'Missing required fields' }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
        status: 400,
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return new Response(JSON.stringify({ success: false, message: 'Server not configured' }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
        status: 500,
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Delete any existing RSVP with the same email and event_id
    const { error: deleteError } = await supabase
      .from('event_rsvps')
      .delete()
      .eq('event_id', body.event_id)
      .eq('email', body.email);

    if (deleteError) {
      console.error('register-rsvp delete error', deleteError);
      // Continue anyway - might be first RSVP
    }

    // Insert the new RSVP
    const { error } = await supabase.from('event_rsvps').insert([
      {
        event_id: body.event_id,
        email: body.email,
        full_name: body.full_name,
        phone: body.phone ?? null,
        additional_info: body.additional_info ?? null,
        user_id: body.user_id ?? null,
        status: 'confirmed',
      },
    ]);

    if (error) {
      console.error('register-rsvp insert error', error);
      return new Response(JSON.stringify({ success: false, message: error.message }), {
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
        status: 400,
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
      status: 200,
    });
  } catch (err) {
    console.error('register-rsvp unexpected error', err);
    return new Response(JSON.stringify({ success: false, message: 'Unexpected error' }), {
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
      status: 500,
    });
  }
});