import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import nodemailer from "npm:nodemailer@6.9.9";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const gmailUser = Deno.env.get("GMAIL_USER");
const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface MentorStatusEmailRequest {
  type: 'admin_manual_review' | 'applicant_approved' | 'applicant_rejected';
  applicationId: string;
  applicantName?: string;
  applicantEmail?: string;
  aiScores?: {
    ethics: number;
    authenticity: number;
    professionalism: number;
    overallScore: number;
  };
  redFlags?: string[];
  reasoning?: string;
  rejectionReason?: string;
}

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: gmailUser,
    pass: gmailAppPassword?.replace(/\s/g, ''),
  },
});

async function sendEmail(to: string | string[], subject: string, html: string) {
  const toAddresses = Array.isArray(to) ? to.join(", ") : to;
  
  const info = await transporter.sendMail({
    from: `"Find Your Mentor" <${gmailUser}>`,
    to: toAddresses,
    subject,
    html,
  });

  console.log("Email sent:", info.messageId);
  return { success: true, messageId: info.messageId };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { 
      type, 
      applicationId, 
      applicantName, 
      applicantEmail, 
      aiScores, 
      redFlags, 
      reasoning,
      rejectionReason 
    }: MentorStatusEmailRequest = await req.json();

    console.log("Processing mentor status email:", { type, applicationId, applicantName });

    let emailResponse: any;

    switch (type) {
      case 'admin_manual_review': {
        const { data: admins } = await supabase
          .from('profiles')
          .select('email')
          .eq('is_admin', true);

        const adminEmails = admins?.map(a => a.email).filter(Boolean) || [];
        
        if (adminEmails.length === 0) {
          console.log("No admin emails found, skipping notification");
          return new Response(JSON.stringify({ message: "No admins to notify" }), {
            status: 200,
            headers: { "Content-Type": "application/json", ...corsHeaders },
          });
        }

        const scoresHtml = aiScores ? `
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 10px 0;">
            <p style="margin: 5px 0;"><strong>Ethics:</strong> ${aiScores.ethics}/100</p>
            <p style="margin: 5px 0;"><strong>Authenticity:</strong> ${aiScores.authenticity}/100</p>
            <p style="margin: 5px 0;"><strong>Professionalism:</strong> ${aiScores.professionalism}/100</p>
            <p style="margin: 5px 0; font-size: 18px;"><strong>Overall:</strong> ${aiScores.overallScore}/100</p>
          </div>
        ` : '<p>No AI scores available</p>';

        const redFlagsHtml = redFlags && redFlags.length > 0 
          ? `<ul style="color: #dc2626;">${redFlags.map(f => `<li>${f}</li>`).join('')}</ul>`
          : '<p style="color: #16a34a;">No red flags detected</p>';

        emailResponse = await sendEmail(
          adminEmails,
          `⚠️ Manual Review Required: Mentor Application from ${applicantName}`,
          `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4;">
<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white;">
  <div style="background: linear-gradient(135deg, #050C58, #0a1570); padding: 30px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 80px; height: 80px; margin-bottom: 15px;" />
    <h1 style="color: #EAAA21; margin: 0; font-size: 24px; font-weight: 600;">Find Your Mentor</h1>
    <p style="color: #ffffff; margin: 8px 0 0 0; font-size: 14px; opacity: 0.9;">Admin Notification</p>
  </div>
  <div style="padding: 30px; background: #ffffff;">
    <h2 style="color: #050C58; margin-top: 0; font-size: 20px;">🔍 Manual Review Required</h2>
    <p style="color: #4b5563; line-height: 1.6;">A new mentor application requires your attention:</p>
    <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #EAAA21; margin: 15px 0;">
      <p style="margin: 0 0 10px 0; color: #374151;"><strong>Applicant:</strong> ${applicantName || 'Unknown'}</p>
      <p style="margin: 0 0 10px 0; color: #374151;"><strong>Email:</strong> ${applicantEmail || 'N/A'}</p>
      <p style="margin: 0; color: #374151;"><strong>Application ID:</strong> ${applicationId}</p>
    </div>
    <h3 style="color: #050C58; font-size: 16px;">AI Scoring</h3>
    ${scoresHtml}
    <h3 style="color: #dc2626; font-size: 16px;">Concerns Detected</h3>
    ${redFlagsHtml}
    <h3 style="color: #050C58; font-size: 16px;">AI Reasoning</h3>
    <p style="background: #f9fafb; padding: 15px; border-radius: 8px; border: 1px solid #e5e7eb; color: #4b5563; line-height: 1.6;">${reasoning || 'No reasoning provided'}</p>
    <div style="text-align: center; margin-top: 30px;">
      <a href="https://findyourmentor.lovable.app/admin/panel?tab=verification&applicationId=${applicationId}" style="display: inline-block; background: linear-gradient(135deg, #EAAA21, #AC7C24); color: #050C58; padding: 14px 35px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 15px;">Review Application</a>
    </div>
  </div>
  <div style="background: #050C58; padding: 25px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 40px; height: 40px; margin-bottom: 10px; opacity: 0.8;" />
    <p style="color: #9ca3af; margin: 0; font-size: 12px;">Find Your Mentor™ Admin System</p>
    <p style="color: #6b7280; margin: 8px 0 0 0; font-size: 11px;">© 2025 Find Your Mentor. All rights reserved.</p>
  </div>
</div>
</body>
</html>`
        );
        break;
      }

      case 'applicant_approved': {
        if (!applicantEmail) {
          throw new Error("Applicant email is required for approval notification");
        }

        emailResponse = await sendEmail(
          applicantEmail,
          "🎉 Congratulations! Your Mentor Application is Approved",
          `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4;">
<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white;">
  <div style="background: linear-gradient(135deg, #050C58, #0a1570); padding: 35px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 90px; height: 90px; margin-bottom: 15px;" />
    <h1 style="color: #EAAA21; margin: 0; font-size: 26px; font-weight: 600;">Find Your Mentor</h1>
  </div>
  <div style="padding: 35px; background: #ffffff;">
    <div style="text-align: center; margin-bottom: 25px;">
      <span style="font-size: 48px;">🎉</span>
    </div>
    <h2 style="color: #16a34a; margin-top: 0; text-align: center; font-size: 22px;">Welcome to the Mentor Community!</h2>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">Dear ${applicantName || 'Mentor'},</p>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">Great news! Your application to become a mentor on <strong style="color: #050C58;">Find Your Mentor</strong> has been <strong style="color: #16a34a;">approved</strong>!</p>
    <div style="background: #ffffff; padding: 25px; border-radius: 12px; border: 2px solid #16a34a; margin: 25px 0;">
      <h3 style="color: #050C58; margin-top: 0; font-size: 18px; font-weight: 700;">What's Next?</h3>
      <ul style="color: #1f2937; line-height: 2.2; margin: 0; padding-left: 20px; font-size: 15px;">
        <li style="color: #1f2937;"><strong>Complete your mentor profile</strong> with a bio and expertise areas</li>
        <li style="color: #1f2937;"><strong>Set your availability</strong> for mentoring sessions</li>
        <li style="color: #1f2937;"><strong>Create your first Circle</strong> to start connecting with finders</li>
        <li style="color: #1f2937;"><strong>Optionally verify your identity</strong> for a Trust Badge</li>
      </ul>
    </div>
    <div style="text-align: center; margin-top: 30px;">
      <a href="https://findyourmentor.lovable.app/mentor-dashboard" style="display: inline-block; background: linear-gradient(135deg, #EAAA21, #AC7C24); color: #050C58; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Go to Your Dashboard</a>
    </div>
    <p style="margin-top: 30px; color: #6b7280; line-height: 1.6; font-size: 14px;">We're excited to have you join our community of mentors making a difference!</p>
    <p style="color: #374151; line-height: 1.6; font-size: 15px;">Best regards,<br><strong style="color: #050C58;">The Find Your Mentor Team</strong></p>
  </div>
  <div style="background: #050C58; padding: 30px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 45px; height: 45px; margin-bottom: 12px; opacity: 0.9;" />
    <p style="color: #EAAA21; margin: 0 0 5px 0; font-size: 14px; font-weight: 500;">Find Your Mentor™</p>
    <p style="color: #9ca3af; margin: 0; font-size: 12px;">© 2025 Find Your Mentor. All rights reserved.</p>
  </div>
</div>
</body>
</html>`
        );
        break;
      }

      case 'applicant_rejected': {
        if (!applicantEmail) {
          throw new Error("Applicant email is required for rejection notification");
        }

        const feedbackHtml = rejectionReason ? `
    <div style="background: linear-gradient(135deg, #fffbeb, #fef3c7); padding: 20px; border-radius: 12px; border-left: 4px solid #EAAA21; margin: 25px 0;">
      <h3 style="color: #050C58; margin-top: 0; font-size: 16px;">Feedback</h3>
      <p style="color: #4b5563; margin: 0; line-height: 1.6;">${rejectionReason}</p>
    </div>` : '';

        emailResponse = await sendEmail(
          applicantEmail,
          "Update on Your Mentor Application",
          `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4;">
<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white;">
  <div style="background: linear-gradient(135deg, #050C58, #0a1570); padding: 35px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 90px; height: 90px; margin-bottom: 15px;" />
    <h1 style="color: #EAAA21; margin: 0; font-size: 26px; font-weight: 600;">Find Your Mentor</h1>
  </div>
  <div style="padding: 35px; background: #ffffff;">
    <h2 style="color: #050C58; margin-top: 0; font-size: 20px;">Application Update</h2>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">Dear ${applicantName || 'Applicant'},</p>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">Thank you for your interest in becoming a mentor on <strong style="color: #050C58;">Find Your Mentor</strong>. After careful review, we regret to inform you that your application was not approved at this time.</p>
    ${feedbackHtml}
    <div style="background: #f9fafb; padding: 25px; border-radius: 12px; margin: 25px 0; border: 1px solid #e5e7eb;">
      <h3 style="color: #050C58; margin-top: 0; font-size: 16px;">What You Can Do</h3>
      <ul style="color: #4b5563; line-height: 2; margin: 0; padding-left: 20px;">
        <li>Review our mentor guidelines and requirements</li>
        <li>Consider gaining more experience in your field</li>
        <li>You're welcome to reapply after 30 days</li>
      </ul>
    </div>
    <p style="color: #6b7280; line-height: 1.6; font-size: 14px;">If you have any questions, please don't hesitate to reach out to our support team.</p>
    <p style="color: #374151; line-height: 1.6; font-size: 15px;">Best regards,<br><strong style="color: #050C58;">The Find Your Mentor Team</strong></p>
  </div>
  <div style="background: #050C58; padding: 30px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/lovable-uploads/954f95fc-7c1f-481c-af99-a35425296476.png" alt="Find Your Mentor" style="width: 45px; height: 45px; margin-bottom: 12px; opacity: 0.9;" />
    <p style="color: #EAAA21; margin: 0 0 5px 0; font-size: 14px; font-weight: 500;">Find Your Mentor™</p>
    <p style="color: #9ca3af; margin: 0; font-size: 12px;">© 2025 Find Your Mentor. All rights reserved.</p>
  </div>
</div>
</body>
</html>`
        );
        break;
      }

      default:
        throw new Error(`Unknown email type: ${type}`);
    }

    // Log the email send
    await supabase.from('email_logs').insert([{
      recipient_email: applicantEmail || 'admins',
      email_type: `mentor_${type}`,
      status: 'sent',
    }]);

    console.log("Mentor status email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, ...emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-mentor-status-email function:", error);
    
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
