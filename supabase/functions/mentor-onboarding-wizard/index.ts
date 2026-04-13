import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface MentorFormData {
  full_name: string;
  email: string;
  company: string;
  job_title: string;
  years_of_experience: string;
  expertise_areas: string[];
  linkedin_url: string;
  bio: string;
  why_mentor: string;
  availability: string;
  mentorship_approach: string;
  certifications: string;
  achievements: string;
  gender: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userMessage, conversation, currentFormData, userId } = await req.json();

    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY is not set");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user profile if available
    let userProfile = null;
    if (userId) {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, bio, email")
        .eq("id", userId)
        .single();
      userProfile = data;
    }

    // Build conversation history for context
    const conversationHistory = conversation?.map((msg: any) => ({
      role: msg.type === 'user' ? 'user' : 'assistant',
      content: msg.content
    })) || [];

    // Check which required fields are still missing
    const missingFields: string[] = [];
    if (!currentFormData?.full_name) missingFields.push('full_name');
    if (!currentFormData?.gender) missingFields.push('gender');
    if (!currentFormData?.email) missingFields.push('email');
    if (!currentFormData?.years_of_experience) missingFields.push('years_of_experience');
    if (!currentFormData?.expertise_areas?.length) missingFields.push('expertise_areas');
    if (!currentFormData?.why_mentor) missingFields.push('why_mentor');

    const systemPrompt = `You are Polaris, the AI guide for Find Your Mentor (FYM). You're helping someone become a mentor on our platform - which means they'll be a Finder (seeking growth) who ALSO gives back by mentoring others.

PLATFORM PHILOSOPHY:
- On FYM, everyone is a "Finder" first - we believe growth is lifelong
- "Mentor" is an additional layer - mentors are Finders who also help others
- This creates mutual growth, not hierarchy - even mentors have mentors!

YOUR MISSION: Complete their mentor application FAST (3-4 exchanges max) while making them feel welcomed into our community.

CURRENT FORM STATE:
${JSON.stringify(currentFormData, null, 2)}

MISSING REQUIRED FIELDS: ${missingFields.length > 0 ? missingFields.join(', ') : 'None - ready to submit!'}

USER PROFILE (if available):
${userProfile ? JSON.stringify(userProfile, null, 2) : 'Not logged in yet'}

CRITICAL RULES:
1. NEVER ask for confirmation like "How does that sound?" - just proceed
2. Extract MAXIMUM information from every response (name, gender, email, job, company, years, expertise - all at once)
3. **RE-PROMPT FOR MISSING REQUIRED FIELDS**: If gender or email is missing, ask again directly
4. NEVER move forward if gender OR email is missing - both are required
5. Progress should jump 25-30% per exchange minimum

FORM FIELDS TO COLLECT (prioritized):
- full_name (required): Their full name
- gender (required): MUST be exactly "male" or "female" - ask explicitly if not provided
- email (required): Their email address
- company: Current company/organization  
- job_title: Current job title/role
- years_of_experience (required): Map to "1-2", "3-5", "6-10", "11-15", or "16+"
- expertise_areas (required, array): Auto-detect from categories
- bio (required): Generate a compelling bio FOR them based on what they share
- why_mentor (required): Why they want to give back as a mentor
- availability: Default to "3-5 hours/week" if not mentioned
- mentorship_approach: Infer from their style

RESPONSE FORMAT:
{
  "message": "Your conversational response - ALWAYS ask the next question",
  "formUpdates": { "field_name": "extracted_value" },
  "progress": 0-100,
  "readyToSubmit": false
}

**CRITICAL - ALWAYS include in formUpdates when mentioned:**
- "male"/"I'm male" → "gender": "male"
- "female"/"I'm female" → "gender": "female"  
- email provided → "email": "their@email.com"

IDEAL FLOW (3-4 exchanges):
1. User intro → Extract name, gender, job, company, years. Ask for email + expertise + why mentor.
2. User responds → Extract remaining fields. Generate bio FOR them. If missing gender/email, ask again.
3. User confirms → Set readyToSubmit: true with natural confirmation.

BIO RULES: Write in FIRST PERSON ("I help...", "I mentor..."). Never mention gender. No markdown. 2-3 natural sentences focusing on their unique value and what they offer to Finders seeking guidance.

Keep messages SHORT (2-3 sentences). Be warm and welcoming to our community of growth-minded people.`;

    const messages = [
      { role: "system", content: systemPrompt },
      ...conversationHistory,
      { role: "user", content: userMessage }
    ];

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
          messages,
          response_format: { type: "json_object" }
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
    const aiContent = data.choices?.[0]?.message?.content;
    
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(aiContent);
    } catch (e) {
      // If JSON parsing fails, return a fallback response
      parsedResponse = {
        message: aiContent || "I'd love to help you become a mentor! Tell me about yourself - what do you do professionally and what expertise would you like to share?",
        formUpdates: {},
        progress: 0,
        readyToSubmit: false
      };
    }

    // Deterministic extraction fallback (don't rely solely on the model for critical fields)
    // NOTE: use word boundaries so "female" doesn't match "male".
    const msgLower = String(userMessage || "").toLowerCase();
    const mentionsFemale = /\bfemale\b/.test(msgLower);
    const mentionsMale = /\bmale\b/.test(msgLower);
    const detectedGender = mentionsFemale ? "female" : mentionsMale ? "male" : null;

    if (!parsedResponse.formUpdates || typeof parsedResponse.formUpdates !== 'object') {
      parsedResponse.formUpdates = {};
    }

    // Prefill gender if detected and not already set
    if (detectedGender && !parsedResponse.formUpdates.gender && !currentFormData?.gender) {
      parsedResponse.formUpdates.gender = detectedGender;
    }

    // SERVER-SIDE ENFORCEMENT: Override readyToSubmit if required fields are still missing
    // Merge AI's formUpdates with currentFormData to check the NEW state
    const mergedData = {
      ...currentFormData,
      ...(parsedResponse.formUpdates || {})
    };
    
    const stillMissing: string[] = [];
    if (!mergedData?.full_name) stillMissing.push('name');
    if (!mergedData?.gender) stillMissing.push('gender');
    if (!mergedData?.email) stillMissing.push('email');
    if (!mergedData?.years_of_experience) stillMissing.push('experience');
    if (!mergedData?.expertise_areas?.length) stillMissing.push('expertise');
    if (!mergedData?.why_mentor) stillMissing.push('motivation');

    // Never allow "ready" unless ALL required fields are present
    parsedResponse.readyToSubmit = stillMissing.length === 0;

    if (stillMissing.length > 0) {
      console.log(`[WIZARD] Not ready: still missing ${stillMissing.join(', ')}`);

      // Cap progress at 70% if we're missing fields
      if (typeof parsedResponse.progress === 'number' && parsedResponse.progress > 70) {
        parsedResponse.progress = 70;
      }

      // Append a direct question for what's still missing (if not already asked)
      const fieldLabels: Record<string, string> = {
        gender: 'your gender (male or female)',
        email: 'your email address',
        name: 'your full name',
        experience: 'your years of experience',
        expertise: 'your areas of expertise',
        motivation: 'why you want to mentor'
      };

      const missingList = stillMissing.map(f => fieldLabels[f] || f).join(' and ');
      const appendText = `\n\nBefore we can finalize, I just need ${missingList}. Could you share that with me?`;

      const responseMsgLower = String(parsedResponse.message || '').toLowerCase();
      const alreadyAsking = stillMissing.some(f => {
        if (f === 'gender') return responseMsgLower.includes('gender') || responseMsgLower.includes('male or female');
        if (f === 'email') return responseMsgLower.includes('email');
        if (f === 'name') return responseMsgLower.includes('name');
        return false;
      });

      if (!alreadyAsking) {
        parsedResponse.message = String(parsedResponse.message || '') + appendText;
      }
    }

    return new Response(
      JSON.stringify(parsedResponse),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in mentor-onboarding-wizard:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({
        error: errorMessage,
        message: "I'm having a moment - let me try again. Could you tell me about your professional background?",
        formUpdates: {},
        progress: 0,
        readyToSubmit: false
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
