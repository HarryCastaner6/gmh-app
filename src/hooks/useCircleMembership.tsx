import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface MembershipStatus {
  isMember: boolean;
  isGuide: boolean;
  paymentStatus: 'active' | 'pending' | 'past_due' | 'cancelled' | null;
  subscriptionId: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  loading: boolean;
  hasAccess: boolean;
}

export function useCircleMembership(circleId: string | undefined): MembershipStatus {
  const { user } = useAuth();
  const [status, setStatus] = useState<MembershipStatus>({
    isMember: false,
    isGuide: false,
    paymentStatus: null,
    subscriptionId: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    loading: true,
    hasAccess: false,
  });

  useEffect(() => {
    if (!circleId || !user) {
      setStatus(prev => ({ ...prev, loading: false }));
      return;
    }

    const checkMembership = async () => {
      try {
        // Check if user is the guide
        const { data: circle } = await supabase
          .from('circles')
          .select('guide_id, price_cents, pricing_model')
          .eq('id', circleId)
          .single();

        const isGuide = circle?.guide_id === user.id;
        const isFreeCircle = circle?.pricing_model === 'free' || circle?.price_cents === 0;

        // Check membership status
        const { data: membership } = await supabase
          .from('circle_members')
          .select('id, payment_status')
          .eq('circle_id', circleId)
          .eq('user_id', user.id)
          .maybeSingle();

        // Check subscription status
        const { data: subscription } = await supabase
          .from('circle_subscriptions')
          .select('id, status, stripe_subscription_id, current_period_end, cancel_at_period_end')
          .eq('circle_id', circleId)
          .eq('user_id', user.id)
          .maybeSingle();

        const isMember = !!membership && membership.payment_status !== 'left' && (membership.payment_status === 'active' || (isFreeCircle && membership.payment_status !== 'cancelled'));
        const paymentStatus = subscription?.status as MembershipStatus['paymentStatus'] || membership?.payment_status as MembershipStatus['paymentStatus'];
        
        // User has access if they are guide, active member, or it's a free circle they've joined (and haven't left)
        const hasAccess = isGuide || isMember || (isFreeCircle && !!membership && membership.payment_status !== 'left');

        setStatus({
          isMember,
          isGuide,
          paymentStatus,
          subscriptionId: subscription?.stripe_subscription_id || null,
          currentPeriodEnd: subscription?.current_period_end || null,
          cancelAtPeriodEnd: subscription?.cancel_at_period_end || false,
          loading: false,
          hasAccess,
        });
      } catch (error) {
        console.error('Error checking membership:', error);
        setStatus(prev => ({ ...prev, loading: false }));
      }
    };

    checkMembership();
  }, [circleId, user]);

  return status;
}
