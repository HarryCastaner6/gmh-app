import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const { circleId, contentType, contentId, text } = await req.json();

    if (!circleId || !text) {
      throw new Error("circleId and text are required");
    }

    // Call OpenAI/Gemini to extract tags
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Extract 3-5 relevant tags from this text for categorization. Return only a JSON array of lowercase strings.

Text: "${text.slice(0, 1000)}"

Return format: ["tag1", "tag2", "tag3"]`
            }]
          }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 200,
          }
        }),
      }
    );

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "[]";
    
    // Parse tags from response
    let tags: string[] = [];
    try {
      const match = responseText.match(/\[.*\]/s);
      if (match) {
        tags = JSON.parse(match[0]);
      }
    } catch {
      tags = [];
    }

    // Get or create smart tags
    for (const tagName of tags) {
      const normalizedName = tagName.toLowerCase().trim().replace(/\s+/g, "-");
      
      // Upsert tag
      const { data: existingTag } = await supabaseClient
        .from("smart_tags")
        .select("id")
        .eq("normalized_name", normalizedName)
        .single();

      let tagId = existingTag?.id;

      if (!tagId) {
        const { data: newTag } = await supabaseClient
          .from("smart_tags")
          .insert({
            name: tagName,
            normalized_name: normalizedName,
          })
          .select("id")
          .single();
        tagId = newTag?.id;
      }

      // If this is a conversation highlight, add to circle_conversation_highlights
      if (contentType === "message" || contentType === "forum_post") {
        const { error: highlightError } = await supabaseClient
          .from("circle_conversation_highlights")
          .upsert({
            circle_id: circleId,
            source_type: contentType,
            source_id: contentId,
            title: text.slice(0, 100),
            content_preview: text.slice(0, 300),
            auto_generated: true,
            tags: tags,
          }, { onConflict: "source_id" });

        if (highlightError) {
          console.error("Error creating highlight:", highlightError);
        }
      }
    }

    return new Response(
      JSON.stringify({ success: true, tags }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in auto-tag-content:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
