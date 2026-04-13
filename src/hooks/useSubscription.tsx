import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { SubscriptionPlan, SUBSCRIPTION_PLANS, AvailableFeature, FeatureSubscription } from '@/types/subscription';

interface SubscriptionState {
  plan: SubscriptionPlan;
  transactionFeePercentage: number;
  canMonetize: boolean;
  isFoundingMember: boolean;
  foundingMemberNumber: number | null;
  foundingMemberWave: number | null;
  storageUsedBytes: number;
  storageLimitBytes: number | null; // null = unlimited
  subscriptionStripeId: string | null;
  currentPeriodEnd: string | null;
  loading: boolean;
  error: string | null;
}

interface UseSubscriptionResult extends SubscriptionState {
  refetch: () => Promise<void>;
  availableFeatures: AvailableFeature[];
  activeFeatures: FeatureSubscription[];
  hasFeature: (featureKey: string) => boolean;
  storagePercentage: number;
  isAtStorageLimit: boolean;
}

export function useSubscription(): UseSubscriptionResult {
  const { user } = useAuth();
  const [state, setState] = useState<SubscriptionState>({
    plan: 'free',
    transactionFeePercentage: 7.0,
    canMonetize: false,
    isFoundingMember: false,
    foundingMemberNumber: null,
    foundingMemberWave: null,
    storageUsedBytes: 0,
    storageLimitBytes: 5 * 1024 * 1024 * 1024, // 5GB default
    subscriptionStripeId: null,
    currentPeriodEnd: null,
    loading: true,
    error: null,
  });
  
  const [availableFeatures, setAvailableFeatures] = useState<AvailableFeature[]>([]);
  const [activeFeatures, setActiveFeatures] = useState<FeatureSubscription[]>([]);

  const fetchSubscriptionData = useCallback(async () => {
    if (!user) {
      setState(prev => ({ ...prev, loading: false }));
      return;
    }

    try {
      // Fetch profile subscription data
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select(`
          subscription_plan,
          transaction_fee_percentage,
          can_monetize_circles,
          is_partner,
          partner_number,
          partner_wave,
          storage_used_bytes,
          storage_limit_bytes,
          subscription_stripe_id,
          subscription_current_period_end
        `)
        .eq('id', user.id)
        .single();

      if (profileError) throw profileError;

      // Fetch available features
      const { data: features, error: featuresError } = await supabase
        .from('available_features')
        .select('*')
        .eq('is_active', true)
        .order('sort_order');

      if (featuresError) throw featuresError;

      // Fetch user's active feature subscriptions
      const { data: userFeatures, error: userFeaturesError } = await supabase
        .from('feature_subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active');

      if (userFeaturesError) throw userFeaturesError;

      setState({
        plan: (profile?.subscription_plan as SubscriptionPlan) || 'free',
        transactionFeePercentage: profile?.transaction_fee_percentage || 7.0,
        canMonetize: profile?.can_monetize_circles || false,
        isFoundingMember: profile?.is_partner || false,
        foundingMemberNumber: profile?.partner_number || null,
        foundingMemberWave: profile?.partner_wave || null,
        storageUsedBytes: profile?.storage_used_bytes || 0,
        storageLimitBytes: profile?.storage_limit_bytes,
        subscriptionStripeId: profile?.subscription_stripe_id || null,
        currentPeriodEnd: profile?.subscription_current_period_end || null,
        loading: false,
        error: null,
      });

      setAvailableFeatures(
        (features || []).map(f => ({
          id: f.id,
          featureKey: f.feature_key,
          name: f.name,
          description: f.description,
          monthlyPriceCents: f.monthly_price_cents,
          yearlyPriceCents: f.yearly_price_cents,
          category: f.category,
          isActive: f.is_active,
          isFoundingMemberIncluded: f.is_partner_included,
          sortOrder: f.sort_order,
        }))
      );

      setActiveFeatures(
        (userFeatures || []).map(f => ({
          id: f.id,
          userId: f.user_id,
          featureName: f.feature_name,
          featurePriceCents: f.feature_price_cents,
          billingCycle: f.billing_cycle as 'monthly' | 'yearly',
          status: f.status as 'active' | 'cancelled' | 'past_due' | 'trialing',
          stripeSubscriptionId: f.stripe_subscription_id,
          stripePriceId: f.stripe_price_id,
          startedAt: f.started_at,
          currentPeriodEnd: f.current_period_end,
          cancelledAt: f.cancelled_at,
        }))
      );

    } catch (error) {
      console.error('Error fetching subscription data:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to load subscription data',
      }));
    }
  }, [user]);

  // Refresh subscription from Stripe on mount and periodically
  useEffect(() => {
    const checkStripeSubscription = async () => {
      if (!user) return;
      
      try {
        console.log('[useSubscription] Checking Stripe subscription...');
        const { data, error } = await supabase.functions.invoke('check-plan-subscription');
        
        if (error) {
          console.error('[useSubscription] Error checking subscription:', error);
          // Still try to fetch from profile as fallback
          fetchSubscriptionData();
          return;
        }
        
        console.log('[useSubscription] Stripe check response:', data);
        
        // If edge function returned plan data directly, update state immediately
        if (data && data.plan && data.plan !== 'free') {
          console.log('[useSubscription] Direct update from edge function:', data.plan);
          setState(prev => ({
            ...prev,
            plan: data.plan as SubscriptionPlan,
            transactionFeePercentage: data.transactionFeePercentage ?? prev.transactionFeePercentage,
            canMonetize: data.canMonetize ?? prev.canMonetize,
            currentPeriodEnd: data.subscriptionEnd ?? prev.currentPeriodEnd,
            subscriptionStripeId: data.stripeSubscriptionId ?? prev.subscriptionStripeId,
            loading: false,
          }));
        }
        
        // Also refetch profile data to ensure sync
        fetchSubscriptionData();
      } catch (err) {
        console.error('[useSubscription] Subscription check failed:', err);
        // Fallback to profile data
        fetchSubscriptionData();
      }
    };

    // Check on mount
    checkStripeSubscription();

    // Check every 5 minutes (reduced from 1 minute to avoid excessive API calls)
    const interval = setInterval(checkStripeSubscription, 300000);
    
    return () => clearInterval(interval);
  }, [user, fetchSubscriptionData]);

  // Check if user has a specific feature
  const hasFeature = useCallback((featureKey: string): boolean => {
    // Founding members get all FYM-developed features for free
    if (state.isFoundingMember) {
      const feature = availableFeatures.find(f => f.featureKey === featureKey);
      return feature?.isFoundingMemberIncluded ?? false;
    }

    // Otherwise check for active subscription
    return activeFeatures.some(
      f => f.featureName === featureKey && f.status === 'active'
    );
  }, [state.isFoundingMember, availableFeatures, activeFeatures]);

  // Calculate storage percentage
  const storagePercentage = state.storageLimitBytes
    ? Math.min((state.storageUsedBytes / state.storageLimitBytes) * 100, 100)
    : 0;

  const isAtStorageLimit = state.storageLimitBytes !== null && 
    state.storageUsedBytes >= state.storageLimitBytes;

  return {
    ...state,
    refetch: fetchSubscriptionData,
    availableFeatures,
    activeFeatures,
    hasFeature,
    storagePercentage,
    isAtStorageLimit,
  };
}
