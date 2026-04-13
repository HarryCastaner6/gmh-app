import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[ADMIN-DELETE-USER] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { userId } = await req.json();
    
    if (!userId) {
      throw new Error("userId is required");
    }

    logStep("Request to delete user", { userId });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const ADMIN_TASKS_TOKEN = Deno.env.get("ADMIN_TASKS_TOKEN") ?? "";

    if (!SUPABASE_URL || !SERVICE_ROLE_KEY || !SUPABASE_ANON_KEY) {
      throw new Error("Missing required environment variables (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_ANON_KEY)");
    }

    const tasksToken = req.headers.get("x-admin-tasks-token") || "";
    const isTasksAuthorized = !!ADMIN_TASKS_TOKEN && tasksToken === ADMIN_TASKS_TOKEN;

    // Verify caller is an admin (or allow automation via ADMIN_TASKS_TOKEN)
    let actingAdminId: string | null = null;
    if (!isTasksAuthorized) {
      const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: req.headers.get('Authorization') || '' } },
      });

      const { data: { user } } = await authClient.auth.getUser();

      if (!user) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Unauthorized',
          message: 'You must be logged in.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        });
      }

      // Check if caller is admin
      const { data: adminCheck } = await authClient
        .from('profiles')
        .select('is_admin')
        .eq('id', user.id)
        .maybeSingle();

      if (!adminCheck?.is_admin) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Forbidden',
          message: 'Only admins can delete users.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }

      // Prevent admin from deleting themselves
      if (user.id === userId) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Forbidden',
          message: 'You cannot delete your own account from the admin panel.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }

      actingAdminId = user.id;
    }

    logStep("Authorized, proceeding with deletion", { actingAdminId, targetUserId: userId, isTasksAuthorized });

    const supabaseClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Get user email for logging
    const { data: targetProfile } = await supabaseClient
      .from('profiles')
      .select('email, full_name')
      .eq('id', userId)
      .maybeSingle();

    logStep("Target user info", { email: targetProfile?.email, name: targetProfile?.full_name });

    // HARD DELETE: remove all related rows
    // Tables with user_id foreign keys
    await supabaseClient.from('ip_tracking').delete().eq('user_id', userId);
    await supabaseClient.from('notification_preferences').delete().eq('user_id', userId);
    await supabaseClient.from('user_notifications').delete().eq('user_id', userId);
    await supabaseClient.from('analytics_events').delete().eq('user_id', userId);
    await supabaseClient.from('alpha_feedback_submissions').delete().eq('user_id', userId);
    await supabaseClient.from('circle_ai_usage').delete().eq('user_id', userId);
    await supabaseClient.from('circle_meeting_attendees').delete().eq('user_id', userId);
    await supabaseClient.from('circle_messages').delete().eq('user_id', userId);
    await supabaseClient.from('circle_images').delete().eq('user_id', userId);
    await supabaseClient.from('circle_applications').delete().eq('user_id', userId);
    await supabaseClient.from('circle_subscriptions').delete().eq('user_id', userId);
    await supabaseClient.from('circle_payments').delete().eq('user_id', userId);
    await supabaseClient.from('documents').delete().eq('user_id', userId);
    await supabaseClient.from('event_rsvps').delete().eq('user_id', userId);
    await supabaseClient.from('feature_subscriptions').delete().eq('user_id', userId);
    await supabaseClient.from('founders').delete().eq('user_id', userId);
    await supabaseClient.from('guide_applications').delete().eq('user_id', userId);
    await supabaseClient.from('forum_posts').delete().eq('author_id', userId);
    await supabaseClient.from('forum_comments').delete().eq('author_id', userId);
    await supabaseClient.from('user_course_progress').delete().eq('user_id', userId);
    await supabaseClient.from('resource_library').delete().eq('created_by', userId);
    await supabaseClient.from('lumina_conversations').delete().eq('user_id', userId);
    await supabaseClient.from('lumina_mentor_recommendations').delete().eq('user_id', userId);
    await supabaseClient.from('mentor_swipes').delete().eq('user_id', userId);

    // Tables with multiple user references
    await supabaseClient
      .from('circle_questions')
      .delete()
      .or(`user_id.eq.${userId},assigned_to_user_id.eq.${userId},answered_by.eq.${userId}`);
    await supabaseClient
      .from('match_feedback')
      .delete()
      .or(`user_id.eq.${userId},mentor_id.eq.${userId}`);
    await supabaseClient
      .from('mentor_match_scores')
      .delete()
      .or(`user_id.eq.${userId},mentor_id.eq.${userId}`);
    await supabaseClient
      .from('mentor_matches')
      .delete()
      .or(`finder_id.eq.${userId},mentor_id.eq.${userId}`);
    await supabaseClient
      .from('mentor_referrals')
      .delete()
      .or(`referrer_id.eq.${userId},invited_user_id.eq.${userId}`);
    await supabaseClient
      .from('pending_images')
      .delete()
      .or(`user_id.eq.${userId},reviewed_by.eq.${userId}`);
    await supabaseClient
      .from('pending_links')
      .delete()
      .or(`user_id.eq.${userId},reviewed_by.eq.${userId}`);
    await supabaseClient.from('support_tickets').delete().eq('user_id', userId);
    await supabaseClient
      .from('user_actions')
      .delete()
      .or(`admin_user_id.eq.${userId},target_user_id.eq.${userId}`);
    await supabaseClient.from('user_availability_preferences').delete().eq('user_id', userId);
    await supabaseClient
      .from('circle_conversation_highlights')
      .delete()
      .eq('highlighted_by', userId);
    await supabaseClient
      .from('circle_transactions')
      .delete()
      .or(`finder_id.eq.${userId},mentor_id.eq.${userId}`);

    // Circles owned by this user (guide_id)
    await supabaseClient.from('circles').delete().eq('guide_id', userId);

    // Core user tables
    await supabaseClient.from('mentor_verification_requests').delete().eq('user_id', userId);
    await supabaseClient.from('user_interests').delete().eq('user_id', userId);
    await supabaseClient.from('circle_members').delete().eq('user_id', userId);
    await supabaseClient.from('council_members').delete().eq('user_id', userId);
    await supabaseClient.from('user_roles').delete().eq('user_id', userId);
    await supabaseClient.from('memberships').delete().eq('user_id', userId);
    await supabaseClient.from('affiliate_referrals').delete().eq('referred_user_id', userId);
    await supabaseClient.from('affiliate_commissions').delete().eq('affiliate_user_id', userId);
    await supabaseClient.from('affiliate_payout_requests').delete().eq('affiliate_user_id', userId);
    await supabaseClient.from('commission_profiles').delete().eq('mentor_id', userId);
    await supabaseClient.from('digital_products').delete().eq('mentor_id', userId);
    await supabaseClient.from('admin_audit_log').delete().or(`admin_id.eq.${userId},target_user_id.eq.${userId}`);

    // Delete profile row
    const { error: profileDeleteError } = await supabaseClient.from('profiles').delete().eq('id', userId);
    if (profileDeleteError) {
      throw new Error(`Failed to delete profile row: ${profileDeleteError.message}`);
    }

    // Delete auth user (THIS is what prevents "User already registered")
    const { error: authDeleteError } = await supabaseClient.auth.admin.deleteUser(userId);
    if (authDeleteError) {
      throw new Error(`Failed to delete auth user: ${authDeleteError.message}`);
    }

    // Verify deletion (auth + profile)
    const { data: authCheck, error: authCheckError } = await supabaseClient.auth.admin.getUserById(userId);
    if (authCheckError) {
      // If getUserById errors after deletion, that's expected; treat as success.
      logStep("Auth verification returned error (treated as deleted)", { message: authCheckError.message });
    } else if (authCheck?.user) {
      throw new Error("Auth user still exists after delete; cannot guarantee re-registration");
    }

    const { data: profileCheck, error: profileCheckError } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();
    if (profileCheckError) {
      throw new Error(`Profile verification failed: ${profileCheckError.message}`);
    }
    if (profileCheck?.id) {
      throw new Error("Profile row still exists after delete");
    }

    logStep("User hard-deleted successfully (verified)", { userId, email: targetProfile?.email });

    return new Response(JSON.stringify({ 
      success: true,
      message: `User ${targetProfile?.full_name || targetProfile?.email || userId} deleted successfully`,
      deletedUserId: userId
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message: errorMessage });
    return new Response(JSON.stringify({ success: false, error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
