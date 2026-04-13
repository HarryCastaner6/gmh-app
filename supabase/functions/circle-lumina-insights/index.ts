import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Check AI usage limits for a circle
async function checkAILimits(supabase: any, circleId: string, userId: string | null): Promise<{ allowed: boolean; message?: string }> {
  // Get circle's tier/plan info
  const { data: circle } = await supabase
    .from("circles")
    .select("tier, ai_level")
    .eq("id", circleId)
    .single();

  if (!circle) {
    return { allowed: false, message: "Circle not found" };
  }

  // Get plan limits
  const { data: planLimits } = await supabase
    .from("plan_limits")
    .select("max_ai_calls_per_day, max_ai_calls_per_user")
    .eq("plan_id", circle.tier || "broadcast")
    .single();

  const maxCallsPerDay = planLimits?.max_ai_calls_per_day || 5;
  const maxCallsPerUser = planLimits?.max_ai_calls_per_user || 2;

  // Check today's usage for this circle
  const today = new Date().toISOString().split('T')[0];
  const { count: circleUsageCount } = await supabase
    .from("circle_ai_usage")
    .select("*", { count: "exact", head: true })
    .eq("circle_id", circleId)
    .gte("created_at", `${today}T00:00:00Z`)
    .lt("created_at", `${today}T23:59:59Z`);

  if ((circleUsageCount || 0) >= maxCallsPerDay) {
    return { 
      allowed: false, 
      message: `Daily AI limit reached for this Circle (${maxCallsPerDay} calls/day on ${circle.tier || 'broadcast'} plan). Upgrade your plan for more AI features.`
    };
  }

  // Check user's daily usage if userId provided
  if (userId) {
    const { count: userUsageCount } = await supabase
      .from("circle_ai_usage")
      .select("*", { count: "exact", head: true })
      .eq("circle_id", circleId)
      .eq("user_id", userId)
      .gte("created_at", `${today}T00:00:00Z`)
      .lt("created_at", `${today}T23:59:59Z`);

    if ((userUsageCount || 0) >= maxCallsPerUser) {
      return { 
        allowed: false, 
        message: `You've reached your daily AI limit in this Circle (${maxCallsPerUser} calls/day). Try again tomorrow or ask the Circle guide to upgrade.`
      };
    }
  }

  return { allowed: true };
}

