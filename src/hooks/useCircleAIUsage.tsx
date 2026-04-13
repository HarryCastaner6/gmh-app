import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

export type AIUsageType = 'summary' | 'recommendation' | 'chat' | 'pattern_analysis';

interface AIUsageLimitCheck {
  allowed: boolean;
  reason?: string;
  limit?: number;
  used?: number;
  circle_usage_today?: number;
  user_usage_today?: number;
  circle_limit?: number;
  user_limit?: number;
}

export function useCircleAIUsage(circleId: string | null) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Check if AI usage is allowed
  const checkUsageLimit = useQuery({
    queryKey: ["ai-usage-limit", circleId, user?.id],
    queryFn: async (): Promise<AIUsageLimitCheck> => {
      if (!circleId || !user?.id) {
        return { allowed: false, reason: "Missing circle or user" };
      }

      const { data, error } = await supabase.rpc("check_ai_usage_limit", {
        p_circle_id: circleId,
        p_user_id: user.id,
        p_usage_type: "chat",
      });

      if (error) {
        console.error("Error checking AI usage limit:", error);
        // Fallback to allowing if check fails
        return { allowed: true };
      }

      return data as unknown as AIUsageLimitCheck;
    },
    enabled: Boolean(circleId && user?.id),
    staleTime: 30 * 1000, // Refresh every 30 seconds
  });

  // Track AI usage
  const trackUsage = useMutation({
    mutationFn: async ({ usageType, tokensUsed = 0 }: { usageType: AIUsageType; tokensUsed?: number }) => {
      if (!circleId || !user?.id) {
        throw new Error("Missing circle or user");
      }

      const { error } = await supabase.from("circle_ai_usage").insert({
        circle_id: circleId,
        user_id: user.id,
        usage_type: usageType,
        tokens_used: tokensUsed,
      });

      if (error) throw error;
    },
    onSuccess: () => {
      // Invalidate the usage limit check
      queryClient.invalidateQueries({ queryKey: ["ai-usage-limit", circleId] });
    },
    onError: (error) => {
      console.error("Error tracking AI usage:", error);
    },
  });

  // Get usage stats for the circle (for guides)
  const usageStats = useQuery({
    queryKey: ["ai-usage-stats", circleId],
    queryFn: async () => {
      if (!circleId) return null;

      const { data, error } = await supabase
        .from("circle_ai_usage")
        .select("usage_type, tokens_used, created_at")
        .eq("circle_id", circleId)
        .gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString())
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching AI usage stats:", error);
        return null;
      }

      // Aggregate stats
      const totalCalls = data.length;
      const totalTokens = data.reduce((sum, r) => sum + (r.tokens_used || 0), 0);
      const byType = data.reduce((acc, r) => {
        acc[r.usage_type] = (acc[r.usage_type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      return { totalCalls, totalTokens, byType, recent: data.slice(0, 10) };
    },
    enabled: Boolean(circleId),
    staleTime: 60 * 1000, // Cache for 1 minute
  });

  // Helper to check and track in one call
  const useAIFeature = async (usageType: AIUsageType, tokensUsed = 0): Promise<boolean> => {
    // First check if allowed
    const limitCheck = await checkUsageLimit.refetch();
    
    if (!limitCheck.data?.allowed) {
      toast.error(limitCheck.data?.reason || "AI usage limit reached. Upgrade your plan for more AI features.");
      return false;
    }

    // Track the usage
    await trackUsage.mutateAsync({ usageType, tokensUsed });
    return true;
  };

  return {
    isAllowed: checkUsageLimit.data?.allowed ?? true,
    limitReason: checkUsageLimit.data?.reason,
    circleUsageToday: checkUsageLimit.data?.circle_usage_today ?? 0,
    userUsageToday: checkUsageLimit.data?.user_usage_today ?? 0,
    circleLimit: checkUsageLimit.data?.circle_limit ?? 10,
    userLimit: checkUsageLimit.data?.user_limit ?? 5,
    usageStats: usageStats.data,
    trackUsage: trackUsage.mutate,
    useAIFeature,
    isLoading: checkUsageLimit.isLoading,
  };
}
