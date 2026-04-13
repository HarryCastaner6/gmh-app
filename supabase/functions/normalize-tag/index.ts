import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { tagName, categoryHint } = await req.json();

    if (!tagName || tagName.trim().length < 2) {
      return new Response(
        JSON.stringify({ error: 'Tag name must be at least 2 characters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Normalize the input
    const normalizedInput = tagName.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '');
    const normalizedKey = normalizedInput.replace(/[^a-z0-9]/g, '');

    // Check for existing exact match
    const { data: exactMatch } = await supabase
      .from('smart_tags')
      .select('id, name, normalized_name, category_id')
      .eq('normalized_name', normalizedKey)
      .single();

    if (exactMatch) {
      // Get category name
      const { data: category } = await supabase
        .from('smart_categories')
        .select('name')
        .eq('id', exactMatch.category_id)
        .single();

      return new Response(
        JSON.stringify({
          tag: {
            id: exactMatch.id,
            name: exactMatch.name,
            category: category?.name || 'Uncategorized',
            isNew: false,
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check for similar tags (fuzzy match)
    const { data: similarTags } = await supabase
      .from('smart_tags')
      .select('id, name, normalized_name, category_id, usage_count')
      .order('usage_count', { ascending: false })
      .limit(50);

    // Simple similarity check
    const similar = similarTags?.find(t => {
      const similarity = calculateSimilarity(normalizedKey, t.normalized_name);
      return similarity > 0.8;
    });

    if (similar) {
      const { data: category } = await supabase
        .from('smart_categories')
        .select('name')
        .eq('id', similar.category_id)
        .single();

      return new Response(
        JSON.stringify({
          tag: {
            id: similar.id,
            name: similar.name,
            category: category?.name || 'Uncategorized',
            isNew: false,
            suggestion: `Did you mean "${similar.name}"?`
          }
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create new tag
    let categoryId = null;
    if (categoryHint) {
      const { data: categoryData } = await supabase
        .from('smart_categories')
        .select('id')
        .eq('name', categoryHint)
        .single();
      categoryId = categoryData?.id;
    }

    const { data: newTag, error } = await supabase
      .from('smart_tags')
      .insert({
        name: normalizedInput,
        normalized_name: normalizedKey,
        category_id: categoryId,
        usage_count: 1,
      })
      .select('id, name')
      .single();

    if (error) {
      console.error('Failed to create tag:', error);
      return new Response(
        JSON.stringify({ error: 'Failed to create tag' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        tag: {
          id: newTag.id,
          name: newTag.name,
          category: categoryHint || 'Uncategorized',
          isNew: true,
        }
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error normalizing tag:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to normalize tag' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

// Simple Levenshtein-based similarity
function calculateSimilarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  
  if (longer.length === 0) return 1.0;
  
  const costs: number[] = [];
  for (let i = 0; i <= shorter.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= longer.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (shorter.charAt(i - 1) !== longer.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[longer.length] = lastValue;
  }
  
  return (longer.length - costs[longer.length]) / longer.length;
}
