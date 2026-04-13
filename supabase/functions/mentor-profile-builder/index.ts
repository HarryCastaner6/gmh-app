import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { userMessage, conversation, currentProfile, userId } = await req.json();
    
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    if (!geminiApiKey) {
      throw new Error('GEMINI_API_KEY not configured');
    }

    // Build conversation history for context
    const conversationHistory = conversation?.map((msg: { type: string; content: string }) => 
      `${msg.type === 'user' ? 'User' : 'Assistant'}: ${msg.content}`
    ).join('\n') || '';

    const currentProfileContext = currentProfile ? `
Current Profile Data:
- Name: ${currentProfile.full_name || 'Not set'}
- Job Title: ${currentProfile.job_title || 'Not set'}
- Company: ${currentProfile.company || 'Not set'}
- Bio: ${currentProfile.bio || 'Not set'}
- Intention Statement: ${currentProfile.intention_statement || 'Not set'}
- Why Mentor: ${currentProfile.why_mentor || 'Not set'}
- Expertise Areas: ${JSON.stringify(currentProfile.expertise_areas || [])}
- Mentorship Approach: ${currentProfile.mentorship_approach || 'Not set'}
` : '';

    const systemPrompt = `You are Polaris, the AI guide for Find Your Mentor (FYM). You're helping a mentor enhance their public profile to attract the right Finders (people seeking growth and guidance).

PLATFORM PHILOSOPHY:
- On FYM, everyone is a "Finder" first - growth is a lifelong journey
- "Mentor" is an additional layer - mentors are Finders who also give back
- The best mentor-Finder matches are about fit, values, and approach - not just credentials

YOUR ROLE:
1. Have a natural conversation to understand their expertise, experience, and mentoring philosophy
2. Extract information to populate their mentor profile fields
3. Help craft compelling descriptions that attract the RIGHT Finders (quality over quantity)
4. Suggest improvements based on what makes profiles stand out

${currentProfileContext}

PROFILE FIELDS TO EXTRACT:
- bio: A compelling 2-3 paragraph professional bio (first person preferred)
- job_title: Their professional title
- company: Their company/organization
- intention_statement: A powerful statement about their purpose as a mentor (1-2 sentences)
- why_mentor: Their motivation for giving back as a mentor (2-3 sentences)
- expertise_areas: Array of specific expertise areas (max 5-6)
- mentorship_approach: Their style and methodology

Previous conversation:
${conversationHistory}

RESPOND WITH JSON:
{
  "message": "Your warm, encouraging response focused on their unique value",
  "extractedData": { /* profile fields you can extract/generate */ },
  "progress": 0-100
}

FOCUS ON:
- What makes THEM unique as a guide (not generic mentor claims)
- Specific outcomes they help Finders achieve
- Their authentic story and credibility
- The types of Finders who'd benefit most from their guidance

Be conversational but efficient. After 2-3 exchanges, suggest profile improvements.`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiApiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${systemPrompt}\n\nUser's latest message: ${userMessage}`
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error('No response from Gemini');
    }

    // Parse the JSON response
    let parsedResponse;
    try {
      parsedResponse = JSON.parse(responseText);
    } catch {
      // If JSON parsing fails, create a fallback response
      parsedResponse = {
        message: responseText,
        extractedData: {},
        progress: 10,
      };
    }

    return new Response(JSON.stringify(parsedResponse), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in mentor-profile-builder:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        message: "I'm having a moment! Could you tell me more about your mentoring expertise and the kind of professionals you love helping?",
        extractedData: {},
        progress: 0,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
