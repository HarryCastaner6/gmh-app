import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface MentorPublicStats {
  rating: number;
  responseRate: number;
  profileViews: number;
  impactScore: number;
}

const DEFAULT_STATS: MentorPublicStats = {
  rating: 0,
  responseRate: 100,
  profileViews: 0,
  impactScore: 0,
};

const VIEWER_KEY_STORAGE_KEY = "mentor_profile_viewer_key";

const getOrCreateViewerKey = () => {
  if (typeof window === "undefined") {
    return `server-${Date.now()}`;
  }

  const existing = localStorage.getItem(VIEWER_KEY_STORAGE_KEY);
  if (existing) return existing;

  const generated = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? `anon-${crypto.randomUUID()}`
    : `anon-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  localStorage.setItem(VIEWER_KEY_STORAGE_KEY, generated);
  return generated;
};

export const useMentorPublicStats = (mentorId?: string, fallbackRating = 0) => {
  const { user } = useAuth();
  const [stats, setStats] = useState<MentorPublicStats>({
    ...DEFAULT_STATS,
    rating: fallbackRating,
  });

  useEffect(() => {
    if (!mentorId) return;

    let active = true;

    const fetchStats = async () => {
      const viewerKey = getOrCreateViewerKey();

      await supabase.rpc("track_public_mentor_view", {
        p_mentor_id: mentorId,
        p_viewer_key: viewerKey,
        p_viewer_profile_id: user?.id ?? null,
      });

      const { data, error } = await supabase.rpc("get_public_mentor_stats", {
        p_mentor_id: mentorId,
      });

      if (!active) return;

      if (error) {
        console.error("Failed to load mentor stats:", error);
        setStats((prev) => ({ ...prev, rating: fallbackRating }));
        return;
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (!row) {
        setStats((prev) => ({ ...prev, rating: fallbackRating }));
        return;
      }

      setStats({
        rating: Number(row.rating ?? fallbackRating) || 0,
        responseRate: Number(row.response_rate ?? DEFAULT_STATS.responseRate) || 0,
        profileViews: Number(row.profile_views ?? DEFAULT_STATS.profileViews) || 0,
        impactScore: Number(row.impact_score ?? DEFAULT_STATS.impactScore) || 0,
      });
    };

    fetchStats();

    return () => {
      active = false;
    };
  }, [mentorId, user?.id, fallbackRating]);

  return { stats };
};
