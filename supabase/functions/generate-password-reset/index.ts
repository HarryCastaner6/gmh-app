import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const gmailUser = Deno.env.get("GMAIL_USER");
const gmailAppPassword = Deno.env.get("GMAIL_APP_PASSWORD");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PasswordResetRequest {
  email: string;
  redirectTo: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, redirectTo }: PasswordResetRequest = await req.json();

    if (!email) {
      throw new Error("Email is required");
    }

    console.log("Generating password reset link for:", email);

    // Generate the recovery link using admin API
    const { data, error: generateError } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email: email,
      options: {
        redirectTo: 'https://findyourmentor.com/reset-password',
      }
    });

    if (generateError) {
      console.error("Error generating link:", generateError);
      if (generateError.message?.includes('not found') || generateError.code === 'user_not_found') {
        return new Response(JSON.stringify({ 
          error: "No account found with this email address. Please check your email or create a new account." 
        }), {
          status: 404,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      throw new Error(generateError.message);
    }

    if (!data?.properties?.hashed_token) {
      throw new Error("Failed to generate recovery token");
    }

    // Use Supabase's action_link which handles token verification server-side
    // then redirects to our app with a valid session
    const resetLink = data.properties.action_link;
    const displayName = email.split('@')[0];

    console.log("Sending password reset email via Gmail SMTP...");

    const client = new SMTPClient({
      connection: {
        hostname: "smtp.gmail.com",
        port: 465,
        tls: true,
        auth: {
          username: gmailUser!,
          password: gmailAppPassword?.replace(/\s/g, '') || '',
        },
      },
    });

    await client.send({
      from: `Find Your Mentor <${gmailUser}>`,
      to: email,
      subject: "Reset Your Password - Find Your Mentor",
      html: `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4;">
<div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: white;">
  <div style="background: linear-gradient(135deg, #050C58, #0a1570); padding: 35px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/logo-white-bg.png" alt="Find Your Mentor" style="width: 90px; height: 90px; margin-bottom: 15px;" />
    <h1 style="color: #EAAA21; margin: 0; font-size: 26px; font-weight: 600;">Find Your Mentor</h1>
  </div>
  <div style="padding: 35px; background: #ffffff;">
    <div style="text-align: center; margin-bottom: 25px;">
      <span style="font-size: 48px;">🔐</span>
    </div>
    <h2 style="color: #050C58; margin-top: 0; text-align: center; font-size: 22px;">Password Reset Request</h2>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">Hi ${displayName},</p>
    <p style="color: #374151; line-height: 1.7; font-size: 15px;">We received a request to reset your password for your <strong style="color: #050C58;">Find Your Mentor</strong> account.</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" style="display: inline-block; background: linear-gradient(135deg, #EAAA21, #AC7C24); color: #050C58; padding: 16px 40px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px;">Reset My Password</a>
    </div>
    <div style="background: linear-gradient(135deg, #f9fafb, #f3f4f6); padding: 20px; border-radius: 12px; border-left: 4px solid #EAAA21; margin: 25px 0;">
      <p style="color: #4b5563; margin: 0; font-size: 14px; line-height: 1.6;">
        <strong>🔒 Security Notice:</strong> This link will expire in 1 hour for your protection. If you didn't request this password reset, you can safely ignore this email.
      </p>
    </div>
    <p style="color: #6b7280; line-height: 1.6; font-size: 14px;">If the button above doesn't work, copy and paste this link into your browser:</p>
    <p style="color: #050C58; font-size: 12px; word-break: break-all; background: #f9fafb; padding: 12px; border-radius: 6px;">${resetLink}</p>
    <p style="margin-top: 30px; color: #374151; line-height: 1.6; font-size: 15px;">Best regards,<br><strong style="color: #050C58;">The Find Your Mentor Team</strong></p>
  </div>
  <div style="background: #050C58; padding: 30px; text-align: center;">
    <img src="https://findyourmentor.lovable.app/logo-white-bg.png" alt="Find Your Mentor" style="width: 45px; height: 45px; margin-bottom: 12px; opacity: 0.9;" />
    <p style="color: #EAAA21; margin: 0 0 5px 0; font-size: 14px; font-weight: 500;">Find Your Mentor™</p>
    <p style="color: #9ca3af; margin: 0; font-size: 12px;">© 2025 Find Your Mentor. All rights reserved.</p>
    <p style="color: #6b7280; margin: 10px 0 0 0; font-size: 11px;">This is an automated email. Please do not reply.</p>
  </div>
</div>
</body>
</html>`,
    });

    await client.close();

    console.log("Email sent successfully");

    // Log the email send
    await supabase.from('email_logs').insert([{
      recipient_email: email,
      email_type: 'password_reset',
      status: 'sent',
    }]);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in generate-password-reset function:", error);
    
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
