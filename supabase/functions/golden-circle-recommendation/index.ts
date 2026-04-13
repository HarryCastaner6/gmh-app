import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@4.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface RecommendationRequest {
  recommenderName: string;
  recommenderEmail: string;
  recommendeeName: string;
  recommendeeEmail?: string;
  relationship: string;
  reason: string;
  additionalInfo?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      recommenderName,
      recommenderEmail,
      recommendeeName,
      recommendeeEmail,
      relationship,
      reason,
      additionalInfo,
    }: RecommendationRequest = await req.json();

    console.log("Processing Golden Circle recommendation:", {
      recommenderName,
      recommenderEmail,
      recommendeeName,
    });

    // Send email to Golden Circle team
    const emailResponse = await resend.emails.send({
      from: "Golden Circle Recommendations <recommendations@findyourmentor.com>",
      to: ["golden@findyourmentor.com"],
      replyTo: recommenderEmail,
      subject: `Golden Circle Recommendation: ${recommendeeName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #1e3a8a, #f59e0b); padding: 20px; text-align: center;">
            <h1 style="color: white; margin: 0;">Golden Circle Recommendation</h1>
          </div>
          
          <div style="padding: 30px; background: #f8fafc;">
            <h2 style="color: #1e3a8a; margin-bottom: 20px;">New Recommendation Received</h2>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <h3 style="color: #374151; margin-top: 0;">Recommender Information</h3>
              <p><strong>Name:</strong> ${recommenderName}</p>
              <p><strong>Email:</strong> ${recommenderEmail}</p>
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <h3 style="color: #374151; margin-top: 0;">Recommended Person</h3>
              <p><strong>Name:</strong> ${recommendeeName}</p>
              ${recommendeeEmail ? `<p><strong>Email:</strong> ${recommendeeEmail}</p>` : ''}
              <p><strong>Relationship:</strong> ${relationship}</p>
            </div>
            
            <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <h3 style="color: #374151; margin-top: 0;">Recommendation Details</h3>
              <p><strong>Why should they be considered?</strong></p>
              <p style="background: #f3f4f6; padding: 15px; border-radius: 4px; border-left: 4px solid #f59e0b;">
                ${reason.replace(/\n/g, '<br>')}
              </p>
              
              ${additionalInfo ? `
                <p><strong>Additional Information:</strong></p>
                <p style="background: #f3f4f6; padding: 15px; border-radius: 4px; border-left: 4px solid #f59e0b;">
                  ${additionalInfo.replace(/\n/g, '<br>')}
                </p>
              ` : ''}
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
              <p style="color: #6b7280; font-size: 14px; font-style: italic;">
                "Like a diamond, the Golden Circle brings together diverse perspectives to examine every angle of FYM's development and strategy."
              </p>
            </div>
          </div>
        </div>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in golden-circle-recommendation function:", error);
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