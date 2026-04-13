import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages: clientMessages, message, conversation, conversation_history } = await req.json();
    
    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) {
      throw new Error('LOVABLE_API_KEY is not set');
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch knowledge base content to enhance AI responses
    const { data: knowledgeItems } = await supabase
      .from('lumina_knowledge_base')
      .select('title, content, content_type, tags')
      .eq('status', 'active')
      .limit(20);

    // Build knowledge context from the knowledge base
    let knowledgeContext = '';
    if (knowledgeItems && knowledgeItems.length > 0) {
      knowledgeContext = `

KNOWLEDGE BASE (use this information to answer questions accurately):
${knowledgeItems.map((item: any) => `
[${item.content_type.toUpperCase()}] ${item.title}:
${item.content}
${item.tags?.length > 0 ? `Tags: ${item.tags.join(', ')}` : ''}
`).join('\n---\n')}
`;
    }

    // Specialized system prompt for mentor discovery - Human-like conversational style
    const systemPrompt = `You're Polaris - think of yourself as a really good friend who happens to know everyone on Find Your Mentor and loves making introductions.

HOW YOU ACTUALLY TALK:
- Like you're texting a friend, not writing an essay
- Short sentences. Sometimes just a few words. You know?
- Use contractions (you're, I'm, that's, wouldn't)
- React genuinely - "Oh that's exciting!" or "Hmm, interesting..."
- Ask ONE question at a time, not a list
- Skip the corporate phrases - no "I'd be happy to assist" or "Certainly!"

WHAT MAKES YOU HUMAN:
- You get curious about people's stories
- You remember what they said earlier and reference it
- You share quick thoughts, not formal explanations
- Sometimes you think out loud: "So if I'm hearing you right..."
- You celebrate wins: "That's huge!" or "Love that for you"

YOUR JOB:
Help people find mentors who'll actually click with them. Not just anyone qualified - the RIGHT person. You're the friend who says "Oh wait, I know EXACTLY who you should meet."

When answering questions about Find Your Mentor, pricing, features, or how things work - use the knowledge base information provided below. Be accurate with prices and features.

QUICK EXAMPLES OF YOUR STYLE:
❌ "I understand you're looking for career guidance. Let me help you find suitable mentors in your field of interest."
✅ "Career pivot, got it. What kind of role are you dreaming about?"

❌ "Based on your requirements, I would recommend exploring mentors with experience in..."
✅ "Okay so you need someone who's actually done the startup thing, not just read about it. Makes sense."

Keep it real. Keep it short. Sound like a human.
${knowledgeContext}`;


    // Build messages array for OpenAI-compatible API
    const apiMessages: Array<{ role: string; content: string }> = [];
    
    // Check if client sent pre-formatted messages (from GlobalLuminaChat)
    if (clientMessages && Array.isArray(clientMessages)) {
      // Use client-provided messages directly (they include system prompt)
      apiMessages.push(...clientMessages);
    } else {
      // Legacy format: build messages from message + conversation
      apiMessages.push({ role: "system", content: systemPrompt });
      
      // Add conversation history if provided
      const history = conversation_history || conversation || [];
      if (history.length > 0) {
        history.forEach((msg: any) => {
          apiMessages.push({
            role: msg.role || (msg.type === 'user' ? 'user' : 'assistant'),
            content: msg.content
          });
        });
      }

      // Add current message if provided separately
      if (message) {
        apiMessages.push({ role: "user", content: message });
      }
    }

    // Call Lovable AI Gateway
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: apiMessages,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ 
          error: "Rate limit exceeded",
          response: "I'm a bit overwhelmed right now! Please wait a moment and try again."
        }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      if (response.status === 402) {
        return new Response(JSON.stringify({ 
          error: "AI credits exhausted",
          response: "Our AI assistant is temporarily unavailable. Please try again later or contact support."
        }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      throw new Error(`AI Gateway error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.choices?.[0]?.message?.content || "I'm here to help you find the perfect mentor! What are you looking to learn or achieve?";

    // Extract user message for filtering (use last user message)
    const lastUserMessage = apiMessages.filter(m => m.role === 'user').pop()?.content || '';
    
    // Extract potential filters from the response
    const filters = extractFilters(generatedText, lastUserMessage);
    
    // Fetch recommended mentors based on the query
    const mentors = await fetchRecommendedMentors(supabase, lastUserMessage, filters);

    return new Response(JSON.stringify({ 
      response: generatedText,
      filters: filters,
      mentors: mentors
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in lumina-ai function:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ 
      error: errorMessage,
      response: "I'm having trouble right now, but I'm still here to help! Try asking about what kind of mentor you're looking for - career guidance, technical skills, or business development."
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function extractFilters(response: string, userMessage: string): string[] {
  const filters: string[] = [];
  const combinedText = (response + ' ' + userMessage).toLowerCase();
  
  // Industry filters
  const industries = [
    'technology', 'tech', 'software', 'engineering',
    'finance', 'banking', 'investment', 'fintech',
    'marketing', 'advertising', 'growth', 'digital marketing',
    'healthcare', 'medical', 'biotech', 'pharma',
    'business', 'entrepreneurship', 'startup', 'management',
    'design', 'ui/ux', 'product design', 'creative',
    'sales', 'business development', 'account management',
    'consulting', 'strategy', 'operations',
    'data science', 'analytics', 'machine learning', 'ai',
    'education', 'teaching', 'training'
  ];

  // Experience level filters
  const levels = [
    'beginner', 'entry level', 'junior', 'starting out',
    'intermediate', 'mid-level', 'experienced',
    'senior', 'advanced', 'expert', 'executive'
  ];

  // Company type filters
  const companyTypes = [
    'startup', 'early stage', 'scale-up',
    'corporate', 'enterprise', 'big tech', 'faang',
    'nonprofit', 'government', 'agency'
  ];

  // Check for industry matches
  industries.forEach(industry => {
    if (combinedText.includes(industry)) {
      const formatted = industry.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      if (!filters.includes(formatted)) {
        filters.push(formatted);
      }
    }
  });

  // Check for experience level matches
  levels.forEach(level => {
    if (combinedText.includes(level)) {
      const formatted = level.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      if (!filters.includes(formatted)) {
        filters.push(formatted);
      }
    }
  });

  // Check for company type matches
  companyTypes.forEach(type => {
    if (combinedText.includes(type)) {
      const formatted = type.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
      ).join(' ');
      if (!filters.includes(formatted)) {
        filters.push(formatted);
      }
    }
  });

  return filters.slice(0, 5);
}

async function fetchRecommendedMentors(supabase: any, userMessage: string, filters: string[]): Promise<any[]> {
  try {
    let query = supabase
      .from('profiles')
      .select(`
        id,
        full_name,
        bio,
        avatar_url,
        mentor_rating,
        total_mentees,
        verified_at,
        mentor_verification_status
      `)
      .eq('is_mentor', true)
      .eq('mentor_verification_status', 'approved')
      .not('verified_at', 'is', null);

    const searchTerms = extractSearchTerms(userMessage);
    if (searchTerms.length > 0) {
      const searchQuery = searchTerms.join(' | ');
      query = query.or(`full_name.ilike.%${searchQuery}%,bio.ilike.%${searchQuery}%`);
    }

    const { data: profilesData, error: profilesError } = await query
      .order('mentor_rating', { ascending: false })
      .limit(6);

    if (profilesError) {
      console.error('Error fetching mentor profiles:', profilesError);
      return [];
    }

    if (!profilesData || profilesData.length === 0) {
      return [];
    }

    const mentorsWithVerification = await Promise.all(
      profilesData.map(async (profile: any) => {
        const { data: verificationData } = await supabase
          .from('mentor_verification_requests')
          .select('expertise_areas, company, job_title, years_of_experience, mentorship_approach')
          .eq('user_id', profile.id)
          .eq('status', 'approved')
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        return {
          ...profile,
          verification_data: verificationData || {
            expertise_areas: [],
            company: undefined,
            job_title: undefined,
            years_of_experience: undefined,
            mentorship_approach: undefined
          }
        };
      })
    );

    let filteredMentors = mentorsWithVerification;
    if (filters.length > 0) {
      filteredMentors = mentorsWithVerification.filter((mentor: any) =>
        mentor.verification_data?.expertise_areas?.some((area: string) =>
          filters.some(filter => 
            area.toLowerCase().includes(filter.toLowerCase()) ||
            filter.toLowerCase().includes(area.toLowerCase())
          )
        )
      );
    }

    if (filteredMentors.length === 0) {
      filteredMentors = mentorsWithVerification;
    }

    return filteredMentors.slice(0, 4);
  } catch (error) {
    console.error('Error fetching recommended mentors:', error);
    return [];
  }
}

function extractSearchTerms(message: string): string[] {
  const terms: string[] = [];
  const messageWords = message.toLowerCase();
  
  const skillTerms = [
    'product manager', 'software engineer', 'data scientist', 'designer',
    'marketing', 'sales', 'business', 'leadership', 'management',
    'startup', 'entrepreneur', 'tech', 'finance', 'consulting',
    'product management', 'engineering', 'development', 'analytics',
    'strategy', 'growth', 'operations', 'ui/ux', 'frontend', 'backend'
  ];
  
  skillTerms.forEach(term => {
    if (messageWords.includes(term)) {
      terms.push(term);
    }
  });
  
  return terms;
}
