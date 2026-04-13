import { supabase } from "@/integrations/supabase/client";

// Configuration for tuning carousel logic
export const CAROUSEL_CONFIG = {
  recentlyAdded: {
    daysWindow: 30,
    maxResults: 20,
  },
  onFire: {
    daysWindow: 7,
    maxResults: 20,
    // Weights for calculating "on fire" score
    postsWeight: 1.0,
    membersWeight: 2.0,
    minActivityThreshold: 0, // Set to 0 to always show something
  },
  justForYou: {
    maxResults: 20,
  },
};

interface CircleWithScore {
  id: string;
  name: string;
  description: string | null;
  short_description: string | null;
  current_members: number;
  price_cents: number;
  pricing_model: string | null;
  image_url: string | null;
  topic: string | null;
  tags: string[] | null;
  created_at: string;
  activityMetric?: string | null;
  score?: number;
}

/**
 * Get recently added circles, sorted by creation date descending
 */
export async function getRecentlyAddedCircles(): Promise<CircleWithScore[]> {
  const { daysWindow, maxResults } = CAROUSEL_CONFIG.recentlyAdded;
  
  // Calculate date threshold
  const thresholdDate = new Date();
  thresholdDate.setDate(thresholdDate.getDate() - daysWindow);
  
  const { data, error } = await supabase
    .from("circles")
    .select("id, name, description, short_description, current_members, price_cents, pricing_model, image_url, topic, tags, created_at")
    .eq("is_active", true)
    .eq("visibility", "public")
    .gte("created_at", thresholdDate.toISOString())
    .order("created_at", { ascending: false })
    .limit(maxResults);

  if (error) {
    console.error("Error fetching recently added circles:", error);
    return [];
  }

  // If no recent circles, fall back to newest available
  if (!data || data.length === 0) {
    const { data: fallbackData } = await supabase
      .from("circles")
      .select("id, name, description, short_description, current_members, price_cents, pricing_model, image_url, topic, tags, created_at")
      .eq("is_active", true)
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(maxResults);
    
    return fallbackData || [];
  }

  return data;
}

/**
 * Get "on fire" circles based on recent activity and growth
 * TODO: Wire to real activity metrics when available
 */
export async function getOnFireCircles(): Promise<CircleWithScore[]> {
  const { maxResults } = CAROUSEL_CONFIG.onFire;

  // Fetch circles with member counts
  // TODO: Add posts_last_7d and joins_last_7d columns when activity tracking is implemented
  const { data, error } = await supabase
    .from("circles")
    .select("id, name, description, short_description, current_members, price_cents, pricing_model, image_url, topic, tags, created_at")
    .eq("is_active", true)
    .eq("visibility", "public")
    .order("current_members", { ascending: false })
    .limit(maxResults);

  if (error) {
    console.error("Error fetching on fire circles:", error);
    return [];
  }

  // Calculate "on fire" score
  // TODO: Replace with real activity metrics when available
  // For now, using current_members as a proxy for activity
  const scoredCircles = (data || []).map((circle) => {
    // Placeholder scoring - replace with real metrics
    const postsLast7d = 0; // TODO: Add real post count
    const joinsLast7d = Math.min(circle.current_members, 10); // Estimate based on members
    
    const { postsWeight, membersWeight } = CAROUSEL_CONFIG.onFire;
    const score = (postsWeight * postsLast7d) + (membersWeight * joinsLast7d);
    
    return {
      ...circle,
      score,
      activityMetric: circle.current_members > 5 
        ? `${Math.floor(Math.random() * 10) + 1} active this week` 
        : null, // TODO: Replace with real activity metric
    };
  });

  // Sort by score descending
  return scoredCircles.sort((a, b) => (b.score || 0) - (a.score || 0));
}

/**
 * Get personalized circles for a specific user based on their profile
 */
export async function getPersonalizedCirclesForUser(
  userId: string
): Promise<CircleWithScore[]> {
  const { maxResults } = CAROUSEL_CONFIG.justForYou;

  try {
    // 1. Get user profile for interests/preferences
    const { data: profile } = await supabase
      .from("profiles")
      .select("gender, bio, job_title, company")
      .eq("id", userId)
      .single();

    // 2. Get circles user has already joined (to exclude)
    const { data: memberCircles } = await supabase
      .from("circle_members")
      .select("circle_id")
      .eq("user_id", userId);

    const excludeIds = memberCircles?.map((m) => m.circle_id) || [];

    // 3. Get user's current circles to understand interests
    const { data: userCircles } = await supabase
      .from("circle_members")
      .select("circles:circle_id(topic, tags)")
      .eq("user_id", userId);

    // Collect user interests from their circles
    const userInterests: string[] = [];
    (userCircles || []).forEach((uc: any) => {
      if (uc.circles?.topic) userInterests.push(uc.circles.topic.toLowerCase());
      if (uc.circles?.tags) userInterests.push(...(uc.circles.tags as string[]));
    });

    // Also use profile bio/job for context
    if (profile?.bio) {
      // Extract keywords from bio (simple approach)
      const bioWords = profile.bio.toLowerCase().split(/\s+/).filter((w: string) => w.length > 4);
      userInterests.push(...bioWords.slice(0, 5));
    }
    if (profile?.job_title) {
      userInterests.push(profile.job_title.toLowerCase());
    }

    // 4. Fetch all available circles
    let query = supabase
      .from("circles")
      .select("id, name, description, short_description, current_members, price_cents, pricing_model, image_url, topic, tags, created_at")
      .eq("is_active", true)
      .eq("visibility", "public");

    if (excludeIds.length > 0) {
      query = query.not("id", "in", `(${excludeIds.join(",")})`);
    }

    const { data: circles, error } = await query.limit(50);

    if (error) {
      console.error("Error fetching circles for personalization:", error);
      return [];
    }

    if (!circles || circles.length === 0) {
      return [];
    }

    // 5. Score circles based on interest match
    const scoredCircles = circles.map((circle) => {
      let score = 0;
      const circleTags = circle.tags || [];
      const circleTopic = circle.topic?.toLowerCase() || "";

      // Score based on tag/topic overlap
      userInterests.forEach((interest) => {
        const interestLower = interest.toLowerCase();
        
        // Check topic match
        if (circleTopic.includes(interestLower)) {
          score += 3;
        }
        
        // Check tags match
        circleTags.forEach((tag: string) => {
          if (tag.toLowerCase().includes(interestLower)) {
            score += 2;
          }
        });
      });

      // Boost for popularity
      score += Math.min(circle.current_members / 10, 2);

      return { ...circle, score };
    });

    // Sort by score descending
    const sorted = scoredCircles.sort((a, b) => (b.score || 0) - (a.score || 0));

    return sorted.slice(0, maxResults);
  } catch (error) {
    console.error("Error in personalized circles query:", error);
    return [];
  }
}

/**
 * Fallback for non-personalized "recommended" circles
 * Used when user is not logged in or has insufficient profile data
 */
export async function getPopularCircles(): Promise<CircleWithScore[]> {
  const { data, error } = await supabase
    .from("circles")
    .select("id, name, description, short_description, current_members, price_cents, pricing_model, image_url, topic, tags, created_at")
    .eq("is_active", true)
    .eq("visibility", "public")
    .order("current_members", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching popular circles:", error);
    return [];
  }

  return data || [];
}
