import { Check, Users, Sparkles, Radio, MessageSquare, Crown, Zap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePlanLimits } from "@/hooks/usePlanLimits";
import { PlanTier, formatPlanPrice, getAILevelDisplayName, getCircleModeDisplayName } from "@/lib/circlePlanConfig";

interface PlanSelectorProps {
  selectedPlan: PlanTier;
  onSelectPlan: (plan: PlanTier) => void;
}

export function PlanSelector({ selectedPlan, onSelectPlan }: PlanSelectorProps) {
  const { data: plans, isLoading } = usePlanLimits();

  if (isLoading || !plans) {
    return (
      <div className="grid gap-4 md:grid-cols-3">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="h-6 bg-muted rounded w-3/4" />
              <div className="h-8 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[...Array(4)].map((_, j) => (
                  <div key={j} className="h-4 bg-muted rounded" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const getPlanIcon = (planId: PlanTier) => {
    switch (planId) {
      case 'community': return <Users className="h-5 w-5" />;
      case 'starter': return <Zap className="h-5 w-5" />;
      case 'pro': return <Crown className="h-5 w-5" />;
      default: return <Users className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          Start free and upgrade as you grow
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const isSelected = selectedPlan === plan.planId;
          const isFree = plan.priceCents === 0;

          return (
            <Card
              key={plan.planId}
              className={cn(
                "cursor-pointer transition-all hover:shadow-md relative",
                isSelected && "ring-2 ring-primary shadow-lg",
                plan.planId === 'pro' && "border-primary/50"
              )}
              onClick={() => onSelectPlan(plan.planId)}
            >
              {plan.planId === 'pro' && (
                <Badge className="absolute -top-2 right-4 bg-primary">Most Popular</Badge>
              )}
              
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getPlanIcon(plan.planId)}
                    <CardTitle className="text-lg">{plan.planName}</CardTitle>
                  </div>
                  {isSelected && <Check className="h-5 w-5 text-primary" />}
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">{formatPlanPrice(plan.priceCents)}</span>
                  {!isFree && <span className="text-muted-foreground">/mo</span>}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <CardDescription className="min-h-[48px]">
                  {plan.description}
                </CardDescription>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>Unlimited members</span>
                  </div>
                  
                  {plan.maxCirclesPerMentor > 1 && (
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span>Up to {plan.maxCirclesPerMentor} circles</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-muted-foreground" />
                    <span>{getAILevelDisplayName(plan.aiLevel)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t space-y-1">
                  {plan.highlights?.slice(0, 4).map((highlight, idx) => (
                    <p key={idx} className="text-xs text-muted-foreground flex items-center gap-1">
                      <Check className="h-3 w-3 text-primary" />
                      {highlight}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}