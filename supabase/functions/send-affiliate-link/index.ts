import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-AFFILIATE-LINK] ${step}${detailsStr}`);
};

interface AffiliateLinkRequest {
  email: string;
  name: string;
  affiliate_link: string;
  referral_code: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email, name, affiliate_link, referral_code }: AffiliateLinkRequest = await req.json();

    if (!email || !affiliate_link) {
      throw new Error("Email and affiliate link are required");
    }

    logStep("Request received", { email, name, referral_code });

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }

    const resend = new Resend(resendApiKey);

    const emailResponse = await resend.emails.send({
      from: "Find Your Mentor <no-reply@findyourmentor.com>",
      to: [email],
      subject: "Your Find Your Mentor Affiliate Link",
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #C8AA6E 0%, #8B7355 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .link-box { background: white; border: 2px solid #C8AA6E; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
            .link { color: #C8AA6E; font-size: 16px; word-break: break-all; font-weight: bold; }
            .button { display: inline-block; background: linear-gradient(135deg, #C8AA6E 0%, #8B7355 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin: 20px 0; font-weight: bold; }
            .benefits { background: #fff; border-left: 4px solid #C8AA6E; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; padding: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎯 Your Affiliate Link is Ready!</h1>
            </div>
            <div class="content">
              <p>Hi ${name || 'there'}!</p>
              
              <p>Thank you for being part of the Find Your Mentor affiliate program. Here's your personalized affiliate link:</p>
              
              <div class="link-box">
                <p style="margin: 0 0 10px 0; font-size: 14px; color: #666;">Your Affiliate Link:</p>
                <a href="${affiliate_link}" class="link">${affiliate_link}</a>
              </div>
              
              <p style="text-align: center;">
                <a href="${affiliate_link}" class="button">Test Your Link</a>
              </p>
              
              <div class="benefits">
                <h3 style="margin-top: 0; color: #C8AA6E;">💰 How to Earn:</h3>
                <ul>
                  <li><strong>Share your link</strong> with friends, family, or on social media</li>
                  <li><strong>Earn commissions</strong> when people sign up using your link</li>
                  <li><strong>Track your earnings</strong> in your affiliate dashboard</li>
                  <li><strong>Get paid</strong> regularly for your referrals</li>
                </ul>
              </div>
              
              <p><strong>Your Referral Code:</strong> <code style="background: #eee; padding: 4px 8px; border-radius: 4px;">${referral_code}</code></p>
              
              <p>Ready to start earning? Log in to your affiliate dashboard to track your progress and manage your account.</p>
              
              <p style="text-align: center;">
                <a href="${new URL(req.url).origin}/affiliate" class="button">View Affiliate Dashboard</a>
              </p>
              
              <p>If you have any questions about the affiliate program, feel free to reach out to our support team.</p>
              
              <p>Best regards,<br>
              <strong>The Find Your Mentor Team</strong></p>
            </div>
            <div class="footer">
              <p>© 2025 Find Your Mentor. All rights reserved.</p>
              <p style="font-size: 12px; color: #999;">This email was sent because you requested your affiliate link.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    logStep("Email sent successfully", { messageId: emailResponse.id });

    return new Response(JSON.stringify({ success: true, messageId: emailResponse.id }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    logStep("ERROR in send-affiliate-link", { message: error.message });
    console.error("Error details:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
});
