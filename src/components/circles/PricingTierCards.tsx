import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, Crown, Sparkles, Zap, Users } from "lucide-react";

interface PricingTierCardsProps {
  onSelectTier: (tier: string, priceCents: number, message: string) => void;
  currentPlan?: string | null;
  isFoundingMember?: boolean;
  disabled?: boolean;
}

const MONETIZATION_TIERS = [
  {
    id: "free",
    name: "Free Circle",
    price: 0,
    priceLabel: "Free",
    description: "Perfect for community building without monetization",
    platformFee: "N/A",
    revenueShare: "N/A",
    features: [
      "Unlimited members",
      "Basic Scout AI",
      "Community conversations",
      "No payment setup needed"
    ],
    color: "border-muted bg-muted/20",
    iconColor: "text-muted-foreground",
    icon: Users,
    message: "I'd like to create a free circle",
  },
  {
    id: "starter",
    name: "Starter",
    price: 7,
    priceLabel: "$7/month",
    description: "Start monetizing your expertise",
    platformFee: "9%",
    revenueShare: "91%",
    features: [
      "Unlimited members",
      "Enhanced Scout AI",
      "Accept member payments",
      "91% revenue share"
    ],
    color: "border-primary/50 bg-primary/5",
    iconColor: "text-primary",
    icon: Sparkles,
    message: "I'd like the Starter plan at $7/month",
    popular: true,
  },
  {
    id: "pro",
    name: "Pro",
    price: 97,
    priceLabel: "$97/month",
    description: "For serious mentors with high engagement",
    platformFee: "2.7%",
    revenueShare: "97.3%",
    features: [
      "Unlimited members",
      "Full SmartMatch AI",
      "Priority support",
      "97.3% revenue share"
    ],
    color: "border-amber-500/50 bg-amber-500/5",
    iconColor: "text-amber-600",
    icon: Zap,
    message: "I'd like the Pro plan at $97/month",
  },
  {
    id: "partner",
    name: "Partner",
    price: 997,
    priceLabel: "$997 one-time",
    description: "Lifetime access with maximum earnings",
    platformFee: "0%",
    revenueShare: "100%",
    features: [
      "Unlimited members",
      "Full SmartMatch AI",
      "0% platform fee forever",
      "Keep 100% of revenue"
    ],
    color: "border-gmh-amber/50 bg-gmh-amber/5",
    iconColor: "text-gmh-amber",
    icon: Crown,
    message: "I'm interested in becoming a Partner",
    premium: true,
  },
];

export function PricingTierCards({ 
  onSelectTier, 
  currentPlan, 
  isFoundingMember, 
  disabled 
}: PricingTierCardsProps) {
  const handleSelectTier = (tier: typeof MONETIZATION_TIERS[0]) => {
    // For free circles, we pass 0 cents
    // For paid tiers, the price in the wizard is the membership price the user wants to charge
    // NOT the hosting tier price - we're just selecting the tier
    onSelectTier(tier.id, 0, tier.message);
  };

  // If user is a partner, show that they have it
  const userTier = isFoundingMember ? "partner" : currentPlan;

  return (
    <div className="space-y-3 mt-4">
      <p className="text-sm font-medium text-muted-foreground px-1">
        Choose your monetization plan:
      </p>
      <div className="grid gap-3">
        {MONETIZATION_TIERS.map((tier) => {
          const Icon = tier.icon;
          const isCurrentPlan = userTier === tier.id || (userTier === "free" && tier.id === "free");
          const isUpgrade = !isFoundingMember && (
            (currentPlan === "free" && tier.id !== "free") ||
            (currentPlan === "starter" && (tier.id === "pro" || tier.id === "partner")) ||
            (currentPlan === "pro" && tier.id === "partner")
          );
          
          return (
            <Card 
              key={tier.id}
              className={`relative cursor-pointer transition-all hover:shadow-md ${tier.color} ${
                disabled ? "opacity-50 pointer-events-none" : ""
              }`}
              onClick={() => !disabled && handleSelectTier(tier)}
            >
              {tier.popular && (
                <Badge className="absolute -top-2 left-4 bg-primary text-primary-foreground text-xs">
                  Most Popular
                </Badge>
              )}
              {tier.premium && (
                <Badge className="absolute -top-2 left-4 bg-gmh-amber text-gmh-slate text-xs">
                  Best Value
                </Badge>
              )}
              {isCurrentPlan && (
                <Badge className="absolute -top-2 right-4 bg-green-500 text-white text-xs">
                  <Check className="h-3 w-3 mr-1" /> Your Plan
                </Badge>
              )}
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg bg-background ${tier.iconColor}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold">{tier.name}</h4>
                      <span className="font-bold text-sm whitespace-nowrap">{tier.priceLabel}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{tier.description}</p>
                    
                    {/* Revenue share highlight for paid tiers */}
                    {tier.id !== "free" && (
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="outline" className="text-xs bg-background">
                          {tier.revenueShare} you keep
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          ({tier.platformFee} platform fee)
                        </span>
                      </div>
                    )}
                    
                    {/* Features list */}
                    <ul className="mt-2 grid grid-cols-2 gap-1">
                      {tier.features.map((feature, idx) => (
                        <li key={idx} className="text-xs text-muted-foreground flex items-center gap-1">
                          <Check className="h-3 w-3 text-green-500 shrink-0" />
                          <span className="truncate">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                {/* CTA hint */}
                <div className="mt-3 pt-3 border-t border-border/50">
                  <Button 
                    variant={isCurrentPlan ? "secondary" : "outline"} 
                    size="sm" 
                    className="w-full text-xs"
                    disabled={disabled}
                  >
                    {isCurrentPlan ? "Continue with this plan" : isUpgrade ? `Upgrade to ${tier.name}` : `Select ${tier.name}`}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <p className="text-xs text-muted-foreground text-center px-4">
        Click a plan to continue. You can set your custom membership price in the next step.
      </p>
    </div>
  );
}
