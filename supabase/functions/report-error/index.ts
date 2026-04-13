import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import * as nodemailer from "npm:nodemailer@6.9.10";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "harrycastaner@gmail.com";

interface ErrorReport {
  error_message: string;
  error_stack?: string;
  component_stack?: string;
  user_id?: string;
  user_email?: string;
  page_url: string;
  user_agent: string;
  timestamp: string;
  error_type: 'frontend' | 'api' | 'edge_function';
  severity: 'low' | 'medium' | 'high' | 'critical';
  metadata?: Record<string, any>;
}

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[REPORT-ERROR] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Error report received");

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!gmailUser || !gmailAppPassword) {
      throw new Error("Gmail credentials not configured");
    }

    const supabase = createClient(supabaseUrl!, supabaseServiceKey!);
    const errorReport: ErrorReport = await req.json();

    logStep("Error details", { 
      type: errorReport.error_type, 
      severity: errorReport.severity,
      message: errorReport.error_message.substring(0, 100)
    });

    // Get user details if user_id provided
    let userDetails = { email: errorReport.user_email, name: 'Anonymous' };
    if (errorReport.user_id) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('email, full_name')
        .eq('id', errorReport.user_id)
        .single();
      
      if (profile) {
        userDetails = { email: profile.email, name: profile.full_name || 'Unknown' };
      }
    }

    // Store error in database for tracking
    await supabase.from('platform_error_logs').insert({
      error_message: errorReport.error_message,
      error_stack: errorReport.error_stack,
      component_stack: errorReport.component_stack,
      user_id: errorReport.user_id,
      page_url: errorReport.page_url,
      user_agent: errorReport.user_agent,
      error_type: errorReport.error_type,
      severity: errorReport.severity,
      metadata: errorReport.metadata,
      created_at: errorReport.timestamp
    });

    logStep("Error stored in database");

    // Create email transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword.replace(/\s/g, ''),
      },
    });

    // Determine severity color
    const severityColors: Record<string, string> = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#ef4444',
      critical: '#7f1d1d'
    };

    const severityColor = severityColors[errorReport.severity] || '#6b7280';

    // Build email HTML
    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    .header { background: #050C58; padding: 20px; text-align: center; }
    .header img { height: 40px; }
    .header h1 { color: white; margin: 10px 0 0; font-size: 18px; }
    .severity-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; color: white; font-weight: bold; font-size: 12px; text-transform: uppercase; background: ${severityColor}; }
    .content { padding: 20px; }
    .section { margin-bottom: 20px; }
    .section-title { font-weight: bold; color: #050C58; margin-bottom: 8px; font-size: 14px; }
    .code-block { background: #f3f4f6; border-radius: 6px; padding: 12px; font-family: monospace; font-size: 12px; overflow-x: auto; white-space: pre-wrap; word-break: break-all; max-height: 200px; overflow-y: auto; }
    .info-row { display: flex; margin-bottom: 8px; }
    .info-label { font-weight: 600; color: #374151; min-width: 120px; }
    .info-value { color: #6b7280; }
    .footer { background: #f9fafb; padding: 15px 20px; text-align: center; font-size: 12px; color: #6b7280; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚨 Platform Error Alert</h1>
    </div>
    <div class="content">
      <div style="text-align: center; margin-bottom: 20px;">
        <span class="severity-badge">${errorReport.severity} Severity</span>
      </div>
      
      <div class="section">
        <div class="section-title">Error Message</div>
        <div class="code-block">${errorReport.error_message}</div>
      </div>
      
      <div class="section">
        <div class="section-title">User Information</div>
        <div class="info-row">
          <span class="info-label">Name:</span>
          <span class="info-value">${userDetails.name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${userDetails.email || 'Not logged in'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">User ID:</span>
          <span class="info-value">${errorReport.user_id || 'Anonymous'}</span>
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">Error Context</div>
        <div class="info-row">
          <span class="info-label">Type:</span>
          <span class="info-value">${errorReport.error_type}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Page URL:</span>
          <span class="info-value">${errorReport.page_url}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Timestamp:</span>
          <span class="info-value">${new Date(errorReport.timestamp).toLocaleString()}</span>
        </div>
        <div class="info-row">
          <span class="info-label">User Agent:</span>
          <span class="info-value" style="font-size: 11px;">${errorReport.user_agent}</span>
        </div>
      </div>
      
      ${errorReport.error_stack ? `
      <div class="section">
        <div class="section-title">Stack Trace</div>
        <div class="code-block">${errorReport.error_stack}</div>
      </div>
      ` : ''}
      
      ${errorReport.component_stack ? `
      <div class="section">
        <div class="section-title">Component Stack</div>
        <div class="code-block">${errorReport.component_stack}</div>
      </div>
      ` : ''}
      
      ${errorReport.metadata ? `
      <div class="section">
        <div class="section-title">Additional Metadata</div>
        <div class="code-block">${JSON.stringify(errorReport.metadata, null, 2)}</div>
      </div>
      ` : ''}
    </div>
    <div class="footer">
      Find Your Mentor Platform - Automated Error Monitoring<br>
      <a href="https://findyourmentor.lovable.app/admin" style="color: #EAAA21;">View Admin Dashboard</a>
    </div>
  </div>
</body>
</html>
    `;

    // Send email
    await transporter.sendMail({
      from: `"FYM Error Monitor" <${gmailUser}>`,
      to: ADMIN_EMAIL,
      subject: `[${errorReport.severity.toUpperCase()}] Platform Error: ${errorReport.error_message.substring(0, 50)}...`,
      html: emailHtml,
    });

    logStep("Error report email sent to admin");

    return new Response(JSON.stringify({ 
      success: true, 
      message: "Error reported and admin notified" 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in report-error function", { message: errorMessage });
    
    return new Response(JSON.stringify({ error: errorMessage }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
