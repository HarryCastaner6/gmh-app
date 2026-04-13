import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { field, currentValue, circleName, circleTopic, action } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const fieldGuides: Record<string, string> = {
      shortDescription: "A concise 1-2 sentence summary (under 120 chars) that captures the circle's essence. Should be punchy and enticing.",
      description: "A compelling 2-4 paragraph description explaining what members will learn, the community vibe, and why someone should join. Use a warm, inviting tone.",
      targetAudience: "A clear, specific description of the ideal member — their experience level, goals, and what they're looking for. 1-2 sentences.",
      welcomeMessage: "A warm, personal welcome message that new members see when they join. Should feel like a friendly greeting from the mentor. 2-3 sentences.",
    };

    const fieldGuide = fieldGuides[field] || "Write compelling, clear content.";

    let prompt = "";
    if (action === "generate") {
      prompt = `You are Polaris, the AI assistant for Find Your Mentor. Write content for the "${field}" field of a circle being created.

Circle name: ${circleName || "Not yet named"}
Circle topic: ${circleTopic || "Not specified"}

Guidelines for this field: ${fieldGuide}

Write ONLY the content — no labels, no quotes, no explanations. Be authentic and human-sounding, not generic or corporate. NEVER use markdown formatting like #, ##, *, **, _, bullet points, or dashes. Write plain text only — clean sentences and paragraphs with no special formatting characters.`;
    } else if (action === "rewrite") {
      prompt = `You are Polaris, the AI assistant for Find Your Mentor. Rewrite and improve the following "${field}" content for a circle.

Circle name: ${circleName || "Not yet named"}
Circle topic: ${circleTopic || "Not specified"}
Current content: "${currentValue}"

Guidelines for this field: ${fieldGuide}

Rewrite it to be more compelling, clear, and engaging while keeping the original intent. Write ONLY the improved content — no labels, no quotes, no explanations. NEVER use markdown formatting like #, ##, *, **, _, bullet points, or dashes. Write plain text only — clean sentences and paragraphs with no special formatting characters.`;
    } else {
      throw new Error("Invalid action. Use 'generate' or 'rewrite'.");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    let content = data.choices?.[0]?.message?.content?.trim() || "";

    // Strip any markdown formatting that slipped through
    content = content
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/__([^_]+)__/g, '$1')
      .replace(/_([^_]+)_/g, '$1')
      .replace(/^[-*+]\s+/gm, '')
      .replace(/^\d+\.\s+/gm, '')
      .trim();

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("polaris-write-assist error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
