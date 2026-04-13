import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface MentorReferral {
  id: string;
  inviting_mentor_id: string;
  invited_user_id: string | null;
  invited_via_circle_id: string | null;
  invite_code: string | null;
  invited_at: string;
  converted_at: string | null;
  conversion_type: string | null;
  conversion_value_cents: number;
  attribution_window_days: number;
  status: 'pending' | 'converted' | 'expired';
}

export function useMentorReferrals() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch mentor's referrals
  const referrals = useQuery({
    queryKey: ["mentor-referrals", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from("mentor_referrals")
        .select("*")
        .eq("inviting_mentor_id", user.id)
        .order("invited_at", { ascending: false });

      if (error) throw error;
      return data as MentorReferral[];
    },
    enabled: Boolean(user?.id),
  });

  // Create a referral tracking record when user signs up via invite
  const trackReferral = useMutation({
    mutationFn: async ({
      invitingMentorId,
      inviteCode,
      circleId,
    }: {
      invitingMentorId: string;
      inviteCode?: string;
      circleId?: string;
    }) => {
      if (!user?.id) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("mentor_referrals")
        .insert({
          inviting_mentor_id: invitingMentorId,
          invited_user_id: user.id,
          invited_via_circle_id: circleId,
          invite_code: inviteCode,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentor-referrals"] });
    },
  });

  // Mark a referral as converted (e.g., when user purchases)
  const convertReferral = useMutation({
    mutationFn: async ({
      referralId,
      conversionType,
      conversionValueCents,
    }: {
      referralId: string;
      conversionType: string;
      conversionValueCents: number;
    }) => {
      const { data, error } = await supabase
        .from("mentor_referrals")
        .update({
          status: "converted",
          converted_at: new Date().toISOString(),
          conversion_type: conversionType,
          conversion_value_cents: conversionValueCents,
        })
        .eq("id", referralId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mentor-referrals"] });
    },
  });

  // Get referral stats
  const stats = useQuery({
    queryKey: ["mentor-referral-stats", user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from("mentor_referrals")
        .select("status, conversion_value_cents")
        .eq("inviting_mentor_id", user.id);

      if (error) throw error;

      const total = data.length;
      const converted = data.filter((r) => r.status === "converted").length;
      const totalRevenue = data
        .filter((r) => r.status === "converted")
        .reduce((sum, r) => sum + (r.conversion_value_cents || 0), 0);

      return {
        totalReferrals: total,
        convertedReferrals: converted,
        conversionRate: total > 0 ? (converted / total) * 100 : 0,
        totalRevenueCents: totalRevenue,
      };
    },
    enabled: Boolean(user?.id),
  });

  return {
    referrals: referrals.data || [],
    isLoading: referrals.isLoading,
    stats: stats.data,
    trackReferral,
    convertReferral,
  };
}

// Helper to check if user was referred and attribute mentor
export async function getAttributedMentor(
  userId: string
): Promise<{ mentorId: string; source: "lumina" | "invite" } | null> {
  // First check Scout recommendations
  const { data: luminaRec } = await supabase
    .from("lumina_recommendations")
    .select("attributed_mentor_id, source_mentor_id")
    .eq("user_id", userId)
    .eq("was_converted", true)
    .order("converted_at", { ascending: false })
    .limit(1)
    .single();

  if (luminaRec?.attributed_mentor_id || luminaRec?.source_mentor_id) {
    return {
      mentorId: luminaRec.attributed_mentor_id || luminaRec.source_mentor_id!,
      source: "lumina",
    };
  }

  // Check mentor referrals within attribution window
  const { data: referral } = await supabase
    .from("mentor_referrals")
    .select("inviting_mentor_id, attribution_window_days, invited_at")
    .eq("invited_user_id", userId)
    .order("invited_at", { ascending: false })
    .limit(1)
    .single();

  if (referral) {
    const invitedAt = new Date(referral.invited_at);
    const windowEnd = new Date(
      invitedAt.getTime() + referral.attribution_window_days * 24 * 60 * 60 * 1000
    );

    if (new Date() <= windowEnd) {
      return {
        mentorId: referral.inviting_mentor_id,
        source: "invite",
      };
    }
  }

  return null;
}
