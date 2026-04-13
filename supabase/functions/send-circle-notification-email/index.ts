import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-CIRCLE-NOTIFICATION] ${step}${detailsStr}`);
};

interface NotificationEmailRequest {
  type: "new_member" | "new_question" | "question_answered" | "new_forum_post" | "meeting_reminder" | "application_approved" | "application_rejected";
  recipientEmail: string;
  recipientName?: string;
  circleName: string;
  circleId: string;
  data?: Record<string, any>;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { type, recipientEmail, recipientName, circleName, circleId, data }: NotificationEmailRequest = await req.json();

    logStep("Processing notification", { type, recipientEmail, circleName });

    // Check if user has email notifications enabled
    const { data: profile } = await supabase
      .from("profiles")
      .select("email_notifications_enabled")
      .eq("email", recipientEmail)
      .single();

    if (profile?.email_notifications_enabled === false) {
      logStep("Email notifications disabled for user");
      return new Response(JSON.stringify({ skipped: true, reason: "notifications_disabled" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const siteUrl = Deno.env.get("PUBLIC_SITE_URL") || "https://findyourmentor.com";
    const circleUrl = `${siteUrl}/circles/${circleId}`;
    const name = recipientName || "there";

    let subject = "";
    let htmlContent = "";

    switch (type) {
      case "new_member":
        subject = `🎉 New member joined ${circleName}!`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">New Member Alert!</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Great news! <strong>${data?.memberName || "A new member"}</strong> just joined your circle <strong>${circleName}</strong>.
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Welcome them to the community!
            </p>
            <a href="${circleUrl}?tab=members" style="display: inline-block; background-color: #eaaa21; color: #2A2209; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              View Members
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "new_question":
        subject = `❓ New question in ${circleName}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">New Question!</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              <strong>${data?.askerName || "Someone"}</strong> asked a question in <strong>${circleName}</strong>:
            </p>
            <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #eaaa21;">
              <p style="color: #333; font-size: 16px; margin: 0; font-style: italic;">
                "${data?.questionPreview || "New question awaiting your response"}"
              </p>
            </div>
            <a href="${circleUrl}?tab=ask" style="display: inline-block; background-color: #081196; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              Answer Question
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "question_answered":
        subject = `✅ Your question was answered in ${circleName}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">Your Question Was Answered!</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              <strong>${data?.answererName || "Someone"}</strong> answered your question in <strong>${circleName}</strong>.
            </p>
            <a href="${circleUrl}?tab=ask" style="display: inline-block; background-color: #eaaa21; color: #2A2209; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              View Answer
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "new_forum_post":
        subject = `📝 New post in ${circleName} forum`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">New Forum Post!</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              <strong>${data?.authorName || "Someone"}</strong> posted in <strong>${circleName}</strong>:
            </p>
            <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <h3 style="color: #081196; margin: 0 0 8px 0;">${data?.postTitle || "New Post"}</h3>
            </div>
            <a href="${circleUrl}?tab=forum" style="display: inline-block; background-color: #081196; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              Read Post
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "meeting_reminder":
        subject = `📅 Upcoming meeting in ${circleName}`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">Meeting Reminder</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              You have an upcoming meeting in <strong>${circleName}</strong>:
            </p>
            <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <h3 style="color: #081196; margin: 0 0 8px 0;">${data?.meetingTitle || "Circle Meeting"}</h3>
              <p style="color: #666; margin: 0;">${data?.meetingDate || "Date TBD"}</p>
            </div>
            <a href="${circleUrl}?tab=meet" style="display: inline-block; background-color: #eaaa21; color: #2A2209; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              View Meeting Details
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "application_approved":
        const isFree = data?.priceCents === 0;
        subject = `🎉 Your application to ${circleName} was approved!`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">Great News! You're Approved!</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Your application to join <strong>${circleName}</strong> has been approved! 🎉
            </p>
            ${isFree ? `
              <p style="color: #333; font-size: 16px; line-height: 1.6;">
                This is a free circle, so you can join right away!
              </p>
              <a href="${circleUrl}" style="display: inline-block; background-color: #eaaa21; color: #2A2209; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
                Join Circle Now
              </a>
            ` : `
              <p style="color: #333; font-size: 16px; line-height: 1.6;">
                Complete your payment to get instant access to the circle.
              </p>
              <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
                <p style="color: #333; font-size: 18px; margin: 0;"><strong>$${(data?.priceCents / 100).toFixed(0)}/month</strong></p>
              </div>
              <a href="${siteUrl}/academy" style="display: inline-block; background-color: #eaaa21; color: #2A2209; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
                Complete Payment
              </a>
            `}
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      case "application_rejected":
        subject = `Update on your ${circleName} application`;
        htmlContent = `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #081196; margin-bottom: 20px;">Application Update</h1>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Hi ${name},
            </p>
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Thank you for your interest in <strong>${circleName}</strong>. Unfortunately, your application was not approved at this time.
            </p>
            ${data?.rejectionReason ? `
              <div style="background-color: #f5f5f5; padding: 16px; border-radius: 8px; margin: 16px 0;">
                <p style="color: #666; margin: 0; font-style: italic;">"${data.rejectionReason}"</p>
              </div>
            ` : ''}
            <p style="color: #333; font-size: 16px; line-height: 1.6;">
              Don't be discouraged! There are many other great circles on FindYourMentor that might be a perfect fit.
            </p>
            <a href="${siteUrl}/circles" style="display: inline-block; background-color: #081196; color: white; padding: 12px 24px; border-radius: 25px; text-decoration: none; font-weight: 600; margin-top: 16px;">
              Browse Other Circles
            </a>
            <p style="color: #666; font-size: 14px; margin-top: 32px;">
              — The FindYourMentor Team
            </p>
          </div>
        `;
        break;

      default:
        throw new Error(`Unknown notification type: ${type}`);
    }

    const emailResponse = await resend.emails.send({
      from: "FindYourMentor <notifications@resend.dev>",
      to: [recipientEmail],
      subject,
      html: htmlContent,
    });

    logStep("Email sent successfully", { emailId: emailResponse.id });

    return new Response(JSON.stringify({ success: true, emailId: emailResponse.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error: any) {
    logStep("ERROR", { message: error.message });
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
