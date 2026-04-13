import { useMemo } from 'react';
import { useSubscription } from '@/hooks/useSubscription';

export interface FeatureGate {
  hasAccess: boolean;
  reason?: string;
  requiredPlan?: string;
  purchaseUrl?: string;
}

// Feature keys that map to available_features table
export const FEATURE_KEYS = {
  AI_INSIGHTS: 'ai_circle_insights',
  AI_CHAT: 'ai_chat_support',
  LUMINA_BRAIN: 'lumina_brain',
  ANALYTICS_DASHBOARD: 'analytics_dashboard',
  SCHEDULED_CONTENT: 'scheduled_content',
  CUSTOM_DOMAIN: 'custom_domain',
  WHITE_LABEL: 'white_label',
  PRIORITY_SUPPORT: 'priority_support',
  DIGITAL_MARKETPLACE: 'digital_marketplace',
  AFFILIATE_SYSTEM: 'affiliate_system',
  BULK_MESSAGING: 'bulk_messaging',
} as const;

export type FeatureKey = keyof typeof FEATURE_KEYS;

export function useFeatureAccess() {
  const { 
    plan, 
    isFoundingMember, 
    canMonetize, 
    hasFeature, 
    availableFeatures,
    activeFeatures,
    loading 
  } = useSubscription();

  const checkFeatureAccess = useMemo(() => {
    return (featureKey: string): FeatureGate => {
      // Founding members get all FYM-developed features
      if (isFoundingMember) {
        const feature = availableFeatures.find(f => f.featureKey === featureKey);
        if (feature?.isFoundingMemberIncluded) {
          return { hasAccess: true };
        }
      }

      // Check if user has purchased this feature
      const hasActiveSubscription = hasFeature(featureKey);
      if (hasActiveSubscription) {
        return { hasAccess: true };
      }

      // Feature not accessible
      const feature = availableFeatures.find(f => f.featureKey === featureKey);
      return {
        hasAccess: false,
        reason: feature 
          ? `Requires ${feature.name} add-on ($${(feature.monthlyPriceCents / 100).toFixed(2)}/month)`
          : 'Feature not available',
        purchaseUrl: '/mentor-toolbox-v1',
      };
    };
  }, [isFoundingMember, hasFeature, availableFeatures]);

  // Check monetization access
  const canMonetizeCircles = useMemo((): FeatureGate => {
    if (canMonetize) {
      return { hasAccess: true };
    }
    return {
      hasAccess: false,
      reason: 'Upgrade to Starter or Pro plan to monetize your circles',
      requiredPlan: 'starter',
      purchaseUrl: '/pricing',
    };
  }, [canMonetize]);

  // Check if user has any premium feature
  const hasPremiumFeatures = useMemo(() => {
    return isFoundingMember || activeFeatures.length > 0 || plan !== 'free';
  }, [isFoundingMember, activeFeatures, plan]);

  // Get list of all accessible features for current user
  const accessibleFeatures = useMemo(() => {
    return availableFeatures.filter(feature => {
      if (isFoundingMember && feature.isFoundingMemberIncluded) return true;
      return hasFeature(feature.featureKey);
    });
  }, [availableFeatures, isFoundingMember, hasFeature]);

  // Get list of purchasable features (not yet owned)
  const purchasableFeatures = useMemo(() => {
    return availableFeatures.filter(feature => {
      if (isFoundingMember && feature.isFoundingMemberIncluded) return false;
      return !hasFeature(feature.featureKey);
    });
  }, [availableFeatures, isFoundingMember, hasFeature]);

  return {
    checkFeatureAccess,
    canMonetizeCircles,
    hasPremiumFeatures,
    accessibleFeatures,
    purchasableFeatures,
    isFoundingMember,
    plan,
    loading,
  };
}

// Convenience component for gating features
export function FeatureGated({ 
  featureKey, 
  children, 
  fallback 
}: { 
  featureKey: string; 
  children: React.ReactNode; 
  fallback?: React.ReactNode;
}) {
  const { checkFeatureAccess, loading } = useFeatureAccess();
  
  if (loading) return null;
  
  const gate = checkFeatureAccess(featureKey);
  
  if (gate.hasAccess) {
    return <>{children}</>;
  }
  
  return fallback ? <>{fallback}</> : null;
}
