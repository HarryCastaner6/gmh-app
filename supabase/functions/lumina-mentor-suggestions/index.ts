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

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data: userData } = await supabaseClient.auth.getUser(token);
    const user = userData.user;

    if (!user) {
      throw new Error("User not authenticated");
    }

    const { circleId, messageText, userId } = await req.json();

    if (!circleId || !messageText) {
      throw new Error("circleId and messageText are required");
    }

    // Get circle info
    const { data: circle } = await supabaseClient
      .from("circles")
      .select("topic, tags, guide_id")
      .eq("id", circleId)
      .single();

    // Find mentors with matching expertise using Gemini
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Based on this message in a mentorship circle about "${circle?.topic || 'general mentorship'}":

"${messageText.slice(0, 500)}"

Extract 3-5 expertise keywords that would be relevant for finding mentors who could help with this topic. Return ONLY a JSON array of lowercase keywords.

Example: ["leadership", "career-change", "communication"]`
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

    let keywords: string[] = [];
    try {
      const match = responseText.match(/\[.*\]/s);
      if (match) {
        keywords = JSON.parse(match[0]);
      }
    } catch {
      keywords = [];
    }

    // Find mentors with matching tags
    const { data: mentors } = await supabaseClient
      .from("profiles")
      .select("id, full_name, bio, smart_tags, avatar_url, handle")
      .eq("is_mentor", true)
      .eq("mentor_verification_status", "verified")
      .neq("id", circle?.guide_id) // Exclude current circle guide
      .limit(3);

    // Score and filter mentors based on keyword overlap
    const scoredMentors = (mentors || [])
      .map(mentor => {
        const mentorTags = (mentor.smart_tags || []) as string[];
        const overlap = keywords.filter(k => 
          mentorTags.some(t => t.toLowerCase().includes(k.toLowerCase()))
        ).length;
        return { ...mentor, score: overlap };
      })
      .filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    // Create recommendation records
    for (const mentor of scoredMentors) {
      await supabaseClient.from("lumina_recommendations").insert({
        circle_id: circleId,
        user_id: userId,
        recommendation_type: "mentor_suggestion",
        recommended_item_type: "mentor",
        recommended_item_id: mentor.id,
        context: messageText.slice(0, 200),
        explanation: `Based on your question about ${keywords.slice(0, 2).join(" and ")}`,
        source_type: "LUMINA_RECOMMENDATION",
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        suggestions: scoredMentors.map(m => ({
          id: m.id,
          name: m.full_name,
          bio: m.bio?.slice(0, 150),
          handle: m.handle,
          avatarUrl: m.avatar_url,
          reason: `Expertise in ${keywords.slice(0, 2).join(", ")}`,
        })),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in lumina-mentor-suggestions:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
