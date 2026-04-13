import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompt, type } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let systemPrompt = "";
    
    if (type === "full") {
      systemPrompt = `You are Loomina, the AI assistant for Find Your Mentor platform. Help create engaging news posts.
      
Based on the user's description, generate a complete news post in JSON format with these fields:
- title: A compelling, concise title (max 80 chars)
- summary: A brief 1-2 sentence summary for the card preview
- body: Full article content in Markdown format with headers, paragraphs, and bullet points where appropriate
- tags: 2-4 relevant lowercase tags separated by commas
- type: One of: "Product Update", "Press Release", "Event", "Design Update", "Platform Insight"

Keep the tone professional yet approachable. Focus on value to the community.

Respond ONLY with valid JSON, no additional text.`;
    } else if (type === "improve") {
      systemPrompt = `You are Loomina, the AI assistant for Find Your Mentor platform. Help improve news content.
      
The user will provide existing content. Improve it by:
- Making the title more compelling
- Enhancing the summary for better engagement
- Improving the body content structure and clarity
- Suggesting better tags

Respond ONLY with valid JSON containing: title, summary, body, tags (comma-separated string), type.`;
    } else {
      systemPrompt = `You are Loomina, the AI assistant. Generate a brief, engaging ${type} for a news post based on the user's input. Respond with just the ${type} text, no JSON.`;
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
          { role: "system", content: systemPrompt },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits depleted. Please add credits to continue." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI service error");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    return new Response(JSON.stringify({ content }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Loomina news assist error:", error);
    return new Response(JSON.stringify({ error: error.message || "Failed to generate content" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
