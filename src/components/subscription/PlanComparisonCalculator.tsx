import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  SUBSCRIPTION_PLANS, 
  calculateMonthlyCosts, 
  calculateBreakeven,
  SubscriptionPlan 
} from '@/types/subscription';
import { Check, TrendingUp, Calculator, Crown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PlanComparisonCalculatorProps {
  onSelectPlan?: (plan: SubscriptionPlan) => void;
  currentPlan?: SubscriptionPlan;
}

export function PlanComparisonCalculator({ 
  onSelectPlan, 
  currentPlan = 'free' 
}: PlanComparisonCalculatorProps) {
  const [monthlyRevenue, setMonthlyRevenue] = useState(500);
  const [memberCount, setMemberCount] = useState(10);
  const [membershipPrice, setMembershipPrice] = useState(50);

  // Calculate revenue from inputs - recalculate when inputs change
  const calculatedRevenue = memberCount * membershipPrice;
  // Use calculatedRevenue when member inputs are filled, otherwise use slider
  const effectiveRevenue = (memberCount > 0 && membershipPrice > 0) ? calculatedRevenue : monthlyRevenue;

  // Sync slider when inputs change
  const handleMemberCountChange = (val: number) => {
    setMemberCount(val);
    if (val > 0 && membershipPrice > 0) {
      setMonthlyRevenue(val * membershipPrice);
    }
  };
  const handleMembershipPriceChange = (val: number) => {
    setMembershipPrice(val);
    if (memberCount > 0 && val > 0) {
      setMonthlyRevenue(memberCount * val);
    }
  };

  // Get recommended plan
  const recommendedPlan = calculateBreakeven(effectiveRevenue);

  // Calculate costs for each plan
  const planComparisons = (['free', 'starter', 'pro', 'partner'] as SubscriptionPlan[]).map(plan => ({
    plan,
    details: SUBSCRIPTION_PLANS[plan],
    costs: calculateMonthlyCosts(plan, effectiveRevenue),
  }));

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            Plan Comparison Calculator
          </CardTitle>
          <CardDescription>
            Enter your expected monthly earnings to see which plan saves you the most money
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Revenue Calculator */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="memberCount">Number of paying members</Label>
              <Input
                id="memberCount"
                type="number"
                value={memberCount}
                onChange={(e) => handleMemberCountChange(parseInt(e.target.value) || 0)}
                min={0}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="membershipPrice">Monthly membership price ($)</Label>
              <Input
                id="membershipPrice"
                type="number"
                value={membershipPrice}
                onChange={(e) => handleMembershipPriceChange(parseInt(e.target.value) || 0)}
                min={0}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Or set monthly revenue directly</Label>
              <span className="text-lg font-bold text-primary">
                ${effectiveRevenue.toLocaleString()}/month
              </span>
            </div>
            <Slider
              value={[monthlyRevenue]}
              onValueChange={([value]) => setMonthlyRevenue(value)}
              max={10000}
              step={100}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>$0</span>
              <span>$10,000+</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Comparison Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {planComparisons.map(({ plan, details, costs }) => {
          const isRecommended = plan === recommendedPlan && effectiveRevenue > 0;
          const isCurrent = plan === currentPlan;
          const cannotMonetize = plan === 'free' && effectiveRevenue > 0;

          return (
            <Card 
              key={plan}
              className={cn(
                'relative transition-all',
                isRecommended && 'ring-2 ring-primary shadow-lg',
                isCurrent && 'bg-muted/30'
              )}
            >
              {isRecommended && (
                <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Best Value
                </Badge>
              )}
              
              {plan === 'partner' && (
                <Badge className="absolute -top-2 right-2 bg-amber-400 text-black">
                  <Crown className="h-3 w-3 mr-1" />
                  Limited
                </Badge>
              )}

              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{details.name}</CardTitle>
                <CardDescription className="text-xl font-bold">
                  {details.priceLabel}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {cannotMonetize ? (
                  <div className="py-4 text-center text-muted-foreground">
                    <p className="font-medium text-destructive">Cannot monetize</p>
                    <p className="text-xs">Upgrade to charge for memberships</p>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Monthly fee:</span>
                      <span className="font-medium">
                        ${costs.subscriptionFee.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Transaction fees ({details.transactionFee}%):</span>
                      <span className="font-medium">
                        ${costs.transactionFees.toFixed(2)}
                      </span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-bold">
                      <span>Total costs:</span>
                      <span className="text-destructive">
                        -${costs.total.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-primary">
                      <span>You keep:</span>
                      <span>${costs.netRevenue.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                <ul className="space-y-1 text-xs text-muted-foreground">
                  {details.highlights.slice(0, 3).map((highlight, i) => (
                    <li key={i} className="flex items-start gap-1">
                      <Check className="h-3 w-3 mt-0.5 text-primary shrink-0" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                {onSelectPlan && plan !== 'free' && (
                  <Button
                    className="w-full"
                    variant={isRecommended ? 'default' : 'outline'}
                    onClick={() => onSelectPlan(plan)}
                    disabled={isCurrent}
                  >
                    {isCurrent ? 'Current Plan' : `Choose ${details.name}`}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Breakeven Insight */}
      <Card className="bg-muted/30">
        <CardContent className="pt-6">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-full bg-primary/10">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">Breakeven Analysis</h4>
              <p className="text-sm text-muted-foreground mt-1">
                {effectiveRevenue === 0 ? (
                  'Start with the Free plan to explore. Upgrade when you\'re ready to monetize.'
                ) : effectiveRevenue < 1429 ? (
                  <>
                    At ${effectiveRevenue.toLocaleString()}/month revenue, the <strong>Basic Circle Upgrade</strong> ($7/month + 7% fee) 
                    gives you the best value. Upgrade to Professional when you exceed ~$2,093/month to benefit from the lower 2.7% transaction fee.
                  </>
                ) : (
                  <>
                    At ${effectiveRevenue.toLocaleString()}/month revenue, the <strong>Professional Circle Upgrade</strong> ($97/month + 2.7% fee) 
                    gives you the best value. The lower transaction fee saves you more than the higher monthly cost.
                  </>
                )}
              </p>
              {effectiveRevenue >= 1000 && (
                <p className="text-sm text-amber-600 mt-2 font-medium">
                  💡 Consider the Partner option for lifetime access and no monthly fees!
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
