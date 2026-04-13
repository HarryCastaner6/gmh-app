import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import * as nodemailer from "npm:nodemailer@6.9.10";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "harrycastaner@gmail.com";

interface HealthCheckResult {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  latency_ms?: number;
  details?: string;
  checked_at: string;
}

interface AuditMetrics {
  total_users: number;
  new_users_today: number;
  active_circles: number;
  total_mentors: number;
  pending_applications: number;
  errors_today: number;
  errors_last_7_days: number;
  active_subscriptions: number;
  revenue_today_cents: number;
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[PLATFORM-HEALTH-CHECK] ${step}${detailsStr}`);
};

async function checkDatabase(supabase: any): Promise<HealthCheckResult> {
  const start = Date.now();
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);
    
    const latency = Date.now() - start;
    
    if (error) {
      return {
        name: 'Database',
        status: 'down',
        latency_ms: latency,
        details: error.message,
        checked_at: new Date().toISOString()
      };
    }
    
    return {
      name: 'Database',
      status: latency > 1000 ? 'degraded' : 'healthy',
      latency_ms: latency,
      details: latency > 1000 ? 'High latency detected' : 'Connected successfully',
      checked_at: new Date().toISOString()
    };
  } catch (e) {
    return {
      name: 'Database',
      status: 'down',
      latency_ms: Date.now() - start,
      details: e instanceof Error ? e.message : 'Unknown error',
      checked_at: new Date().toISOString()
    };
  }
}

async function checkAuth(supabase: any): Promise<HealthCheckResult> {
  const start = Date.now();
  try {
    // Test auth by checking if we can query auth-related data
    const { data, error } = await supabase
      .from('profiles')
      .select('id, account_status')
      .eq('account_status', 'active')
      .limit(1);
    
    const latency = Date.now() - start;
    
    return {
      name: 'Authentication',
      status: error ? 'degraded' : 'healthy',
      latency_ms: latency,
      details: error ? error.message : 'Auth system operational',
      checked_at: new Date().toISOString()
    };
  } catch (e) {
    return {
      name: 'Authentication',
      status: 'down',
      latency_ms: Date.now() - start,
      details: e instanceof Error ? e.message : 'Unknown error',
      checked_at: new Date().toISOString()
    };
  }
}

async function checkStorage(supabase: any): Promise<HealthCheckResult> {
  const start = Date.now();
  try {
    const { data, error } = await supabase.storage.listBuckets();
    const latency = Date.now() - start;
    
    if (error) {
      return {
        name: 'Storage',
        status: 'down',
        latency_ms: latency,
        details: error.message,
        checked_at: new Date().toISOString()
      };
    }
    
    return {
      name: 'Storage',
      status: 'healthy',
      latency_ms: latency,
      details: `${data?.length || 0} buckets available`,
      checked_at: new Date().toISOString()
    };
  } catch (e) {
    return {
      name: 'Storage',
      status: 'down',
      latency_ms: Date.now() - start,
      details: e instanceof Error ? e.message : 'Unknown error',
      checked_at: new Date().toISOString()
    };
  }
}

async function getAuditMetrics(supabase: any): Promise<AuditMetrics> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();
  
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoISO = sevenDaysAgo.toISOString();

  // Get total users
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true });

  // Get new users today
  const { count: newUsersToday } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', todayISO);

  // Get active circles
  const { count: activeCircles } = await supabase
    .from('circles')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  // Get total mentors
  const { count: totalMentors } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('is_mentor', true);

  // Get pending applications
  const { count: pendingApplications } = await supabase
    .from('mentor_verification_requests')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending');

  // Get errors today
  const { count: errorsToday } = await supabase
    .from('platform_error_logs')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', todayISO);

  // Get errors last 7 days
  const { count: errorsLast7Days } = await supabase
    .from('platform_error_logs')
    .select('*', { count: 'exact', head: true })
    .gte('created_at', sevenDaysAgoISO);

  // Get active subscriptions
  const { count: activeSubscriptions } = await supabase
    .from('circle_subscriptions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'active');

  // Get revenue today (from transactions)
  const { data: revenueData } = await supabase
    .from('circle_transactions')
    .select('amount_cents')
    .gte('created_at', todayISO);

  const revenueTodayCents = revenueData?.reduce((sum: number, t: any) => sum + (t.amount_cents || 0), 0) || 0;

  return {
    total_users: totalUsers || 0,
    new_users_today: newUsersToday || 0,
    active_circles: activeCircles || 0,
    total_mentors: totalMentors || 0,
    pending_applications: pendingApplications || 0,
    errors_today: errorsToday || 0,
    errors_last_7_days: errorsLast7Days || 0,
    active_subscriptions: activeSubscriptions || 0,
    revenue_today_cents: revenueTodayCents
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Health check started");

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!gmailUser || !gmailAppPassword) {
      throw new Error("Gmail credentials not configured");
    }

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

    // Parse request to check if this is a scheduled daily report
    let sendDailyReport = false;
    try {
      const body = await req.json();
      sendDailyReport = body.daily_report === true;
    } catch {
      // No body, just a health check
    }

    // Run all health checks
    const healthChecks: HealthCheckResult[] = await Promise.all([
      checkDatabase(supabase),
      checkAuth(supabase),
      checkStorage(supabase)
    ]);

    logStep("Health checks completed", { 
      checks: healthChecks.map(c => ({ name: c.name, status: c.status }))
    });

    // Store heartbeat
    await supabase.from('platform_heartbeats').insert({
      checked_at: new Date().toISOString(),
      health_checks: healthChecks,
      overall_status: healthChecks.every(c => c.status === 'healthy') 
        ? 'healthy' 
        : healthChecks.some(c => c.status === 'down') 
          ? 'down' 
          : 'degraded'
    });

    // Get audit metrics
    const metrics = await getAuditMetrics(supabase);
    logStep("Audit metrics collected", metrics);

    // Check for any critical issues that need immediate alert
    const criticalIssues = healthChecks.filter(c => c.status === 'down');
    
    if (criticalIssues.length > 0 || sendDailyReport) {
      const transporter = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: gmailUser,
          pass: gmailAppPassword.replace(/\s/g, ''),
        },
      });

      const overallStatus = healthChecks.every(c => c.status === 'healthy') 
        ? '✅ All Systems Operational' 
        : healthChecks.some(c => c.status === 'down') 
          ? '🔴 Critical Issues Detected' 
          : '⚠️ Some Systems Degraded';

      const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 700px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: #050C58; padding: 20px; text-align: center; }
    .header h1 { color: white; margin: 0; font-size: 20px; }
    .header .subtitle { color: #EAAA21; font-size: 14px; margin-top: 5px; }
    .content { padding: 20px; }
    .status-banner { padding: 15px; border-radius: 8px; text-align: center; font-weight: bold; margin-bottom: 20px; }
    .status-healthy { background: #d1fae5; color: #065f46; }
    .status-degraded { background: #fef3c7; color: #92400e; }
    .status-down { background: #fee2e2; color: #991b1b; }
    .section { margin-bottom: 25px; }
    .section-title { font-weight: bold; color: #050C58; margin-bottom: 12px; font-size: 16px; border-bottom: 2px solid #EAAA21; padding-bottom: 5px; }
    .check-item { display: flex; justify-content: space-between; align-items: center; padding: 10px; border-radius: 6px; margin-bottom: 8px; background: #f9fafb; }
    .check-name { font-weight: 500; }
    .check-status { padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: bold; }
    .status-tag-healthy { background: #d1fae5; color: #065f46; }
    .status-tag-degraded { background: #fef3c7; color: #92400e; }
    .status-tag-down { background: #fee2e2; color: #991b1b; }
    .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
    .metric-card { background: #f9fafb; padding: 15px; border-radius: 8px; text-align: center; }
    .metric-value { font-size: 28px; font-weight: bold; color: #050C58; }
    .metric-label { font-size: 12px; color: #6b7280; margin-top: 4px; }
    .footer { background: #f9fafb; padding: 15px 20px; text-align: center; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${sendDailyReport ? '📊 Daily Platform Audit Report' : '🔔 Platform Health Alert'}</h1>
      <div class="subtitle">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
    </div>
    <div class="content">
      <div class="status-banner ${healthChecks.every(c => c.status === 'healthy') ? 'status-healthy' : healthChecks.some(c => c.status === 'down') ? 'status-down' : 'status-degraded'}">
        ${overallStatus}
      </div>
      
      <div class="section">
        <div class="section-title">System Health Checks</div>
        ${healthChecks.map(check => `
          <div class="check-item">
            <div>
              <span class="check-name">${check.name}</span>
              <span style="color: #6b7280; font-size: 12px; margin-left: 10px;">${check.latency_ms}ms</span>
            </div>
            <span class="check-status status-tag-${check.status}">${check.status.toUpperCase()}</span>
          </div>
        `).join('')}
      </div>
      
      <div class="section">
        <div class="section-title">Platform Metrics</div>
        <div class="metrics-grid">
          <div class="metric-card">
            <div class="metric-value">${metrics.total_users.toLocaleString()}</div>
            <div class="metric-label">Total Users</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${metrics.new_users_today}</div>
            <div class="metric-label">New Users Today</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${metrics.active_circles}</div>
            <div class="metric-label">Active Circles</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${metrics.total_mentors}</div>
            <div class="metric-label">Total Mentors</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${metrics.pending_applications}</div>
            <div class="metric-label">Pending Applications</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">${metrics.active_subscriptions}</div>
            <div class="metric-label">Active Subscriptions</div>
          </div>
          <div class="metric-card">
            <div class="metric-value" style="color: ${metrics.errors_today > 5 ? '#dc2626' : '#050C58'};">${metrics.errors_today}</div>
            <div class="metric-label">Errors Today</div>
          </div>
          <div class="metric-card">
            <div class="metric-value">$${(metrics.revenue_today_cents / 100).toFixed(2)}</div>
            <div class="metric-label">Revenue Today</div>
          </div>
        </div>
      </div>
      
      ${metrics.errors_last_7_days > 0 ? `
      <div class="section">
        <div class="section-title">Error Summary (Last 7 Days)</div>
        <div style="background: #fef2f2; padding: 15px; border-radius: 8px; border-left: 4px solid #ef4444;">
          <strong>${metrics.errors_last_7_days} errors</strong> recorded in the past 7 days.
          <br><small style="color: #6b7280;">Review the error logs in the admin dashboard for details.</small>
        </div>
      </div>
      ` : ''}
    </div>
    <div class="footer">
      Find Your Mentor Platform - Automated Health Monitoring<br>
      <a href="https://findyourmentor.lovable.app/admin" style="color: #EAAA21;">View Admin Dashboard</a>
    </div>
  </div>
</body>
</html>
      `;

      await transporter.sendMail({
        from: `"FYM Platform Monitor" <${gmailUser}>`,
        to: ADMIN_EMAIL,
        subject: sendDailyReport 
          ? `📊 Daily Audit Report - ${new Date().toLocaleDateString()}` 
          : `🚨 Platform Alert: ${criticalIssues.map(i => i.name).join(', ')} DOWN`,
        html: emailHtml,
      });

      logStep("Health report email sent");
    }

    return new Response(JSON.stringify({ 
      success: true,
      overall_status: healthChecks.every(c => c.status === 'healthy') ? 'healthy' : 'issues_detected',
      health_checks: healthChecks,
      metrics: metrics,
      checked_at: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in health check", { message: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
