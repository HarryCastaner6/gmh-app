import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type InsightType = "weekly_summary" | "member_connections" | "resource_recommendations" | "conversation_themes";

interface RecommendationItem {
  id?: string;
  type?: string;
  itemType?: string;
  title: string;
  description: string;
  reason?: string;
  url?: string;
}

export interface ScoutInsight {
  insightType: InsightType;
  insight: string;
  circleName: string;
  generatedAt: string;
  recommendations?: RecommendationItem[];
}

export function useScoutInsights(circleId: string) {
  const { user } = useAuth();
  const [insights, setInsights] = useState<Record<InsightType, ScoutInsight | null>>({
    weekly_summary: null,
    member_connections: null,
    resource_recommendations: null,
    conversation_themes: null,
  });
  const [loading, setLoading] = useState<Record<InsightType, boolean>>({
    weekly_summary: false,
    member_connections: false,
    resource_recommendations: false,
    conversation_themes: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [aiLimitReached, setAiLimitReached] = useState(false);

  const generateInsight = useCallback(async (insightType: InsightType) => {
    if (!circleId) return;

    // Don't attempt if limit already reached
    if (aiLimitReached) {
      toast.error("AI limit reached. Upgrade your plan for more AI features.");
      return null;
    }

    setLoading(prev => ({ ...prev, [insightType]: true }));
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke("circle-lumina-insights", {
        body: { circleId, insightType, userId: user?.id },
      });

      // Handle AI limit exceeded
      if (data?.error === "AI_LIMIT_EXCEEDED" || fnError?.message?.includes("AI_LIMIT_EXCEEDED")) {
        setAiLimitReached(true);
        const message = data?.message || "AI limit reached. Upgrade your plan for more AI features.";
        setError(message);
        toast.error(message);
        return null;
      }

      if (fnError) throw fnError;

      setInsights(prev => ({
        ...prev,
        [insightType]: data as ScoutInsight,
      }));

      return data as ScoutInsight;
    } catch (err: any) {
      console.error("Scout insight error:", err);
      
      // Check for 429 status (rate limit)
      if (err?.status === 429 || err?.message?.includes("429")) {
        setAiLimitReached(true);
        const message = "AI limit reached for today. Try again tomorrow or upgrade your plan.";
        setError(message);
        toast.error(message);
        return null;
      }
      
      setError(err.message || "Failed to generate insight");
      return null;
    } finally {
      setLoading(prev => ({ ...prev, [insightType]: false }));
    }
  }, [circleId, user?.id, aiLimitReached]);

  const refreshAllInsights = useCallback(async () => {
    if (aiLimitReached) return;
    const types: InsightType[] = ["weekly_summary", "conversation_themes"];
    await Promise.all(types.map(t => generateInsight(t)));
  }, [generateInsight, aiLimitReached]);

  return {
    insights,
    loading,
    error,
    aiLimitReached,
    generateInsight,
    refreshAllInsights,
  };
}
