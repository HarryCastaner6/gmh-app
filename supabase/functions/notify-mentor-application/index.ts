import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { createTransport } from "npm:nodemailer@6.9.10";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[NOTIFY-MENTOR-APPLICATION] ${step}${detailsStr}`);
};

// Admin emails to notify
const ADMIN_EMAILS = [
  "harry@findyourmentor.com",
  "sophia@findyourmentor.com"
];

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { applicationId, applicantName, applicantEmail, score, reasoning, redFlags, adminSummary } = await req.json();
    
    if (!applicationId || !applicantName) {
      throw new Error("Missing required fields: applicationId, applicantName");
    }

    logStep("Processing notification", { applicationId, applicantName, score });

    // Email configuration
    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailPassword = Deno.env.get("GMAIL_APP_PASSWORD");

    if (!gmailUser || !gmailPassword) {
      throw new Error("Email configuration missing");
    }

    const transporter = createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPassword,
      },
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const adminPanelUrl = `${supabaseUrl.replace('.supabase.co', '')}/admin?tab=mentors`;
    const publicSiteUrl = Deno.env.get("PUBLIC_SITE_URL") || "https://findyourmentor.lovable.app";

    const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F7F7F2;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <!-- Header -->
    <div style="text-align: center; margin-bottom: 32px;">
      <img src="${publicSiteUrl}/logo-white-bg.png" alt="Find Your Mentor" style="height: 48px; width: auto;" />
    </div>
    
    <!-- Card -->
    <div style="background: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 4px 24px rgba(0,0,0,0.08);">
      <h1 style="color: #050C58; font-size: 24px; font-weight: 600; margin: 0 0 16px 0;">
        🎓 New Mentor Application
      </h1>
      
      <p style="color: #4C4F6D; font-size: 16px; line-height: 1.6; margin: 0 0 24px 0;">
        A new mentor application has been submitted and requires your review.
      </p>
      
      <div style="background: #F8F8FC; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #4C4F6D; font-size: 14px;">Applicant Name:</td>
            <td style="padding: 8px 0; color: #050C58; font-weight: 600; text-align: right;">${applicantName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #4C4F6D; font-size: 14px;">Email:</td>
            <td style="padding: 8px 0; color: #050C58; font-weight: 600; text-align: right;">${applicantEmail || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #4C4F6D; font-size: 14px;">Application Score:</td>
            <td style="padding: 8px 0; color: ${score >= 75 ? '#22C55E' : '#EAAA21'}; font-weight: 600; text-align: right;">${score || 'N/A'}/100</td>
          </tr>
        </table>
      </div>
      
      ${reasoning || adminSummary ? `
      <div style="background: #FFF8E1; border-radius: 12px; padding: 20px; margin-bottom: 24px; border-left: 4px solid #EAAA21;">
        <h3 style="color: #050C58; font-size: 14px; margin: 0 0 8px 0;">AI Review Summary</h3>
        <p style="color: #4C4F6D; font-size: 14px; line-height: 1.6; margin: 0;">${adminSummary || reasoning}</p>
      </div>
      ` : ''}
      
      ${redFlags && redFlags.length > 0 ? `
      <div style="background: #FEF2F2; border-radius: 12px; padding: 20px; margin-bottom: 24px; border-left: 4px solid #DC2626;">
        <h3 style="color: #DC2626; font-size: 14px; margin: 0 0 8px 0;">⚠️ Concerns Detected</h3>
        <ul style="color: #4C4F6D; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
          ${redFlags.map((flag: string) => `<li>${flag}</li>`).join('')}
        </ul>
      </div>
      ` : ''}
      
      <div style="text-align: center;">
        <a href="${publicSiteUrl}/admin/panel?tab=verification&applicationId=${applicationId}" style="display: inline-block; background: linear-gradient(135deg, #EAAA21, #D4941E); color: #050C58; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
          Review Application
        </a>
      </div>
    </div>
    
    <!-- Footer -->
    <div style="text-align: center; margin-top: 32px; color: #4C4F6D; font-size: 12px;">
      <p>This is an automated notification from Find Your Mentor.</p>
      <p style="margin-top: 8px;">
        <a href="${publicSiteUrl}" style="color: #EAAA21; text-decoration: none;">findyourmentor.com</a>
      </p>
    </div>
  </div>
</body>
</html>
    `;

    // Send to all admin emails
    for (const adminEmail of ADMIN_EMAILS) {
      try {
        await transporter.sendMail({
          from: `"Find Your Mentor" <${gmailUser}>`,
          to: adminEmail,
          subject: `🎓 New Mentor Application: ${applicantName}`,
          html: emailHtml,
        });
        logStep("Email sent", { to: adminEmail });
      } catch (emailError) {
        logStep("Failed to send to admin", { email: adminEmail, error: String(emailError) });
      }
    }

    logStep("Notification complete");

    return new Response(JSON.stringify({ success: true }), {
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
