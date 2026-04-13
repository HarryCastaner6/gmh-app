import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";
import { renderAsync } from "https://esm.sh/@react-email/components@0.0.22";
import React from "https://esm.sh/react@18.3.1";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

import { TermsPrivacyUpdate } from "./_templates/terms-privacy-update.tsx";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface LegalEmailRequest {
  template: 'terms-privacy-update';
  recipientEmail: string;
  recipientName: string;
  data: {
    updateType: 'terms' | 'privacy' | 'both';
    effectiveDate: string;
    summaryChanges: string[];
  };
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { template, recipientEmail, recipientName, data }: LegalEmailRequest = await req.json();

    let html: string;
    let subject: string;

    switch (template) {
      case 'terms-privacy-update':
        html = await renderAsync(
          React.createElement(TermsPrivacyUpdate, {
            recipientName,
            updateType: data.updateType,
            effectiveDate: data.effectiveDate,
            summaryChanges: data.summaryChanges,
          })
        );
        subject = `Important Legal Update - ${
          data.updateType === 'terms' ? 'Terms of Service' : 
          data.updateType === 'privacy' ? 'Privacy Policy' : 
          'Terms & Privacy Policy'
        } Changes`;
        break;

      default:
        throw new Error(`Unknown template: ${template}`);
    }

    const emailResponse = await resend.emails.send({
      from: "Find Your Mentor Legal <legal@findyourmentor.com>",
      to: [recipientEmail],
      subject,
      html,
    });

    // Log the email send
    await supabase.from('email_logs').insert([{
      recipient_email: recipientEmail,
      email_type: 'legal',
      status: 'sent',
      resend_id: emailResponse.data?.id,
    }]);

    console.log("Legal email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-legal-email function:", error);
    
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