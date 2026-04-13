import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface TagGenerationRequest {
  text: string;
  entityType: 'profile' | 'circle' | 'content' | 'event';
  entityId?: string;
  existingTags?: string[];
}

interface GeneratedTag {
  name: string;
  category: string;
  confidence: number;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { text, entityType, entityId, existingTags = [] } = await req.json() as TagGenerationRequest;

    if (!text || text.trim().length < 10) {
      return new Response(
        JSON.stringify({ error: 'Text must be at least 10 characters', tags: [] }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');
    if (!lovableApiKey) {
      console.error('LOVABLE_API_KEY not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured', tags: [] }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch existing categories for context
    const { data: categories } = await supabase
      .from('smart_categories')
      .select('name, description')
      .eq('is_active', true);

    const categoryList = categories?.map(c => `${c.name}: ${c.description}`).join('\n') || '';

    // Fetch existing popular tags for normalization context
    const { data: popularTags } = await supabase
      .from('smart_tags')
      .select('name, normalized_name')
      .order('usage_count', { ascending: false })
      .limit(100);

    const existingTagNames = popularTags?.map(t => t.name).join(', ') || '';

    const systemPrompt = `You are Polaris, the AI for Find Your Mentor (FYM) - a mentorship platform where everyone is a "Finder" first (seeking growth) and some are also "Mentors" (giving back).

Your task: Generate relevant SmartTags from user descriptions to power matching between Finders and mentors.

CATEGORIES available:
${categoryList}

EXISTING POPULAR TAGS (prefer these when appropriate):
${existingTagNames}

RULES:
1. Generate 3-8 relevant tags based on the text
2. Each tag: 1-3 words, lowercase, no special characters
3. Assign each tag to the most appropriate category
4. Confidence score: 0.5-1.0 for each tag
5. Prefer existing tags when they match
6. Focus on: ${entityType === 'profile' ? 'skills, growth goals, interests, and expertise areas that help Finders connect with the right mentors' : entityType === 'circle' ? 'topics, learning outcomes, and community themes that attract the right Finders' : entityType === 'content' ? 'subject matter, skills taught, and target audience' : 'event type, topics covered, and target attendees'}

Return ONLY valid JSON: [{"name": "tag", "category": "Category", "confidence": 0.95}]`;

    const userPrompt = `Generate SmartTags for this ${entityType} description:\n\n"${text}"${existingTags.length > 0 ? `\n\nUser has already selected these tags (include if still relevant): ${existingTags.join(', ')}` : ''}`;

    console.log(`Generating tags for ${entityType}: ${text.substring(0, 100)}...`);

    // Call Lovable AI Gateway (Gemini) instead of direct Gemini API
    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limits exceeded, please try again later.', tags: [] }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required, please add funds to your Lovable AI workspace.', tags: [] }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ error: 'AI service error', tags: [] }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || '[]';
    
    // Parse the JSON from AI response
    let generatedTags: GeneratedTag[] = [];
    try {
      // Extract JSON array from response (handle markdown code blocks)
      const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        generatedTags = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', aiResponse, parseError);
      generatedTags = [];
    }

    // Normalize and validate tags
    const validTags = generatedTags
      .filter(tag => tag.name && tag.category && typeof tag.confidence === 'number')
      .map(tag => ({
        name: tag.name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').substring(0, 50),
        category: tag.category,
        confidence: Math.min(1, Math.max(0.5, tag.confidence)),
        normalized_name: tag.name.toLowerCase().trim().replace(/[^a-z0-9]/g, '')
      }))
      .filter(tag => tag.name.length >= 2);

    // Store new tags in database and get/create tag IDs
    const tagResults = [];
    for (const tag of validTags) {
      // Find category ID
      const { data: categoryData } = await supabase
        .from('smart_categories')
        .select('id')
        .eq('name', tag.category)
        .single();

      // Upsert the tag
      const { data: tagData, error: tagError } = await supabase
        .from('smart_tags')
        .upsert(
          {
            name: tag.name,
            normalized_name: tag.normalized_name,
            category_id: categoryData?.id || null,
          },
          { onConflict: 'name', ignoreDuplicates: false }
        )
        .select('id, name, category_id')
        .single();

        if (tagData) {
          // Increment usage count (best-effort)
          try {
            await supabase.rpc('increment_tag_usage', { tag_id: tagData.id });
          } catch (e) {
            // Non-blocking if RPC isn't present
            console.warn('increment_tag_usage RPC failed:', e);
          }

          tagResults.push({
          id: tagData.id,
          name: tag.name,
          category: tag.category,
          confidence: tag.confidence,
        });
      }
    }

    // If entityId provided, associate tags with entity
    if (entityId && tagResults.length > 0) {
      const tableName = `${entityType}_tags`;
      const idColumn = `${entityType === 'content' ? 'content' : entityType}_id`;
      
      // Map entity type to correct table/column
      const tableMap: Record<string, { table: string; column: string }> = {
        profile: { table: 'profile_tags', column: 'profile_id' },
        circle: { table: 'circle_tags', column: 'circle_id' },
        content: { table: 'content_tags', column: 'content_id' },
        event: { table: 'event_tags', column: 'event_id' },
      };

      const { table, column } = tableMap[entityType];

      for (const tag of tagResults) {
        try {
          const { error: linkErr } = await supabase
            .from(table)
            .upsert(
              {
                [column]: entityId,
                tag_id: tag.id,
                confidence: tag.confidence,
              },
              { onConflict: `${column},tag_id` }
            );

          if (linkErr) {
            console.error(`Failed to associate tag ${tag.name}:`, linkErr);
          }
        } catch (err) {
          console.error(`Failed to associate tag ${tag.name}:`, err);
        }
      }
    }

    console.log(`Generated ${tagResults.length} tags for ${entityType}`);

    return new Response(
      JSON.stringify({ 
        tags: tagResults,
        entityType,
        entityId 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error generating tags:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate tags', tags: [] }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
