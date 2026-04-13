import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AffiliateLinkWebhookRequest {
  email: string;
  name: string;
  affiliate_link: string;
}

const logStep = (step: string, data?: any) => {
  console.log(`[Affiliate Link Webhook] ${step}`, data ? JSON.stringify(data) : '');
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep('Starting affiliate link webhook');
    
    const { email, name, affiliate_link }: AffiliateLinkWebhookRequest = await req.json();
    
    logStep('Received request', { email, name, affiliate_link });

    if (!email || !affiliate_link) {
      throw new Error('Missing required fields: email and affiliate_link');
    }

    const firstName = name ? name.split(' ')[0] : 'there';

    // Include headers for parity with previous payloads (non-essential for GHL, but requested)
    const requestHeaders = Object.fromEntries(req.headers.entries());

    // Prepare webhook payload for GoHighLevel
    const webhookData = {
      email_subject: "Your Affiliate Link is Ready!",
      email_body: `Hi ${firstName}, here's your affiliate link: ${affiliate_link}. Enjoy promoting and earning!`,
      email: email,
      full_name: name || '',
      affiliate_link: affiliate_link,
      first_name: firstName,
      event_type: 'affiliate_link_request',
      source: 'Find Your Mentor - Affiliate Link Finder',
      headers: requestHeaders,
    };

    logStep('Prepared webhook data', webhookData);

    // Send to GoHighLevel webhook
    const ghlWebhookUrl = 'https://services.leadconnectorhq.com/hooks/R0IkFmcXGW98tEGIHLWv/webhook-trigger/d8e10be2-a6cd-4f78-8fb4-25c60fe4365c';
    
    logStep('Sending to GoHighLevel', { url: ghlWebhookUrl });

    const ghlResponse = await fetch(ghlWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(webhookData),
    });

    if (!ghlResponse.ok) {
      const errorText = await ghlResponse.text();
      logStep('GoHighLevel webhook failed', { 
        status: ghlResponse.status, 
        statusText: ghlResponse.statusText,
        error: errorText 
      });
      throw new Error(`GoHighLevel webhook failed: ${ghlResponse.statusText}`);
    }

    logStep('GoHighLevel webhook successful');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Affiliate link email sent successfully',
        email: email
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );

  } catch (error: any) {
    logStep('Error in affiliate link webhook', { error: error.message });
    console.error('Error in send-affiliate-link-webhook function:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json', ...corsHeaders },
      }
    );
  }
});
