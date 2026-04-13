import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { renderAsync } from "https://esm.sh/@react-email/components@0.0.22";
import React from "https://esm.sh/react@18.3.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

import { AlphaLaunchInvite } from "./_templates/alpha-launch-invite.tsx";
import { WaitlistConfirmation } from "./_templates/waitlist-confirmation.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailRequest {
  template: 'alpha-launch-invite' | 'waitlist-confirmation';
  recipientEmail: string;
  recipientName: string;
  data?: {
    inviteCode?: string;
    eventDate?: string;
    rsvpLink?: string;
    positionInLine?: number;
  };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { template, recipientEmail, recipientName, data }: EmailRequest = await req.json();

    let html: string;
    let subject: string;

    switch (template) {
      case 'alpha-launch-invite':
        html = await renderAsync(
          React.createElement(AlphaLaunchInvite, {
            recipientName,
            inviteCode: data?.inviteCode,
            eventDate: data?.eventDate || 'September 16, 2025',
            rsvpLink: data?.rsvpLink || 'https://findyourmentor.com/Sept16RSVP',
          })
        );
        subject = '🚀 Your Exclusive Invitation to the Find Your Mentor Alpha Launch!';
        break;

      case 'waitlist-confirmation':
        html = await renderAsync(
          React.createElement(WaitlistConfirmation, {
            recipientName,
            positionInLine: data?.positionInLine,
          })
        );
        subject = '✅ Welcome to the Find Your Mentor Alpha Waitlist!';
        break;

      default:
        throw new Error(`Unknown template: ${template}`);
    }

    const emailResponse = await resend.emails.send({
      from: "Find Your Mentor <hello@findyourmentor.com>",
      to: [recipientEmail],
      subject,
      html,
    });

    // Log the email send
    await supabase.from('email_logs').insert([{
      recipient_email: recipientEmail,
      email_type: 'promotional',
      status: 'sent',
      resend_id: emailResponse.data?.id,
    }]);

    console.log("Promotional email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-promotional-email function:", error);
    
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