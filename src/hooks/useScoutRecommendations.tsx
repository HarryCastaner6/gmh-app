import { useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface RecommendationParams {
  circleId: string;
  recommendationType: "circle" | "content" | "event" | "mentor";
  recommendedItemId: string;
  recommendedItemType: string;
  context?: string;
  explanation?: string; // "Why this was recommended" for transparency
}

export function useScoutRecommendations() {
  const { user } = useAuth();

  // Track when Scout makes a recommendation
  const trackRecommendation = useCallback(async (params: RecommendationParams) => {
    if (!user) return null;

    try {
      // Get the user's source mentor (who originally invited them)
      const { data: memberRecord } = await supabase
        .from("circle_members")
        .select("circle_id")
        .eq("user_id", user.id)
        .order("joined_at", { ascending: true })
        .limit(1)
        .single();

      let sourceMentorId = null;
      let attributedMentorId = null;

      if (memberRecord) {
        const { data: circle } = await supabase
          .from("circles")
          .select("guide_id")
          .eq("id", memberRecord.circle_id)
          .single();
        sourceMentorId = circle?.guide_id;
      }

      // Also check referral records for direct invites
      if (!sourceMentorId) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("referral_code")
          .eq("id", user.id)
          .single();

        if (profile?.referral_code) {
          const { data: referrer } = await supabase
            .from("profiles")
            .select("id")
            .eq("referral_code", profile.referral_code)
            .single();
          sourceMentorId = referrer?.id;
        }
      }

      // Check mentor_referrals table for recent invites
      if (!sourceMentorId) {
        const { data: mentorReferral } = await supabase
          .from("mentor_referrals")
          .select("inviting_mentor_id, attribution_window_days, invited_at")
          .eq("invited_user_id", user.id)
          .eq("status", "pending")
          .order("invited_at", { ascending: false })
          .limit(1)
          .single();

        if (mentorReferral) {
          const invitedAt = new Date(mentorReferral.invited_at);
          const windowEnd = new Date(
            invitedAt.getTime() + mentorReferral.attribution_window_days * 24 * 60 * 60 * 1000
          );
          if (new Date() <= windowEnd) {
            sourceMentorId = mentorReferral.inviting_mentor_id;
          }
        }
      }

      // For ethical economy: attributed mentor is the owner of the recommended product
      if (params.recommendationType === "circle") {
        const { data: recommendedCircle } = await supabase
          .from("circles")
          .select("guide_id")
          .eq("id", params.recommendedItemId)
          .single();
        attributedMentorId = recommendedCircle?.guide_id;
      }

      const { data, error } = await supabase
        .from("lumina_recommendations")
        .insert({
          circle_id: params.circleId,
          user_id: user.id,
          recommendation_type: params.recommendationType,
          recommended_item_id: params.recommendedItemId,
          recommended_item_type: params.recommendedItemType,
          source_mentor_id: sourceMentorId,
          attributed_mentor_id: attributedMentorId,
          context: params.context,
          explanation: params.explanation,
          source_type: "LUMINA_RECOMMENDATION",
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error tracking recommendation:", error);
      return null;
    }
  }, [user]);

  // Track when user clicks on a recommendation
  const trackClick = useCallback(async (recommendationId: string) => {
    try {
      const { error } = await supabase
        .from("lumina_recommendations")
        .update({
          was_clicked: true,
          clicked_at: new Date().toISOString(),
        })
        .eq("id", recommendationId);

      if (error) throw error;
    } catch (error) {
      console.error("Error tracking click:", error);
    }
  }, []);

  // Track when a recommendation converts (user purchases/joins)
  // Commission is calculated automatically via database trigger
  const trackConversion = useCallback(async (
    recommendationId: string, 
    conversionValueCents: number
  ) => {
    try {
      const { error } = await supabase
        .from("lumina_recommendations")
        .update({
          was_converted: true,
          converted_at: new Date().toISOString(),
          conversion_value_cents: conversionValueCents,
        })
        .eq("id", recommendationId);

      if (error) throw error;
    } catch (error) {
      console.error("Error tracking conversion:", error);
    }
  }, []);

  return {
    trackRecommendation,
    trackClick,
    trackConversion,
  };
}
