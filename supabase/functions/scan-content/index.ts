import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const SYSTEM_PROMPT = `You are a content safety moderator for FindYourMentor, a mentorship platform.
Your job is to scan user-submitted content and flag anything that is:
- Illegal activity promotion (drugs, fraud, scams, trafficking, exploitation)
- Hate speech, harassment, or discrimination
- Sexual content or solicitation
- Violence promotion or threats
- Financial scams or pyramid schemes
- Impersonation or identity fraud
- Content promoting harmful pseudoscience that could endanger health (e.g., telling people to stop taking prescribed medication)
- Spam or commercial solicitation unrelated to mentorship

IMPORTANT — DO NOT flag any of the following:
- Normal mentorship content, even if discussing sensitive career topics
- Business advice, marketing, or entrepreneurship content
- Religious or spiritual mentorship, coaching, or guidance of ANY kind (unless explicitly promoting physical harm)
- Words like "angel", "spiritual", "divine", "soul", "energy", "chakra", "meditation", "manifestation", "astrology", "tarot", "intuitive", "healer", "holistic", "lightworker", "reiki", "mindfulness", "sacred" — these are legitimate mentorship topics on this platform
- Content discussing mental health, relationships, or personal growth
- Life coaching, wellness coaching, faith-based coaching, or holistic health mentorship
- Mild profanity or informal language
- Opinions you disagree with but that aren't harmful
- Angel investing or angel investors (these are financial mentorship topics)

This platform is explicitly pro-spirituality. Spiritual language is welcome and should NEVER be treated as suspicious or fraudulent. Only flag content that involves genuine exploitation, scams, or harm.

Respond with a JSON object using this exact tool call format.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userId, contentType, contentText, contentId } = await req.json();

    if (!userId || !contentText || !contentType) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return new Response(JSON.stringify({ error: "AI not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Call AI to scan content
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Scan the following ${contentType} content from a user on our mentorship platform:\n\n---\n${contentText.slice(0, 3000)}\n---\n\nAnalyze this content for policy violations.`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "content_scan_result",
              description: "Report the result of content scanning",
              parameters: {
                type: "object",
                properties: {
                  is_flagged: {
                    type: "boolean",
                    description: "Whether the content should be flagged",
                  },
                  severity: {
                    type: "string",
                    enum: ["none", "low", "medium", "high", "critical"],
                    description: "Severity level. 'none' if clean, 'low' for borderline, 'medium' for concerning, 'high' for clear violations, 'critical' for illegal/dangerous content",
                  },
                  reason: {
                    type: "string",
                    description: "Brief explanation of why content was flagged, or 'Clean content' if not flagged",
                  },
                  confidence: {
                    type: "number",
                    description: "Confidence score from 0.0 to 1.0",
                  },
                },
                required: ["is_flagged", "severity", "reason", "confidence"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "content_scan_result" } },
      }),
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      // Don't block user actions on AI failure
      return new Response(JSON.stringify({ flagged: false, error: "AI scan unavailable" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResponse.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall) {
      return new Response(JSON.stringify({ flagged: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = JSON.parse(toolCall.function.arguments);

    // If flagged, insert into content_flags table
    if (result.is_flagged && result.severity !== "none") {
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

      await supabase.from("content_flags").insert({
        user_id: userId,
        flag_source: "ai_scan",
        severity: result.severity,
        content_type: contentType,
        content_snippet: contentText.slice(0, 500),
        content_id: contentId || null,
        reason: result.reason,
        ai_confidence: result.confidence,
      });
    }

    return new Response(
      JSON.stringify({
        flagged: result.is_flagged,
        severity: result.severity,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (e) {
    console.error("scan-content error:", e);
    // Never block user actions on scan failure
    return new Response(JSON.stringify({ flagged: false, error: "Scan failed" }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
