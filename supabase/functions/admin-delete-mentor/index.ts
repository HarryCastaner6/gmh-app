// deno-lint-ignore-file no-explicit-any
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.53.0';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Admin function to delete a mentor by email (and related data)
// Supports restricted "test_mode" for unauthenticated cleanup of test data
Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { ...corsHeaders } });
  }

  try {
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
    const SUPABASE_ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
    const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const adminClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // 1) Parse input
    const { email, test_mode } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    const allowedEmail = /^(alice\.smith|david\.chen|sarah\.johnson)\.[0-9]{10,}@gmail\.com$/i.test(email);

    if (!test_mode) {
      // Verify caller is an authenticated admin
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
    } else {
      // In test mode, only allow deletion of known test emails
      if (!allowedEmail) {
        return new Response(JSON.stringify({ error: 'Test mode restrictions not satisfied' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json', ...corsHeaders },
        });
      }
    }

    // Find profile by email
    const { data: profile, error: findErr } = await adminClient
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    if (findErr || !profile?.id) {
      return new Response(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      });
    }

    const userId = profile.id;

    // Delete child rows first (tables with FKs to auth.users / profiles)
    // NOTE: Some tables use ON DELETE NO ACTION, so we must explicitly delete.
    await adminClient.from('ip_tracking').delete().eq('user_id', userId);
    await adminClient.from('notification_preferences').delete().eq('user_id', userId);
    await adminClient.from('analytics_events').delete().eq('user_id', userId);
    await adminClient.from('alpha_feedback_submissions').delete().eq('user_id', userId);
    await adminClient.from('circle_ai_usage').delete().eq('user_id', userId);
    await adminClient.from('circle_meeting_attendees').delete().eq('user_id', userId);
    await adminClient.from('documents').delete().eq('user_id', userId);
    await adminClient.from('event_rsvps').delete().eq('user_id', userId);
    await adminClient.from('feature_subscriptions').delete().eq('user_id', userId);
    await adminClient.from('founders').delete().eq('user_id', userId);
    await adminClient.from('guide_applications').delete().eq('user_id', userId);

    // Tables where the user might appear in multiple columns
    await adminClient
      .from('circle_questions')
      .delete()
      .or(`user_id.eq.${userId},assigned_to_user_id.eq.${userId},answered_by.eq.${userId}`);
    await adminClient
      .from('match_feedback')
      .delete()
      .or(`user_id.eq.${userId},mentor_id.eq.${userId}`);
    await adminClient
      .from('mentor_match_scores')
      .delete()
      .or(`user_id.eq.${userId},mentor_id.eq.${userId}`);
    await adminClient.from('mentor_referrals').delete().eq('invited_user_id', userId);
    await adminClient
      .from('pending_images')
      .delete()
      .or(`user_id.eq.${userId},reviewed_by.eq.${userId}`);
    await adminClient
      .from('pending_links')
      .delete()
      .or(`user_id.eq.${userId},reviewed_by.eq.${userId}`);
    await adminClient.from('support_tickets').delete().eq('user_id', userId);
    await adminClient
      .from('user_actions')
      .delete()
      .or(`admin_user_id.eq.${userId},target_user_id.eq.${userId}`);
    await adminClient.from('user_availability_preferences').delete().eq('user_id', userId);

    // App-specific tables
    await adminClient.from('mentor_verification_requests').delete().eq('user_id', userId);
    await adminClient.from('user_interests').delete().eq('user_id', userId);
    await adminClient.from('circle_members').delete().eq('user_id', userId);
    await adminClient.from('user_roles').delete().eq('user_id', userId);
    await adminClient.from('memberships').delete().eq('user_id', userId);
    await adminClient.from('affiliate_referrals').delete().eq('referred_user_id', userId);
    await adminClient.from('affiliate_commissions').delete().eq('affiliate_user_id', userId);

    // Delete profile row
    await adminClient.from('profiles').delete().eq('id', userId);

    // Delete auth user
    await adminClient.auth.admin.deleteUser(userId);

    return new Response(JSON.stringify({ success: true, test_mode: !!test_mode }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || 'Internal error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }
});