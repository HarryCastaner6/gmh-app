// deno-lint-ignore-file no-explicit-any
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.53.0';

// CORS headers for web clients
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Admin function to create a mentor user with full profile and verification
// Also supports a restricted "test_mode" for unauthenticated usage
Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { ...corsHeaders } });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
    const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Parse payload first to check for test mode
    const payload = await req.json();
    const {
      email,
      password,
      full_name,
      phone,
      country,
      city,
      bio,
      job_title,
      company,
      years_of_experience,
      expertise_areas,
      linkedin_url,
      why_mentor,
      mentorship_approach,
      achievements,
      certifications,
      availability,
      test_mode,
    } = payload;

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    const allowedTestNames = new Set([
      'Alice Smith', 'David Chen', 'Sarah Johnson',
      'Test J. John Combs', 'Test Dean Grey', 'Test Founder Johnson'
    ]);
    // Allow test emails: timestamped gmail OR @findyourmentor.com domain
    const emailLooksLikeTimestampedGmail = /\.[0-9]{10,}@gmail\.com$/i.test(email || '');
    const emailIsFYMDomain = /@findyourmentor\.com$/i.test(email || '');
    const emailAllowed = emailLooksLikeTimestampedGmail || emailIsFYMDomain;

    // If not test mode, require authenticated admin
    if (!test_mode) {
      const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: req.headers.get('Authorization') || '' } },
      });

      const {
        data: { user },
      } = await authClient.auth.getUser();

      if (!user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const { data: adminCheck } = await authClient
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .maybeSingle();

      if (!adminCheck?.is_admin) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // Proceed with full create using service role
      const { data: createdUser, error: createErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          phone,
          country,
          city,
          account_type: 'mentor',
          is_mentor: true,
        },
      });

      if (createErr || !createdUser.user) {
        return new Response(
          JSON.stringify({ error: createErr?.message || 'Failed to create user' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      const newUserId = createdUser.user.id;

      const { error: profileErr } = await adminClient
        .from('profiles')
        .update({
          is_mentor: true,
          mentor_verification_status: 'approved',
          verified_at: new Date().toISOString(),
          bio,
        })
        .eq('id', newUserId);

      if (profileErr) {
        return new Response(
          JSON.stringify({ error: profileErr.message }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      const { error: verifyErr } = await adminClient
        .from('mentor_verification_requests')
        .insert({
          user_id: newUserId,
          full_name,
          email,
          bio,
          job_title,
          company,
          years_of_experience,
          expertise_areas,
          linkedin_url,
          why_mentor,
          mentorship_approach,
          achievements,
          certifications,
          availability,
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        });

      if (verifyErr) {
        return new Response(
          JSON.stringify({ error: verifyErr.message }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, userId: newUserId }),
        { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Test mode path: allow unauthenticated creation with strict constraints
    if (test_mode) {
      if (!email || !password || !full_name) {
        return new Response(JSON.stringify({ error: 'Missing required fields' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      // Only allow predefined test names and approved email patterns
      if (!allowedTestNames.has(full_name) || !emailAllowed) {
        return new Response(JSON.stringify({ error: 'Test mode restrictions not satisfied' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }

      const { data: createdUser, error: createErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name,
          phone,
          country,
          city,
          account_type: 'mentor',
          is_mentor: true,
        },
      });

      if (createErr || !createdUser.user) {
        return new Response(
          JSON.stringify({ error: createErr?.message || 'Failed to create user' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      const newUserId = createdUser.user.id;

      const { error: profileErr } = await adminClient
        .from('profiles')
        .update({
          is_mentor: true,
          mentor_verification_status: 'approved',
          verified_at: new Date().toISOString(),
          bio,
        })
        .eq('id', newUserId);

      if (profileErr) {
        return new Response(
          JSON.stringify({ error: profileErr.message }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      const { error: verifyErr } = await adminClient
        .from('mentor_verification_requests')
        .insert({
          user_id: newUserId,
          full_name,
          email,
          bio,
          job_title,
          company,
          years_of_experience,
          expertise_areas,
          linkedin_url,
          why_mentor,
          mentorship_approach,
          achievements,
          certifications,
          availability,
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: null,
        });

      if (verifyErr) {
        return new Response(
          JSON.stringify({ error: verifyErr.message }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }

      return new Response(
        JSON.stringify({ success: true, userId: newUserId, test_mode: true }),
        { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Fallback (should not reach here)
    return new Response(JSON.stringify({ error: 'Bad request' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || 'Internal error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
});