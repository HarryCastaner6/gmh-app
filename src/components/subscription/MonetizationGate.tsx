import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SUBSCRIPTION_PLANS, SubscriptionPlan } from '@/types/subscription';
import { Lock, DollarSign, TrendingDown, Crown, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MonetizationGateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectPlan?: (plan: SubscriptionPlan) => void;
}

export function MonetizationGate({ 
  open, 
  onOpenChange,
  onSelectPlan 
}: MonetizationGateProps) {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);

  const handleSelectPlan = (plan: SubscriptionPlan) => {
    setSelectedPlan(plan);
    if (onSelectPlan) {
      onSelectPlan(plan);
    } else {
      // Navigate to checkout
      navigate(`/checkout?plan=${plan}`);
    }
    onOpenChange(false);
  };

  const monetizablePlans = ['starter', 'pro', 'partner'] as const;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2 text-amber-500 mb-2">
            <Lock className="h-5 w-5" />
            <Badge variant="outline" className="border-amber-500 text-amber-500">
              Upgrade Required
            </Badge>
          </div>
          <DialogTitle className="text-2xl">
            Unlock Circle Monetization
          </DialogTitle>
          <DialogDescription className="text-base">
            To charge for circle memberships, you'll need to upgrade from the Free plan.
            Choose the plan that works best for your expected earnings.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 mt-4 md:grid-cols-3">
          {monetizablePlans.map((planKey) => {
            const plan = SUBSCRIPTION_PLANS[planKey];
            const isFoundingMember = planKey === 'partner';
            const isPro = planKey === 'pro';
            const isStarter = planKey === 'starter';

            return (
              <Card
                key={planKey}
                className={cn(
                  'relative cursor-pointer transition-all hover:shadow-md',
                  selectedPlan === planKey && 'ring-2 ring-primary',
                  isFoundingMember && 'border-amber-400'
                )}
                onClick={() => setSelectedPlan(planKey)}
              >
                {isFoundingMember && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-amber-400 text-black">
                    <Crown className="h-3 w-3 mr-1" />
                    Best Value
                  </Badge>
                )}
                
                {isStarter && (
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary">
                    <TrendingDown className="h-3 w-3 mr-1" />
                    Lowest Fee
                  </Badge>
                )}

                <CardContent className="pt-6">
                  <div className="text-center mb-4">
                    <h3 className="font-semibold text-lg">{plan.name}</h3>
                    <p className="text-2xl font-bold mt-1">{plan.priceLabel}</p>
                    <div className="mt-2 inline-flex items-center gap-1 text-sm">
                      <DollarSign className="h-4 w-4" />
                      <span className="font-medium">{plan.transactionFee}% fee</span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {plan.highlights.slice(0, 4).map((highlight, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="w-full mt-4"
                    variant={selectedPlan === planKey ? 'default' : 'outline'}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPlan(planKey);
                    }}
                  >
                    {isFoundingMember ? 'Join Partners' : `Choose ${plan.name}`}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-4 p-4 bg-muted/50 rounded-lg">
          <p className="text-sm text-muted-foreground text-center">
            💡 <strong>Tip:</strong> Basic Circle Upgrade offers a 7% transaction fee.
            The Partner option ($1,497 introductory / $2,997 standard) pays for itself with 0% fees forever.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
