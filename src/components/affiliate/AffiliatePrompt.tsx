import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, TrendingUp, DollarSign, X } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';

interface AffiliatePromptProps {
  onDismiss?: () => void;
  variant?: 'banner' | 'card';
}

export function AffiliatePrompt({ onDismiss, variant = 'banner' }: AffiliatePromptProps) {
  const { user } = useAuth();
  const { profile, refetch } = useUserProfile();
  const [loading, setLoading] = useState(false);

  const registerAsAffiliate = async () => {
    if (!user?.id || !user?.email || !profile?.full_name) {
      toast.error('Please complete your profile first');
      return;
    }

    try {
      setLoading(true);
      
      // Start Stripe Connect onboarding FIRST — affiliate status is only granted
      // after they complete Connect setup (handled on return via URL param)
      toast.info('Setting up your Stripe payout account...');
      
      const { data: connectData, error: connectError } = await supabase.functions.invoke('stripe-connect-onboard', {
        body: { returnPath: '/affiliate' }
      });

      if (connectError || !connectData?.url) {
        console.error('Stripe Connect error:', connectError);
        toast.error('Failed to start Stripe Connect setup. Please try again.');
        return;
      }

      // Redirect to Stripe Connect onboarding
      // On successful return, the affiliate page will detect ?stripe_connected=true
      // and mark the user as an affiliate
      window.location.href = connectData.url;
    } catch (error) {
      console.error('Affiliate registration error:', error);
      toast.error('Failed to start affiliate registration');
    } finally {
      setLoading(false);
    }
  };

  if (variant === 'banner') {
    return (
      <div className="bg-gradient-to-r from-gmh-amber/10 to-gmh-slate/10 border border-gmh-amber/20 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gmh-slate">Earn with Every Referral</h3>
              <p className="text-sm text-muted-foreground">
                Join our affiliate program and earn 20% commission on partner referrals
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              onClick={registerAsAffiliate} 
              disabled={loading}
              size="sm"
              className="bg-gmh-amber hover:bg-gmh-amber/90"
            >
              {loading ? 'Joining...' : 'Join Program'}
            </Button>
            {onDismiss && (
              <Button 
                onClick={onDismiss}
                variant="ghost" 
                size="sm"
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-gmh-amber/5 to-gmh-slate/5 border-gmh-amber/20">
      <CardContent className="p-6">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-gmh-amber rounded-full flex items-center justify-center mx-auto">
            <Users className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-gmh-slate mb-2">
              Start Earning as an Affiliate
            </h3>
            <p className="text-muted-foreground mb-4">
              Share Get Myself Help with your network and earn commissions on every successful referral.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 bg-white/50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-gmh-amber mx-auto mb-1" />
              <div className="text-sm font-medium">20%</div>
              <div className="text-xs text-muted-foreground">Commission</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg">
              <DollarSign className="w-6 h-6 text-gmh-amber mx-auto mb-1" />
              <div className="text-sm font-medium">$50</div>
              <div className="text-xs text-muted-foreground">Min Payout</div>
            </div>
            <div className="p-3 bg-white/50 rounded-lg">
              <Users className="w-6 h-6 text-gmh-amber mx-auto mb-1" />
              <div className="text-sm font-medium">Life</div>
              <div className="text-xs text-muted-foreground">Cookie</div>
            </div>
          </div>

          <Button 
            onClick={registerAsAffiliate} 
            disabled={loading}
            className="w-full bg-gmh-amber hover:bg-gmh-amber/90"
          >
            {loading ? 'Registering...' : 'Join Affiliate Program'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}