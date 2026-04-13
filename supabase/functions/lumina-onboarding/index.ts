import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { circleId, circleName, step, sessionId, userMessage, conversation } =
      await req.json();

    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY is not set");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get circle details
    const { data: circle } = await supabase
      .from("circles")
      .select("description, topic")
      .eq("id", circleId)
      .single();

    const onboardingSteps = [
      {
        prompt: `Hey there! 👋 I'm Polaris - your friendly guide to ${circleName}.

So this Circle's all about ${circle?.topic}. ${circle?.description}

What brought you here? Like, what are you hoping to get out of this?`,
        complete: false,
      },
      {
        prompt: `Love that! Here's the quick tour:

📝 **Ask Tab** - throw questions to the guide and everyone else
📚 **Learn Tab** - curated stuff that's actually useful
🗓️ **Meet Tab** - live sessions and hangouts
💬 **Chat** - talk to everyone, and tag me @Polaris anytime!

What part of ${circle?.topic} are you most curious about?`,
        complete: false,
      },
      {
        prompt: `Awesome! Quick tips:

• Don't be shy - everyone's here to learn
• Chat with other members - they're on similar journeys
• Check Learn for new stuff regularly
• Join the meetups when you can

You're good to go! Hit me up anytime (@Polaris) if you get stuck. Welcome! 🎉`,
        complete: true,
      },
    ];

    let responseMessage = "";
    let isComplete = false;

    if (step === 0) {
      // Initial greeting
      responseMessage = onboardingSteps[0].prompt;
    } else if (step < onboardingSteps.length) {
      // Process user's response with context-aware AI using Lovable AI
      const response = await fetch(
        "https://ai.gateway.lovable.dev/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              {
                role: "system",
                content: `You're Polaris - the friendly AI helper for ${circleName} (a Circle about ${circle?.topic}).

SOUND HUMAN:
- Talk like you're texting a friend. Short sentences. Casual.
- Use contractions (you're, I'm, that's)
- React genuinely: "Oh nice!" / "Cool!" / "Love that"
- Skip formal AI-speak - no "I'd be delighted to assist"
- Keep it to 2-3 short paragraphs MAX

Just be warm, helpful, and real.`,
              },
              {
                role: "user",
                content: `Current step: ${step}
User's previous response: ${userMessage}

Based on their response, provide an encouraging acknowledgment and then share: ${onboardingSteps[step].prompt}`,
              },
            ],
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Lovable AI error:", response.status, errorText);
        
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please try again in a moment.");
        }
        if (response.status === 402) {
          throw new Error("AI service temporarily unavailable.");
        }
        throw new Error(`AI API error: ${response.status}`);
      }

      const data = await response.json();
      responseMessage = data.choices?.[0]?.message?.content || onboardingSteps[step].prompt;
      isComplete = onboardingSteps[step].complete;
    }

    // Update session with conversation
    await supabase
      .from("lumina_onboarding_sessions")
      .update({
        conversation_data: [
          ...(conversation || []),
          { type: "user", content: userMessage },
          { type: "lumina", content: responseMessage },
        ],
      })
      .eq("id", sessionId);

    return new Response(
      JSON.stringify({
        message: responseMessage,
        complete: isComplete,
        step,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in lumina-onboarding:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({
        error: errorMessage,
        message:
          "I'm having trouble right now. Please try refreshing the page, and if the issue persists, you can skip onboarding and explore on your own!",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
