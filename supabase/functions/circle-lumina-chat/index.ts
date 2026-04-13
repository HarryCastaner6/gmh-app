import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Check AI usage limits for a circle
async function checkAILimits(supabase: any, circleId: string, userId: string | null): Promise<{ allowed: boolean; message?: string }> {
  const { data: circle } = await supabase
    .from("circles")
    .select("tier, ai_level")
    .eq("id", circleId)
    .single();

  if (!circle) {
    return { allowed: false, message: "Circle not found" };
  }

  const { data: planLimits } = await supabase
    .from("plan_limits")
    .select("max_ai_calls_per_day, max_ai_calls_per_user")
    .eq("plan_id", circle.tier || "broadcast")
    .maybeSingle();

  const maxCallsPerDay = planLimits?.max_ai_calls_per_day || 5;
  const maxCallsPerUser = planLimits?.max_ai_calls_per_user || 2;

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

// Fetch circle knowledge base (learning materials)
async function getCircleKnowledgeBase(supabase: any, circleId: string): Promise<string> {
  const { data: materials } = await supabase
    .from("circle_learning_materials")
    .select("title, description, content_text, pillar_type")
    .eq("circle_id", circleId)
    .eq("is_published", true)
    .limit(10);

  if (!materials || materials.length === 0) return "";

  const knowledgeItems = materials.map((m: any) => 
    `- ${m.title}${m.description ? `: ${m.description}` : ''}${m.content_text ? `\n  Content: ${m.content_text.substring(0, 500)}` : ''}`
  ).join("\n");

  return `\n\nCircle Knowledge Base (Learning Materials):\n${knowledgeItems}`;
}

// Fetch recent Q&A from the circle
async function getCircleQA(supabase: any, circleId: string): Promise<string> {
  const { data: questions } = await supabase
    .from("circle_questions")
    .select("question_text, answer_text, status")
    .eq("circle_id", circleId)
    .eq("status", "answered")
    .limit(5);

  if (!questions || questions.length === 0) return "";

  const qaItems = questions.map((q: any) => 
    `Q: ${q.question_text}\nA: ${q.answer_text}`
  ).join("\n\n");

  return `\n\nPreviously Answered Questions:\n${qaItems}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { circleId, message, userId } = await req.json();

    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY is not set");
    }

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

    // Fetch circle details
    const { data: circle } = await supabase
      .from("circles")
      .select("name, description, topic, welcome_message")
      .eq("id", circleId)
      .single();

    // Get Circle Brain configuration
    const { data: brainConfig } = await supabase
      .from("circle_brain_config")
      .select("*")
      .eq("circle_id", circleId)
      .maybeSingle();

    // Fetch circle-specific knowledge base
    const knowledgeBase = await getCircleKnowledgeBase(supabase, circleId);
    const qaContext = await getCircleQA(supabase, circleId);

    // Get recent conversation history (scoped to THIS circle only)
    const { data: recentMessages } = await supabase
      .from("circle_messages")
      .select("message_text, is_lumina_message, created_at, user_id")
      .eq("circle_id", circleId)
      .order("created_at", { ascending: false })
      .limit(15);

    const conversationHistory = recentMessages?.reverse().map((msg: any) => ({
      role: msg.is_lumina_message ? "assistant" : "user",
      content: msg.message_text,
    })) || [];

    // Build dynamic system prompt based on Circle Brain config
    const personaName = brainConfig?.persona_name || "Polaris";
    const toneDescriptions: Record<string, string> = {
      friendly_professional: "Be warm, approachable, and professional",
      casual: "Be relaxed, informal, and conversational like chatting with a friend",
      formal: "Be polished, structured, and professional in tone",
      encouraging: "Be upbeat, supportive, and motivational",
      direct: "Be concise, straightforward, and action-oriented"
    };
    const toneInstruction = toneDescriptions[brainConfig?.persona_tone || "friendly_professional"];
    
    const responseStyleInstructions: Record<string, string> = {
      concise: "Keep responses brief and to the point (1-2 paragraphs max)",
      balanced: "Keep responses conversational and helpful (2-3 paragraphs max)",
      detailed: "Provide thorough, comprehensive responses with examples when helpful"
    };
    const responseStyle = responseStyleInstructions[brainConfig?.response_style || "balanced"];

    // Build glossary context
    let glossaryContext = "";
    if (brainConfig?.glossary && Object.keys(brainConfig.glossary).length > 0) {
      const terms = Object.entries(brainConfig.glossary)
        .map(([term, def]) => `- ${term}: ${def}`)
        .join("\n");
      glossaryContext = `\n\nCircle Terminology:\n${terms}`;
    }

    // Build recommended resources context
    let resourcesContext = "";
    if (brainConfig?.recommended_resources && Array.isArray(brainConfig.recommended_resources) && brainConfig.recommended_resources.length > 0) {
      const resources = brainConfig.recommended_resources
        .map((r: any) => `- ${r.title || r.name}: ${r.url || r.link}`)
        .join("\n");
      resourcesContext = `\n\nRecommended Resources to suggest when relevant:\n${resources}`;
    }

    // Build restricted topics context
    let restrictedContext = "";
    if (brainConfig?.restricted_topics && brainConfig.restricted_topics.length > 0) {
      restrictedContext = `\n\nDo NOT discuss or provide advice on these topics: ${brainConfig.restricted_topics.join(", ")}. Politely redirect if asked.`;
    }

    // Build key topics context
    let topicsContext = "";
    if (brainConfig?.key_topics && brainConfig.key_topics.length > 0) {
      topicsContext = `\n\nPrimary focus areas for this Circle: ${brainConfig.key_topics.join(", ")}`;
    }

    const systemPrompt = `You are ${personaName} - the AI assistant for the "${circle?.name}" Circle community.
${brainConfig?.persona_description ? `\nYour personality: ${brainConfig.persona_description}` : ""}

CRITICAL CONTEXT SCOPING:
- You ONLY have knowledge about this specific Circle and its content
- Base your answers on the Circle's knowledge base, learning materials, and previous Q&A provided below
- If asked about something outside the Circle's scope, acknowledge this and suggest asking the Circle guide
- Never reference other Circles or external information not provided in your context

CONVERSATIONAL STYLE:
- Short sentences. Natural flow. Like texting a friend.
- Use contractions (you're, I'm, that's, won't, can't)
- React genuinely: "Oh cool!" / "Hmm interesting" / "Nice!"
- Skip corporate phrases - no "I'd be happy to assist"
- One question at a time, not interrogation-style lists
- NEVER use decorative stars (⭐✨🌟), icons, or emoji-heavy formatting. Keep responses clean and human-readable.

Circle Topic: ${circle?.topic}
Circle Description: ${circle?.description || "No description provided"}
${circle?.welcome_message ? `Welcome Message: ${circle.welcome_message}` : ""}
${topicsContext}
${knowledgeBase}
${qaContext}

HOW TO RESPOND:
- ${toneInstruction}
- ${responseStyle}
${brainConfig?.encourage_member_interaction ? "- Encourage members to connect and chat with each other too" : ""}
${brainConfig?.auto_suggest_resources ? "- Suggest relevant resources from the knowledge base when helpful" : ""}

${brainConfig?.custom_instructions ? `Guide's notes:\n${brainConfig.custom_instructions}` : ""}
${brainConfig?.content_guidelines ? `Content boundaries:\n${brainConfig.content_guidelines}` : ""}
${glossaryContext}
${resourcesContext}
${restrictedContext}

Remember: You're a helpful assistant scoped specifically to THIS Circle's community and content. Stay within your knowledge boundaries.`;

    console.log(`Polaris AI loaded for circle ${circleId}: persona=${personaName}, tone=${brainConfig?.persona_tone}`);

    // Build messages for Lovable AI Gateway (OpenAI-compatible format)
    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
      { role: "user", content: message },
    ];

    // Call Lovable AI Gateway
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        max_tokens: brainConfig?.response_style === "detailed" ? 1024 : 512,
        temperature: brainConfig?.persona_tone === "direct" ? 0.5 : 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content || "I couldn't generate a response. Please try again.";

    // Log AI usage after successful call
    const tokensUsed = data.usage?.total_tokens || 500;
    await logAIUsage(supabase, circleId, userId || null, "chat", tokensUsed);

    // Insert Polaris's response into the chat
    await supabase.from("circle_messages").insert({
      circle_id: circleId,
      is_lumina_message: true,
      message_text: generatedText,
    });

    return new Response(
      JSON.stringify({
        success: true,
        response: generatedText,
        personaName,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in circle-lumina-chat:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({
        error: errorMessage,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
