import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PLAN_CONFIGS, PlanTier, PlanConfig } from "@/lib/circlePlanConfig";

interface PlanLimitsFromDB {
  id: string;
  plan_id: string;
  plan_name: string;
  price_cents: number;
  billing_period: string;
  max_members_per_circle: number;
  max_circles_per_mentor: number;
  circle_mode: string;
  ai_level: string;
  max_ai_calls_per_day: number;
  max_ai_calls_per_user: number;
  message_rate_limit_per_minute: number;
  notification_policy: string;
  max_image_size_mb: number;
  allow_member_posts: boolean;
  allow_member_images: boolean;
  allow_native_video: boolean;
  description: string | null;
  features: Record<string, unknown> | null;
}

export function usePlanLimits() {
  return useQuery({
    queryKey: ["plan-limits"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("plan_limits")
        .select("*")
        .order("price_cents", { ascending: true });

      if (error) {
        console.error("Error fetching plan limits:", error);
        // Fall back to static config
        return Object.values(PLAN_CONFIGS);
      }

      // Transform DB data to PlanConfig format
      return (data as PlanLimitsFromDB[]).map((plan): PlanConfig => {
        const staticConfig = PLAN_CONFIGS[plan.plan_id as PlanTier];
        return {
          planId: plan.plan_id as PlanTier,
          planName: plan.plan_name,
          priceCents: plan.price_cents,
          billingPeriod: plan.billing_period as 'monthly' | 'yearly',
          maxMembersPerCircle: plan.max_members_per_circle,
          maxCirclesPerMentor: plan.max_circles_per_mentor,
          circleMode: plan.circle_mode as 'BROADCAST' | 'COMMUNITY',
          aiLevel: plan.ai_level as 'AI_BASIC' | 'AI_ENHANCED' | 'FULL_CIRCLEBRAIN',
          maxAICallsPerDay: plan.max_ai_calls_per_day,
          maxAICallsPerUser: plan.max_ai_calls_per_user,
          messageRateLimitPerMinute: plan.message_rate_limit_per_minute,
          notificationPolicy: plan.notification_policy as 'batched' | 'realtime',
          maxImageSizeMB: plan.max_image_size_mb,
          allowMemberPosts: plan.allow_member_posts,
          allowMemberImages: plan.allow_member_images,
          allowNativeVideo: plan.allow_native_video,
          description: plan.description || '',
          features: (plan.features as unknown as PlanConfig['features']) || staticConfig?.features || {
            summaries: 'basic',
            crossCircle: false,
            patternTracking: 'light',
            proactiveRecommendations: false,
          },
          stripeProductId: staticConfig?.stripeProductId || '',
          stripePriceId: staticConfig?.stripePriceId || '',
          highlights: staticConfig?.highlights || [],
        };
      });
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

export function usePlanConfig(planId: PlanTier) {
  const { data: plans } = usePlanLimits();
  
  if (!plans) {
    return PLAN_CONFIGS[planId];
  }
  
  return plans.find(p => p.planId === planId) || PLAN_CONFIGS[planId];
}
