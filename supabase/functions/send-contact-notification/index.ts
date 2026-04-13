import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import * as nodemailer from "npm:nodemailer@6.9.10";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const ADMIN_EMAILS = [
  "harrycastaner@gmail.com",
  "sophia@findyourmentor.com",
  "lori.falk@me.com",
];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { firstName, lastName, email, subject, message } = await req.json();

    const gmailUser = Deno.env.get("GMAIL_USER");
    const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");

    if (!gmailUser || !gmailAppPassword) {
      throw new Error("Gmail credentials not configured");
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailAppPassword.replace(/\s/g, ''),
      },
    });

    const htmlBody = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f6f9; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 12px rgba(0,0,0,0.08); }
          .header { background: linear-gradient(135deg, #050c58, #1a237e); padding: 28px 32px; }
          .header h1 { color: white; margin: 0; font-size: 22px; font-weight: 700; }
          .header p { color: rgba(255,255,255,0.7); margin: 4px 0 0; font-size: 14px; }
          .body { padding: 28px 32px; }
          .field { margin-bottom: 18px; }
          .field-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: #6b7280; font-weight: 600; margin-bottom: 4px; }
          .field-value { font-size: 15px; color: #1f2937; line-height: 1.5; }
          .message-box { background: #f8f9fb; border-left: 3px solid #050c58; padding: 16px; border-radius: 0 8px 8px 0; margin-top: 6px; }
          .footer { padding: 18px 32px; background: #f8f9fb; border-top: 1px solid #e5e7eb; text-align: center; }
          .footer p { color: #9ca3af; font-size: 12px; margin: 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>New Contact Form Submission</h1>
            <p>FindYourMentor.com</p>
          </div>
          <div class="body">
            <div class="field">
              <div class="field-label">From</div>
              <div class="field-value">${firstName} ${lastName} &lt;${email}&gt;</div>
            </div>
            <div class="field">
              <div class="field-label">Subject</div>
              <div class="field-value">${subject}</div>
            </div>
            <div class="field">
              <div class="field-label">Message</div>
              <div class="message-box field-value">${message.replace(/\n/g, '<br>')}</div>
            </div>
          </div>
          <div class="footer">
            <p>This message was sent via the FindYourMentor contact form. Reply directly to ${email}.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"FindYourMentor Contact" <${gmailUser}>`,
      to: ADMIN_EMAILS.join(", "),
      replyTo: email,
      subject: `[FYM Contact] ${subject}`,
      html: htmlBody,
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error sending contact notification:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
