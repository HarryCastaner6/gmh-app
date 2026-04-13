import { useMemo } from "react";
import { 
  CircleTier, 
  getTierFromPrice, 
  CIRCLE_TIER_CONFIG,
  canCreatePost,
  canUploadImages,
  CircleAILevel,
  CircleMode,
} from "@/utils/circleUploadValidation";

interface Circle {
  id: string;
  price_cents: number;
  guide_id?: string | null;
  tier?: CircleTier | null;
  ai_level?: CircleAILevel | null;
  circle_mode?: CircleMode | null;
  upload_settings?: {
    maxImageSizeMB?: number;
    allowMemberPosts?: boolean;
    allowMemberImages?: boolean;
  } | null;
}

interface UseCirclePermissionsResult {
  tier: CircleTier;
  tierConfig: typeof CIRCLE_TIER_CONFIG[keyof typeof CIRCLE_TIER_CONFIG];
  isGuide: boolean;
  canPost: boolean;
  canUploadImage: boolean;
  canComment: boolean;
  maxImageSizeMB: number;
  aiLevel: CircleAILevel;
  circleMode: CircleMode;
  isBroadcastMode: boolean;
}

export function useCirclePermissions(
  circle: Circle | null | undefined,
  userId: string | null | undefined
): UseCirclePermissionsResult {
  return useMemo(() => {
    // Default values when no circle
    if (!circle) {
      return {
        tier: "community" as CircleTier,
        tierConfig: CIRCLE_TIER_CONFIG.community,
        isGuide: false,
        canPost: false,
        canUploadImage: false,
        canComment: false,
        maxImageSizeMB: 5,
        aiLevel: "AI_BASIC" as CircleAILevel,
        circleMode: "COMMUNITY" as CircleMode,
        isBroadcastMode: false,
      };
    }

    // Map old tier names to new ones for backwards compatibility
    const mapTier = (tier: string | null | undefined): CircleTier => {
      if (!tier) return getTierFromPrice(circle.price_cents);
      // Handle old tier names
      if (tier === 'broadcast' || tier === 'growth') return 'community';
      if (tier === 'leadership') return 'starter';
      if (tier === 'mastermind' || tier === 'scale') return 'pro';
      // Check if it's a valid new tier
      if (tier === 'community' || tier === 'starter' || tier === 'pro') return tier as CircleTier;
      return getTierFromPrice(circle.price_cents);
    };

    const tier = mapTier(circle.tier);
    const tierConfig = CIRCLE_TIER_CONFIG[tier];
    const isGuide = Boolean(userId && circle.guide_id === userId);

    // Get AI level and mode from circle or tier defaults
    const aiLevel = circle.ai_level || tierConfig.aiLevel;
    const circleMode = circle.circle_mode || tierConfig.circleMode;
    const isBroadcastMode = circleMode === "BROADCAST";

    // Get permissions from upload_settings if available, otherwise use tier defaults
    const uploadSettings = circle.upload_settings;
    const allowMemberPosts = uploadSettings?.allowMemberPosts ?? tierConfig.allowMemberPosts;
    const allowMemberImages = uploadSettings?.allowMemberImages ?? tierConfig.allowMemberImages;
    const maxImageSizeMB = uploadSettings?.maxImageSizeMB ?? tierConfig.maxImageSizeMB;

    // In broadcast mode, only guides can create posts
    const canPostInCircle = isBroadcastMode ? isGuide : (isGuide || (Boolean(userId) && allowMemberPosts));

    return {
      tier,
      tierConfig,
      isGuide,
      canPost: canPostInCircle,
      canUploadImage: isGuide || (Boolean(userId) && allowMemberImages),
      canComment: Boolean(userId), // Anyone authenticated can comment
      maxImageSizeMB,
      aiLevel,
      circleMode,
      isBroadcastMode,
    };
  }, [circle, userId]);
}