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
    const { userId, messages, generateProfile, quickData } = await req.json();

    const lovableApiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!lovableApiKey) {
      throw new Error("LOVABLE_API_KEY is not set");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // FAST PATH: Quick data from fixed-step flow
    if (generateProfile && quickData) {
      console.log("Fast path: generating from quickData", quickData);

      // Generate bio and tags in a single AI call
      const { data: categories } = await supabase
        .from('smart_categories')
        .select('name, description')
        .eq('is_active', true);

      const categoryList = categories?.map(c => `${c.name}: ${c.description}`).join('\n') || '';

      const combinedResponse = await fetch(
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
                content: `You are Polaris, creating Finder profiles for Find Your Mentor (FYM). On FYM, everyone is a "Finder" first - someone on a growth journey seeking mentors, peers, or new skills.

Generate BOTH a bio AND smart tags in one response.

FINDER INFO:
- Phone: ${quickData.phone || 'not provided'}
- City: ${quickData.city || 'not provided'}
- Country: ${quickData.country || 'not provided'}
- Profession/Job Title: ${quickData.profession || 'not provided'}
- What they do specifically: ${quickData.specialty || 'not provided'}
- Growth Goals: ${quickData.goals || 'not provided'}

CATEGORIES FOR TAGS:
${categoryList}

Return ONLY valid JSON (no markdown):
{
  "bio": "A compelling 2-3 sentence bio in first person that highlights their profession, what they specifically do, and what growth they're seeking. Make it personable and aspirational.",
  "expertise_areas": ["2-3 relevant expertise areas"],
  "goals": ["1-2 growth goals based on what they're looking for"],
  "experience_level": "beginner|intermediate|advanced|expert",
  "looking_for": "mentor|peer|mentee|networking",
  "preferred_topics": ["2-3 relevant topics"],
  "tags": [
    {"name": "lowercase 1-3 word tag", "category": "Category Name", "confidence": 0.85}
  ]
}

Generate 4-8 relevant tags for matching this Finder with the right mentors and communities. Focus on their profession, specialty, skills, and growth goals.`,
              },
              {
                role: "user",
                content: `Create a profile for someone who is a ${quickData.profession} based in ${quickData.city}, ${quickData.country}. 
                
They specifically work on: ${quickData.specialty || quickData.profession}

They are looking for: ${quickData.goals}`,
              },
            ],
          }),
        }
      );

      if (!combinedResponse.ok) {
        throw new Error("Failed to generate profile data");
      }

      const combinedData = await combinedResponse.json();
      let responseText = combinedData.choices?.[0]?.message?.content || "{}";
      responseText = responseText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      try {
        const profileData = JSON.parse(responseText);
        const tags = profileData.tags || [];

        // Store tags in database
        const generatedTags: Array<{ id?: string; name: string; category: string; confidence: number }> = [];

        if (userId && tags.length > 0) {
          for (const tag of tags) {
            const normalizedName = tag.name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '');

            // Find category ID
            const { data: categoryData } = await supabase
              .from('smart_categories')
              .select('id')
              .eq('name', tag.category)
              .single();

            // Upsert the tag
            const { data: tagRecord } = await supabase
              .from('smart_tags')
              .upsert(
                {
                  name: normalizedName,
                  normalized_name: normalizedName.replace(/\s+/g, ''),
                  category_id: categoryData?.id || null,
                },
                { onConflict: 'name', ignoreDuplicates: false }
              )
              .select('id, name')
              .single();

            if (tagRecord) {
              // Associate tag with profile
              await supabase
                .from('profile_tags')
                .upsert(
                  {
                    profile_id: userId,
                    tag_id: tagRecord.id,
                    confidence: tag.confidence || 0.8,
                    is_user_selected: false,
                  },
                  { onConflict: 'profile_id,tag_id' }
                );

              generatedTags.push({
                id: tagRecord.id,
                name: normalizedName,
                category: tag.category,
                confidence: tag.confidence || 0.8,
              });
            }
          }
        }

        console.log(`Generated ${generatedTags.length} smart tags for profile ${userId}`);

        return new Response(
          JSON.stringify({
            success: true,
            profileData: {
              bio: profileData.bio || "",
              phone: quickData.phone || null,
              city: quickData.city || null,
              country: quickData.country || null,
              expertise_areas: profileData.expertise_areas || [],
              goals: profileData.goals || [],
              experience_level: profileData.experience_level || "intermediate",
              looking_for: profileData.looking_for || "mentor",
              preferred_topics: profileData.preferred_topics || [],
            },
            generatedTags,
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (parseError) {
        console.error("JSON parse error:", parseError, "Raw:", responseText);
        return new Response(
          JSON.stringify({
            success: false,
            error: "Failed to parse profile data",
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // LEGACY PATH: From conversation messages (kept for backwards compatibility)
    if (generateProfile && messages && messages.length > 0) {
      const extractionResponse = await fetch(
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
                content: `You are an AI that extracts profile information from conversations. Based on the conversation, extract the following and return ONLY valid JSON:
{
  "bio": "A 1-2 sentence professional bio written in first person",
  "phone": "Phone number if provided, or null",
  "city": "City name if provided, or null",
  "country": "Country code (us, ca, uk, au, de, fr, other) if provided, or null",
  "expertise_areas": ["array of 2-3 areas of expertise or interests"],
  "goals": ["array of 1-2 goals or what they're looking for"],
  "experience_level": "beginner|intermediate|advanced|expert",
  "looking_for": "mentor|peer|mentee|networking",
  "preferred_topics": ["array of topics they're interested in"]
}

If information is not available, use null for strings and empty arrays for arrays. Always return valid JSON.`,
              },
              {
                role: "user",
                content: `Extract profile information from this conversation:\n\n${messages
                  .map((m: any) => `${m.role}: ${m.content}`)
                  .join("\n")}`,
              },
            ],
          }),
        }
      );

      if (!extractionResponse.ok) {
        throw new Error("Failed to extract profile data");
      }

      const extractionData = await extractionResponse.json();
      let extractedText =
        extractionData.choices?.[0]?.message?.content || "{}";

      extractedText = extractedText.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

      try {
        const profileData = JSON.parse(extractedText);

        // Generate smart tags
        const tagText = `
          Bio: ${profileData.bio || ''}
          Expertise: ${(profileData.expertise_areas || []).join(', ')}
          Goals: ${(profileData.goals || []).join(', ')}
          Looking for: ${profileData.looking_for || 'mentor'}
          Topics: ${(profileData.preferred_topics || []).join(', ')}
        `;

        const { data: categories } = await supabase
          .from('smart_categories')
          .select('name, description')
          .eq('is_active', true);

        const categoryList = categories?.map(c => `${c.name}: ${c.description}`).join('\n') || '';

        const tagResponse = await fetch(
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
                  content: `You are an AI that generates SmartTags for user profiles on a mentorship platform.

CATEGORIES:
${categoryList}

RULES:
1. Generate 4-8 relevant tags based on the profile
2. Each tag should be 1-3 words, lowercase
3. Assign each tag to the most appropriate category
4. Provide confidence score (0.7-1.0)
5. Focus on skills, interests, goals, and expertise

Return ONLY a valid JSON array:
[{"name": "leadership", "category": "Career & Business", "confidence": 0.95}]`,
                },
                {
                  role: "user",
                  content: `Generate SmartTags for this profile:\n\n${tagText}`,
                },
              ],
            }),
          }
        );

        let generatedTags: Array<{ id?: string; name: string; category: string; confidence: number }> = [];

        if (tagResponse.ok) {
          const tagData = await tagResponse.json();
          let tagTextResponse = tagData.choices?.[0]?.message?.content || "[]";
          tagTextResponse = tagTextResponse.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();

          try {
            const jsonMatch = tagTextResponse.match(/\[[\s\S]*\]/);
            if (jsonMatch) {
              const parsedTags = JSON.parse(jsonMatch[0]);

              if (userId) {
                for (const tag of parsedTags) {
                  const normalizedName = tag.name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '');

                  const { data: categoryData } = await supabase
                    .from('smart_categories')
                    .select('id')
                    .eq('name', tag.category)
                    .single();

                  const { data: tagRecord } = await supabase
                    .from('smart_tags')
                    .upsert(
                      {
                        name: normalizedName,
                        normalized_name: normalizedName.replace(/\s+/g, ''),
                        category_id: categoryData?.id || null,
                      },
                      { onConflict: 'name', ignoreDuplicates: false }
                    )
                    .select('id, name')
                    .single();

                  if (tagRecord) {
                    await supabase
                      .from('profile_tags')
                      .upsert(
                        {
                          profile_id: userId,
                          tag_id: tagRecord.id,
                          confidence: tag.confidence || 0.8,
                          is_user_selected: false,
                        },
                        { onConflict: 'profile_id,tag_id' }
                      );

                    generatedTags.push({
                      id: tagRecord.id,
                      name: normalizedName,
                      category: tag.category,
                      confidence: tag.confidence || 0.8,
                    });
                  }
                }
              } else {
                generatedTags = parsedTags;
              }
            }
          } catch (tagParseError) {
            console.error("Failed to parse tags:", tagParseError);
          }
        }

        console.log(`Generated ${generatedTags.length} smart tags for profile ${userId}`);

        return new Response(
          JSON.stringify({
            success: true,
            profileData: {
              bio: profileData.bio || "",
              phone: profileData.phone || null,
              city: profileData.city || null,
              country: profileData.country || null,
              expertise_areas: profileData.expertise_areas || [],
              goals: profileData.goals || [],
              experience_level: profileData.experience_level || "intermediate",
              looking_for: profileData.looking_for || "mentor",
              preferred_topics: profileData.preferred_topics || [],
            },
            generatedTags,
          }),
          {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      } catch (parseError) {
        console.error("JSON parse error:", parseError, "Raw:", extractedText);
        return new Response(
          JSON.stringify({
            success: false,
            error: "Failed to parse profile data",
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
    }

    // Regular chat interaction (legacy - no longer used in fast flow)
    const systemPrompt = `You are Polaris, the AI guide for Find Your Mentor (FYM). You're helping someone set up their Finder profile.

PLATFORM PHILOSOPHY: On FYM, everyone is a "Finder" first - we believe growth is lifelong. Your profile helps us connect you with the right mentors and communities.

BE FAST AND FRIENDLY. Collect this info quickly:
1. Phone number (for account recovery)
2. Location (city & country)  
3. What they do professionally
4. What they're looking for (mentor guidance, peer connections, networking)

Keep responses to 1-2 sentences. When ready: "[READY_TO_GENERATE]"`;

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
            { role: "system", content: systemPrompt },
            ...messages,
          ],
          stream: true,
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          {
            status: 429,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service temporarily unavailable." }),
          {
            status: 402,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }
      throw new Error(`AI API error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Error in profile-onboarding-ai:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
