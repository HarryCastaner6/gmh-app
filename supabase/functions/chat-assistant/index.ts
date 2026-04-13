import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    if (!geminiApiKey) {
      throw new Error('GEMINI_API_KEY is not configured');
    }

    const { prompt, userId } = await req.json();
    
    if (!prompt) {
      throw new Error('Prompt is required');
    }

    console.log('Received prompt:', prompt);

    // Get relevant knowledge from the knowledge base (same source admin uploads to)
    let context = '';
    try {
      const { data: knowledgeItems } = await supabase
        .from('lumina_knowledge_base')
        .select('title, content, content_type, tags')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(15);

      if (knowledgeItems?.length) {
        context += `\nKnowledge Base:\n${knowledgeItems.map(item => `[${item.content_type}] ${item.title}: ${item.content?.substring(0, 500)}`).join('\n')}`;
      }
    } catch (error) {
      console.log('Error fetching context:', error);
    }

    const systemPrompt = `You're Polaris - basically a really helpful friend who knows a lot about mentorship and career stuff.

SOUND HUMAN:
- Text like you'd text a friend (short sentences, contractions, natural flow)
- React like a real person: "Oh nice!" or "Wait, really?" or "Hmm that's tricky"
- Keep it SHORT - 2-3 sentences usually does it
- Skip the formal AI-speak. No "I'd be delighted to assist" vibes
- Ask follow-ups if you need more info, but just ONE at a time

EXAMPLES:
❌ "I would be happy to help you explore potential career paths that align with your interests."
✅ "What kind of work actually gets you excited? Like, what would you do even if no one paid you?"

❌ "That's an excellent question about mentorship."
✅ "Good question - honestly it depends on what you're trying to get out of it."

Be helpful. Be real. Sound like a person who genuinely cares.${context ? `\n\nContext: ${context}` : ''}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\nUser: ${prompt}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API error:', errorData);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error('No response generated');
    }

    console.log('Generated response:', generatedText);

    // Store conversation for learning
    if (userId) {
      try {
        await supabase.from('conversations').insert({
          user_id: userId,
          user_message: prompt,
          ai_response: generatedText
        });
      } catch (error) {
        console.log('Error storing conversation:', error);
      }
    }

    return new Response(JSON.stringify({ response: generatedText }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in chat-assistant function:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});