import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionPlan, SUBSCRIPTION_PLANS } from '@/types/subscription';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Loader2, Star, Zap, Crown, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { FoundingMemberBadge } from './FoundingMemberBadge';

interface PlanCardProps {
  plan: SubscriptionPlan;
  isCurrentPlan: boolean;
  isRecommended?: boolean;
  onUpgrade: (plan: SubscriptionPlan) => void;
  isLoading: boolean;
}

function PlanCard({ plan, isCurrentPlan, isRecommended, onUpgrade, isLoading }: PlanCardProps) {
  const details = SUBSCRIPTION_PLANS[plan];
  
  const getPlanIcon = () => {
    switch (plan) {
      case 'free': return null;
      case 'starter': return <Zap className="w-5 h-5" />;
      case 'pro': return <Star className="w-5 h-5" />;
      case 'partner': return <Crown className="w-5 h-5" />;
    }
  };

  return (
    <Card className={`relative flex flex-col ${isCurrentPlan ? 'border-primary ring-2 ring-primary/20' : ''} ${isRecommended ? 'border-amber-500' : ''}`}>
      {isCurrentPlan && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
          Current Plan
        </Badge>
      )}
      {isRecommended && !isCurrentPlan && (
        <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500">
          Recommended
        </Badge>
      )}
      
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-center gap-2 mb-2">
          {getPlanIcon()}
          <CardTitle className="text-xl">{details.name}</CardTitle>
        </div>
        <div className="text-3xl font-bold text-primary">
          {details.priceLabel}
        </div>
        <CardDescription>{details.description}</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1">
        <ul className="space-y-3">
          {details.highlights.map((highlight, i) => (
            <li key={i} className="flex items-start gap-2">
              <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
              <span className="text-sm">{highlight}</span>
            </li>
          ))}
        </ul>
        
        {details.canMonetize && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <div className="text-sm font-medium">Transaction Fee</div>
            <div className="text-2xl font-bold text-primary">{details.transactionFee}%</div>
          </div>
        )}
      </CardContent>
      
      <CardFooter>
        {isCurrentPlan ? (
          <Button disabled className="w-full" variant="outline">
            Current Plan
          </Button>
        ) : plan === 'free' ? (
          <Button disabled className="w-full" variant="ghost">
            Included
          </Button>
        ) : (
          <Button 
            className="w-full" 
            onClick={() => onUpgrade(plan)}
            disabled={isLoading}
          >
            {isLoading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>
            ) : (
              <>Upgrade <ArrowRight className="w-4 h-4 ml-2" /></>
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export function PlanSelector() {
  const { user } = useAuth();
  const { plan: currentPlan, isFoundingMember, foundingMemberNumber, foundingMemberWave, refetch } = useSubscription();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<SubscriptionPlan | null>(null);

  const handleUpgrade = async (plan: SubscriptionPlan) => {
    if (!user) {
      toast.error('Please sign in to upgrade');
      navigate('/auth');
      return;
    }

    setIsLoading(true);
    setLoadingPlan(plan);

    try {
      const { data, error } = await supabase.functions.invoke('create-plan-checkout', {
        body: { plan }
      });

      if (error) throw error;
      
      if (data?.url) {
        // Redirect to Stripe checkout
        window.location.href = data.url;
      } else {
        throw new Error('No checkout URL received');
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to start checkout');
    } finally {
      setIsLoading(false);
      setLoadingPlan(null);
    }
  };

  // If partner, show special status
  if (isFoundingMember) {
    return (
      <Card className="border-amber-500/50 bg-gradient-to-br from-amber-50 to-background">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <FoundingMemberBadge 
              memberNumber={foundingMemberNumber || undefined} 
              wave={foundingMemberWave || undefined}
              size="lg"
            />
          </div>
          <CardTitle className="text-2xl">Partner</CardTitle>
          <CardDescription>
            You have lifetime access to all Get Myself Help features with the lowest transaction fees.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="p-4 bg-background rounded-lg">
              <div className="text-3xl font-bold text-primary">0%</div>
              <div className="text-sm text-muted-foreground">Transaction Fee</div>
            </div>
            <div className="p-4 bg-background rounded-lg">
              <div className="text-3xl font-bold text-primary">∞</div>
              <div className="text-sm text-muted-foreground">Storage</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const plans: SubscriptionPlan[] = ['free', 'starter', 'pro', 'partner'];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold">Choose Your Plan</h2>
        <p className="text-muted-foreground">
          Start free, upgrade when you're ready to monetize
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => (
          <PlanCard
            key={plan}
            plan={plan}
            isCurrentPlan={currentPlan === plan}
            isRecommended={plan === 'starter' && currentPlan === 'free'}
            onUpgrade={handleUpgrade}
            isLoading={isLoading && loadingPlan === plan}
          />
        ))}
      </div>
    </div>
  );
}