// Log AI usage
async function logAIUsage(supabase: any, circleId: string, userId: string | null, usageType: string, tokensUsed: number = 0) {
  await supabase.from("circle_ai_usage").insert({
    circle_id: circleId,
    user_id: userId,
    usage_type: usageType,
    tokens_used: tokensUsed,
    date_bucket: new Date().toISOString().split('T')[0],
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { circleId, insightType, userId } = await req.json();

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    if (!geminiApiKey) throw new Error("GEMINI_API_KEY is not set");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Check AI limits before proceeding
    const limitsCheck = await checkAILimits(supabase, circleId, userId || null);
    if (!limitsCheck.allowed) {
      return new Response(
        JSON.stringify({ 
          error: "AI_LIMIT_EXCEEDED",
          message: limitsCheck.message 
        }),
        { 
          status: 429, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Get circle details
    const { data: circle } = await supabase
      .from("circles")
      .select("name, description, topic")
      .eq("id", circleId)
      .single();

    // Get Circle Brain configuration
    const { data: brainConfig } = await supabase
      .from("circle_brain_config")
      .select("*")
      .eq("circle_id", circleId)
      .single();

    // Get recent messages for context
    const { data: recentMessages } = await supabase
      .from("circle_messages")
      .select("message_text, is_lumina_message, created_at, user_id")
      .eq("circle_id", circleId)
      .eq("is_lumina_message", false)
      .order("created_at", { ascending: false })
      .limit(30);

    // Get circle members
    const { data: members } = await supabase
      .from("circle_members")
      .select(`
        user_id,
        profiles:user_id(id, full_name, bio, expertise_areas)
      `)
      .eq("circle_id", circleId)
      .eq("payment_status", "active");

    // Get learning materials
    const { data: materials } = await supabase
      .from("circle_learning_materials")
      .select("title, description, content_type")
      .eq("circle_id", circleId)
      .eq("is_published", true)
      .limit(10);

    const conversationContext = recentMessages?.map(m => m.message_text).join("\n") || "";
    const memberProfiles = members?.map(m => ({
      name: m.profiles?.full_name,
      bio: m.profiles?.bio,
      expertise: m.profiles?.expertise_areas
    })).filter(m => m.name) || [];

    let prompt = "";

    switch (insightType) {
      case "weekly_summary":
        prompt = `You are Polaris, the AI for Find Your Mentor. Analyze these Circle conversations and create a warm, insightful weekly summary.

Remember: On FYM, everyone is a "Finder" - someone on a growth journey. Circles are communities of mutual learning.

Circle: "${circle?.name}" - ${circle?.description}
Topic: ${circle?.topic}

Recent Conversations:
${conversationContext}

Create a summary that includes:
1. Key themes discussed (2-3 bullet points)
2. Notable insights shared by Finders
3. Open questions or threads to continue
4. A gentle encouragement for the week ahead

Keep the tone warm and supportive. Celebrate the community's growth together.`;
        break;

      case "member_connections":
        prompt = `You are Polaris, the AI for Find Your Mentor. Suggest meaningful connections between Finders in this Circle.

Remember: Everyone here is a "Finder" - on their own growth journey. Great connections happen when Finders with complementary experiences help each other.

Circle: "${circle?.name}" - ${circle?.topic}

Recent Conversations:
${conversationContext}

Finder Profiles:
${JSON.stringify(memberProfiles, null, 2)}

Suggest 2-3 Finder connections that could be valuable based on:
- Complementary expertise or growth interests
- Similar challenges discussed
- Potential collaboration opportunities

Format each suggestion as:
- Who should connect (Finder A + Finder B)
- Why this connection could benefit both their journeys
- A conversation starter

Be specific and thoughtful. Focus on genuine value, not superficial matches.`;
        break;

      case "resource_recommendations":
        prompt = `Based on recent conversations, recommend relevant resources. Return as structured JSON.

Circle: "${circle?.name}" - ${circle?.topic}

Recent Conversations:
${conversationContext}

Available Learning Materials:
${JSON.stringify(materials, null, 2)}

Circle Brain Resources:
${JSON.stringify(brainConfig?.recommended_resources || [], null, 2)}

Key Topics: ${brainConfig?.key_topics?.join(", ") || circle?.topic}

Return a JSON object with this structure:
{
  "summary": "Brief overview of what members are discussing",
  "recommendations": [
    {
      "id": "unique-id",
      "type": "content|circle|event|mentor",
      "itemType": "article|video|course|circle|event",
      "title": "Resource title",
      "description": "Why this resource is relevant",
      "reason": "How it connects to recent discussions",
      "url": "optional url if available"
    }
  ]
}

Suggest 2-3 specific resources based on topics discussed and questions asked.`;
        break;

      case "conversation_themes":
        prompt = `Identify the current themes and patterns in this Circle's conversations:

Circle: "${circle?.name}" - ${circle?.topic}

Recent Conversations:
${conversationContext}

Identify:
1. Primary themes (2-3 main topics being discussed)
2. Emotional tone (supportive, curious, challenging, etc.)
3. Open loops (unresolved questions or discussions)
4. Momentum indicators (what's gaining energy?)

Keep insights brief but actionable. Use warm, encouraging language.`;
        break;

      default:
        throw new Error(`Unknown insight type: ${insightType}`);
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 800,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;

    // Log AI usage after successful call
    const tokensUsed = data.usageMetadata?.totalTokenCount || 400;
    await logAIUsage(supabase, circleId, userId || null, `insight_${insightType}`, tokensUsed);

    // Parse structured recommendations for resource_recommendations type
    let recommendations = [];
    if (insightType === "resource_recommendations") {
      try {
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          recommendations = parsed.recommendations || [];
          console.log(`[circle-lumina-insights] Parsed ${recommendations.length} recommendations for circle ${circleId}`);
        }
      } catch (parseError) {
        console.log("[circle-lumina-insights] Could not parse structured recommendations, using text response");
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        insightType,
        insight: generatedText,
        recommendations: recommendations.length > 0 ? recommendations : undefined,
        circleName: circle?.name,
        generatedAt: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in circle-lumina-insights:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
