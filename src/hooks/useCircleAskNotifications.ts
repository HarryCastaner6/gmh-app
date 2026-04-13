import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface AskBadgeCounts {
  questionsForMe: number;
  answeredForMe: number;
}

export const useCircleAskNotifications = (circleId?: string) => {
  const { user } = useAuth();
  const [badgeCounts, setBadgeCounts] = useState<AskBadgeCounts>({
    questionsForMe: 0,
    answeredForMe: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchBadgeCounts = useCallback(async () => {
    if (!user || !circleId) {
      setLoading(false);
      return;
    }

    try {
      // Count open questions assigned to current user
      const { count: questionsForMe } = await supabase
        .from("circle_questions")
        .select("*", { count: "exact", head: true })
        .eq("circle_id", circleId)
        .eq("assigned_to_user_id", user.id)
        .eq("status", "pending");

      // Count unread answered questions where user was the asker
      const { count: answeredCount } = await supabase
        .from("user_notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("type", "ask_answered")
        .eq("is_read", false)
        .filter("data->>circle_id", "eq", circleId);

      setBadgeCounts({
        questionsForMe: questionsForMe || 0,
        answeredForMe: answeredCount || 0,
      });
    } catch (error) {
      console.error("Error fetching ask badge counts:", error);
    } finally {
      setLoading(false);
    }
  }, [user, circleId]);

  useEffect(() => {
    fetchBadgeCounts();
  }, [fetchBadgeCounts]);

  // Real-time subscription for updates
  useEffect(() => {
    if (!user || !circleId) return;

    const channel = supabase
      .channel(`ask-notifications-${circleId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "circle_questions",
          filter: `circle_id=eq.${circleId}`,
        },
        () => {
          fetchBadgeCounts();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "user_notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchBadgeCounts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, circleId, fetchBadgeCounts]);

  const totalBadgeCount = badgeCounts.questionsForMe + badgeCounts.answeredForMe;

  return {
    badgeCounts,
    totalBadgeCount,
    loading,
    refetch: fetchBadgeCounts,
  };
};
