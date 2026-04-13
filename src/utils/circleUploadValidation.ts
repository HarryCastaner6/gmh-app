import { z } from "zod";
import { 
  PlanTier, 
  PLAN_CONFIGS, 
  getPlanFromPrice,
  CircleAILevel,
  CircleMode 
} from "@/lib/circlePlanConfig";

// Re-export for backwards compatibility
export type CircleTier = PlanTier;
export { getPlanFromPrice as getTierFromPrice };

// Legacy tier config - kept for backwards compatibility, delegates to PLAN_CONFIGS
export const CIRCLE_TIER_CONFIG = {
  community: {
    name: PLAN_CONFIGS.community.planName,
    priceCents: PLAN_CONFIGS.community.priceCents,
    maxMembers: PLAN_CONFIGS.community.maxMembersPerCircle,
    maxImageSizeMB: PLAN_CONFIGS.community.maxImageSizeMB,
    allowMemberPosts: PLAN_CONFIGS.community.allowMemberPosts,
    allowMemberImages: PLAN_CONFIGS.community.allowMemberImages,
    aiLevel: PLAN_CONFIGS.community.aiLevel,
    circleMode: PLAN_CONFIGS.community.circleMode,
  },
  starter: {
    name: PLAN_CONFIGS.starter.planName,
    priceCents: PLAN_CONFIGS.starter.priceCents,
    maxMembers: PLAN_CONFIGS.starter.maxMembersPerCircle,
    maxImageSizeMB: PLAN_CONFIGS.starter.maxImageSizeMB,
    allowMemberPosts: PLAN_CONFIGS.starter.allowMemberPosts,
    allowMemberImages: PLAN_CONFIGS.starter.allowMemberImages,
    aiLevel: PLAN_CONFIGS.starter.aiLevel,
    circleMode: PLAN_CONFIGS.starter.circleMode,
  },
  pro: {
    name: PLAN_CONFIGS.pro.planName,
    priceCents: PLAN_CONFIGS.pro.priceCents,
    maxMembers: PLAN_CONFIGS.pro.maxMembersPerCircle,
    maxImageSizeMB: PLAN_CONFIGS.pro.maxImageSizeMB,
    allowMemberPosts: PLAN_CONFIGS.pro.allowMemberPosts,
    allowMemberImages: PLAN_CONFIGS.pro.allowMemberImages,
    aiLevel: PLAN_CONFIGS.pro.aiLevel,
    circleMode: PLAN_CONFIGS.pro.circleMode,
  },
} as const;

// Export AI and Mode types
export type { CircleAILevel, CircleMode };

// Allowed image types
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

// Blocked video types (native uploads not allowed)
export const BLOCKED_VIDEO_TYPES = [
  "video/mp4",
  "video/mov",
  "video/quicktime",
  "video/avi",
  "video/mkv",
  "video/webm",
  "video/wmv",
  "video/flv",
  "video/m4v",
  "video/3gp",
];

// Maximum file size in bytes (5 MB)
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

// Validation schema for file uploads
export const fileUploadSchema = z.object({
  file: z.custom<File>((val) => val instanceof File, "Must be a file"),
  circleId: z.string().uuid(),
  userId: z.string().uuid(),
});

export interface UploadValidationResult {
  isValid: boolean;
  error?: string;
  errorCode?: "SIZE_EXCEEDED" | "BLOCKED_TYPE" | "INVALID_TYPE" | "PERMISSION_DENIED";
}

/**
 * Validate a file for circle upload
 */
export function validateCircleUpload(
  file: File,
  tier: CircleTier,
  isGuide: boolean
): UploadValidationResult {
  // Check if file is a blocked video type
  if (BLOCKED_VIDEO_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: "Video uploads are not supported. Please use external links (YouTube, Vimeo, Loom, etc.)",
      errorCode: "BLOCKED_TYPE",
    };
  }

  // Check if file is an allowed image type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `File type not allowed. Supported formats: JPEG, PNG, GIF, WebP`,
      errorCode: "INVALID_TYPE",
    };
  }

  // Check file size (5 MB max across all tiers)
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
    return {
      isValid: false,
      error: `File size (${sizeMB} MB) exceeds the 5 MB limit. Please compress or resize your image.`,
      errorCode: "SIZE_EXCEEDED",
    };
  }

  // Check tier-based permissions for image uploads
  const tierConfig = CIRCLE_TIER_CONFIG[tier];
  if (!isGuide && !tierConfig.allowMemberImages) {
    return {
      isValid: false,
      error: "Only the circle guide can upload images in this circle tier.",
      errorCode: "PERMISSION_DENIED",
    };
  }

  return { isValid: true };
}

/**
 * Check if user can create posts (not just comments) in a circle
 */
export function canCreatePost(tier: CircleTier, isGuide: boolean): boolean {
  if (isGuide) return true;
  return CIRCLE_TIER_CONFIG[tier].allowMemberPosts;
}

/**
 * Check if user can upload images in a circle
 */
export function canUploadImages(tier: CircleTier, isGuide: boolean): boolean {
  if (isGuide) return true;
  return CIRCLE_TIER_CONFIG[tier].allowMemberImages;
}

// Supported external video platforms
export const SUPPORTED_VIDEO_PLATFORMS = [
  {
    name: "YouTube",
    patterns: [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    ],
    getEmbedUrl: (videoId: string) => `https://www.youtube.com/embed/${videoId}`,
  },
  {
    name: "Vimeo",
    patterns: [/vimeo\.com\/(\d+)/],
    getEmbedUrl: (videoId: string) => `https://player.vimeo.com/video/${videoId}`,
  },
  {
    name: "Loom",
    patterns: [/loom\.com\/share\/([a-zA-Z0-9]+)/],
    getEmbedUrl: (videoId: string) => `https://www.loom.com/embed/${videoId}`,
  },
  {
    name: "Google Drive",
    patterns: [/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/],
    getEmbedUrl: (videoId: string) => `https://drive.google.com/file/d/${videoId}/preview`,
  },
];

export interface ParsedVideoLink {
  platform: string;
  videoId: string;
  embedUrl: string;
  originalUrl: string;
}

/**
 * Parse an external video link and return embed info
 */
export function parseVideoLink(url: string): ParsedVideoLink | null {
  for (const platform of SUPPORTED_VIDEO_PLATFORMS) {
    for (const pattern of platform.patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return {
          platform: platform.name,
          videoId: match[1],
          embedUrl: platform.getEmbedUrl(match[1]),
          originalUrl: url,
        };
      }
    }
  }
  return null;
}

/**
 * Check if a URL is a supported external video link
 */
export function isExternalVideoLink(url: string): boolean {
  return parseVideoLink(url) !== null;
}