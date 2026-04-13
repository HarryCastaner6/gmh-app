import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[DELETE-TEST-ACCOUNT] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email } = await req.json();
    
    if (!email) {
      throw new Error("Email is required");
    }

    logStep("Deleting account", { email });

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    // For test account deletion - allow specific test emails without auth
    // This is for development/testing purposes only
    const allowedTestEmails = [
      'harryc.mindscapesmedia@gmail.com',
      'sophia@findyourmentor.com',
      'sophia@thynx.io',
      'lori.falk@me.com',
      'abelprieto@me.com',
      // Comet browser test accounts - pattern match
    ];
    
    // Also allow any email matching test patterns
    const testPatterns = [
      /^testfinder_\d+@test\.com$/i,
      /^testmentor_\d+@test\.com$/i,
      /^test.*@test\.com$/i,
    ];
    
    const isWhitelisted = allowedTestEmails.some(e => e.toLowerCase() === email.toLowerCase());
    const matchesTestPattern = testPatterns.some(pattern => pattern.test(email));
    const isTestEmail = isWhitelisted || matchesTestPattern;
    
    if (!isTestEmail) {
      // For non-test emails, require authentication
      const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
      const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        global: { headers: { Authorization: req.headers.get('Authorization') || '' } },
      });

      const { data: { user } } = await authClient.auth.getUser();

      if (!user) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Unauthorized',
          message: 'You must be logged in to reset your account.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 401,
        });
      }

      const isSelf = (user.email || '').toLowerCase() === email.toLowerCase();
      let isAdmin = false;
      if (!isSelf) {
        const { data: adminCheck } = await authClient
          .from('profiles')
          .select('is_admin')
          .eq('id', user.id)
          .maybeSingle();
        isAdmin = !!adminCheck?.is_admin;
      }

      if (!isSelf && !isAdmin) {
        return new Response(JSON.stringify({
          success: false,
          error: 'Forbidden',
          message: 'You can only reset your own account.'
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 403,
        });
      }
    }
    
    logStep("Proceeding with deletion", { isTestEmail });

    const supabaseClient = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

    // Find user id (prefer profiles; fallback to auth.users lookup)
    const { data: profile } = await supabaseClient
      .from('profiles')
      .select('id')
      .eq('email', email)
      .maybeSingle();

    let userId: string | null = profile?.id ?? null;

    if (!userId) {
      logStep("No profile row found; checking auth users", { email });
      const { data: usersData, error: usersErr } = await supabaseClient.auth.admin.listUsers({
        page: 1,
        perPage: 1000,
      });
      if (usersErr) {
        logStep("ERROR listing auth users", { message: usersErr.message });
        throw usersErr;
      }

      const found = (usersData?.users || []).find(
        (u) => (u.email || '').toLowerCase() === email.toLowerCase()
      );
      userId = found?.id ?? null;
    }

    if (!userId) {
      return new Response(
        JSON.stringify({ success: true, message: "No account found with this email" }),
        {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 200,
        }
      );
    }

    logStep("Found user", { userId, hasProfile: !!profile?.id });

    // 2) HARD DELETE: remove all related rows so signup can start fresh
    // NOTE: Many tables use NO ACTION FKs, so we explicitly delete.
    await supabaseClient.from('ip_tracking').delete().eq('user_id', userId);
    await supabaseClient.from('notification_preferences').delete().eq('user_id', userId);
    await supabaseClient.from('analytics_events').delete().eq('user_id', userId);
    await supabaseClient.from('alpha_feedback_submissions').delete().eq('user_id', userId);
    await supabaseClient.from('circle_ai_usage').delete().eq('user_id', userId);
    await supabaseClient.from('circle_meeting_attendees').delete().eq('user_id', userId);
    await supabaseClient.from('documents').delete().eq('user_id', userId);
    await supabaseClient.from('event_rsvps').delete().eq('user_id', userId);
    await supabaseClient.from('feature_subscriptions').delete().eq('user_id', userId);
    await supabaseClient.from('founders').delete().eq('user_id', userId);
    await supabaseClient.from('guide_applications').delete().eq('user_id', userId);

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
    await supabaseClient.from('mentor_referrals').delete().eq('invited_user_id', userId);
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

    await supabaseClient.from('mentor_verification_requests').delete().eq('user_id', userId);
    await supabaseClient.from('user_interests').delete().eq('user_id', userId);
    await supabaseClient.from('circle_members').delete().eq('user_id', userId);
    await supabaseClient.from('user_roles').delete().eq('user_id', userId);
    await supabaseClient.from('memberships').delete().eq('user_id', userId);
    await supabaseClient.from('affiliate_referrals').delete().eq('referred_user_id', userId);
    await supabaseClient.from('affiliate_commissions').delete().eq('affiliate_user_id', userId);

    // Delete profile row
    await supabaseClient.from('profiles').delete().eq('id', userId);

    // Delete auth user (this is what fixes "User already registered")
    await supabaseClient.auth.admin.deleteUser(userId);

    logStep("Account hard-deleted successfully", { userId });

    return new Response(JSON.stringify({ 
      success: true,
      message: `Account for ${email} deleted successfully - you can sign up again`,
      user_id: userId
    }), {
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
