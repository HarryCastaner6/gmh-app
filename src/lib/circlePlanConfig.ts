// Circle AI Levels
export type CircleAILevel = 'AI_BASIC' | 'AI_ENHANCED' | 'FULL_CIRCLEBRAIN';

// Circle Modes
export type CircleMode = 'BROADCAST' | 'COMMUNITY';

// Plan tier types - 3-tier system: Community (Free), Starter ($7), Pro ($97)
export type PlanTier = 'community' | 'starter' | 'pro';

// Stripe Product and Price IDs for each tier
// NOTE: Uses dynamic pricing in checkout - these are reference IDs only
export const STRIPE_TIER_IDS: Record<PlanTier, { productId: string; priceId: string }> = {
  community: {
    productId: '', // Free tier - no Stripe product needed
    priceId: '',
  },
  starter: {
    productId: '', // $7/month - uses dynamic pricing
    priceId: '',
  },
  pro: {
    productId: '', // $97/month - uses dynamic pricing
    priceId: '',
  },
};

// AI Features by level
export interface AIFeatures {
  summaries: 'basic' | 'rich' | 'unlimited';
  crossCircle: boolean | 'limited' | 'full';
  patternTracking: 'light' | 'enhanced' | 'deep';
  proactiveRecommendations: boolean;
  contentShaping?: boolean;
  engagementClustering?: boolean;
  advancedAnalytics?: boolean;
  apiAccess?: boolean;
  councilMembers?: boolean;
}

// Plan configuration interface
export interface PlanConfig {
  planId: PlanTier;
  planName: string;
  priceCents: number;
  billingPeriod: 'monthly' | 'yearly';
  maxMembersPerCircle: number;
  maxCirclesPerMentor: number;
  circleMode: CircleMode;
  aiLevel: CircleAILevel;
  maxAICallsPerDay: number;
  maxAICallsPerUser: number;
  messageRateLimitPerMinute: number;
  notificationPolicy: 'batched' | 'realtime';
  maxImageSizeMB: number;
  allowMemberPosts: boolean;
  allowMemberImages: boolean;
  allowNativeVideo: boolean;
  description: string;
  features: AIFeatures;
  stripeProductId: string;
  stripePriceId: string;
  highlights: string[]; // Key selling points for the tier
}

// Default plan configurations (synced with database)
export const PLAN_CONFIGS: Record<PlanTier, PlanConfig> = {
  community: {
    planId: 'community',
    planName: 'Community',
    priceCents: 0,
    billingPeriod: 'monthly',
    maxMembersPerCircle: 9999,
    maxCirclesPerMentor: 1,
    circleMode: 'COMMUNITY',
    aiLevel: 'AI_BASIC',
    maxAICallsPerDay: 10,
    maxAICallsPerUser: 5,
    messageRateLimitPerMinute: 15,
    notificationPolicy: 'batched',
    maxImageSizeMB: 5,
    allowMemberPosts: true,
    allowMemberImages: true,
    allowNativeVideo: false,
    description: 'Start your first circle free. Cannot charge for memberships.',
    features: {
      summaries: 'basic',
      crossCircle: false,
      patternTracking: 'light',
      proactiveRecommendations: false,
    },
    stripeProductId: '',
    stripePriceId: '',
    highlights: [
      'Unlimited members',
      'Full community mode',
      'Basic Scout AI (10 responses/day)',
      'Directory listing',
      'Member engagement insights',
      'Custom welcome message',
    ],
  },
  starter: {
    planId: 'starter',
    planName: 'Starter',
    priceCents: 700,
    billingPeriod: 'monthly',
    maxMembersPerCircle: 9999,
    maxCirclesPerMentor: 2,
    circleMode: 'COMMUNITY',
    aiLevel: 'AI_ENHANCED',
    maxAICallsPerDay: 25,
    maxAICallsPerUser: 15,
    messageRateLimitPerMinute: 25,
    notificationPolicy: 'batched',
    maxImageSizeMB: 10,
    allowMemberPosts: true,
    allowMemberImages: true,
    allowNativeVideo: false,
    description: 'Unlock paid circle memberships. 7% platform fee, 93% revenue to you.',
    features: {
      summaries: 'rich',
      crossCircle: false,
      patternTracking: 'light',
      proactiveRecommendations: false,
    },
    stripeProductId: '',
    stripePriceId: '',
    highlights: [
      'Unlimited members',
      'Up to 2 circles',
      'Enhanced Scout AI (25 responses/day)',
      'Directory listing',
      'Member engagement insights',
      'Custom welcome message',
      'Priority support',
    ],
  },
  pro: {
    planId: 'pro',
    planName: 'Pro',
    priceCents: 9700,
    billingPeriod: 'monthly',
    maxMembersPerCircle: 9999,
    maxCirclesPerMentor: 5,
    circleMode: 'COMMUNITY',
    aiLevel: 'FULL_CIRCLEBRAIN',
    maxAICallsPerDay: 100,
    maxAICallsPerUser: 50,
    messageRateLimitPerMinute: 45,
    notificationPolicy: 'realtime',
    maxImageSizeMB: 25,
    allowMemberPosts: true,
    allowMemberImages: true,
    allowNativeVideo: true,
    description: 'Unlock paid circle memberships. 2.7% platform fee, 97.3% revenue to you. Full SmartMatch AI.',
    features: {
      summaries: 'unlimited',
      crossCircle: 'full',
      patternTracking: 'deep',
      proactiveRecommendations: true,
      contentShaping: true,
      advancedAnalytics: true,
      apiAccess: true,
      councilMembers: true,
    },
    stripeProductId: '',
    stripePriceId: '',
    highlights: [
      'Unlimited members',
      'Up to 5 circles',
      'Full SmartMatch AI (unlimited)',
      'Advanced analytics dashboard',
      'Priority discovery placement',
      'Vanity URL',
      'Native video uploads',
      'Real-time notifications',
      'Council members support',
      'API access',
    ],
  },
};

// Get plan from price
export function getPlanFromPrice(priceCents: number): PlanTier {
  if (priceCents === 0) return 'community';
  if (priceCents <= 700) return 'starter';
  return 'pro';
}

// Get AI level display name
export function getAILevelDisplayName(level: CircleAILevel): string {
  switch (level) {
    case 'AI_BASIC':
      return 'Basic Scout';
    case 'AI_ENHANCED':
      return 'Enhanced Scout';
    case 'FULL_CIRCLEBRAIN':
      return 'Full SmartMatch';
    default:
      return 'AI';
  }
}

// Get circle mode display name
export function getCircleModeDisplayName(mode: CircleMode): string {
  return mode === 'BROADCAST' ? 'Broadcast' : 'Community';
}

// Check if AI feature is available for plan
export function hasAIFeature(
  plan: PlanTier,
  feature: keyof AIFeatures
): boolean {
  const config = PLAN_CONFIGS[plan];
  const featureValue = config.features[feature];
  return featureValue !== false && featureValue !== undefined;
}

// Format price for display
export function formatPlanPrice(priceCents: number): string {
  if (priceCents === 0) return 'Free';
  return `$${(priceCents / 100).toFixed(0)}`;
}

// Get all plan tiers in order
export function getAllPlanTiers(): PlanTier[] {
  return ['community', 'starter', 'pro'];
}

// Check if plan is free
export function isFreePlan(planId: PlanTier): boolean {
  return planId === 'community';
}

// Get upgrade path
export function getUpgradePath(currentPlan: PlanTier): PlanTier | null {
  const tiers = getAllPlanTiers();
  const currentIndex = tiers.indexOf(currentPlan);
  if (currentIndex < tiers.length - 1) {
    return tiers[currentIndex + 1];
  }
  return null;
}

// Check if plan is starter
export function isStarterPlan(planId: PlanTier): boolean {
  return planId === 'starter';
}