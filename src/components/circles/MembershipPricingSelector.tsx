import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DollarSign, Users, Repeat, ShoppingCart } from "lucide-react";

interface MembershipPricingSelectorProps {
  onSelectPricing: (message: string) => void;
  disabled?: boolean;
}

export function MembershipPricingSelector({ onSelectPricing, disabled }: MembershipPricingSelectorProps) {
  const [customPrice, setCustomPrice] = useState("");
  const [billingType, setBillingType] = useState<"monthly" | "yearly" | "one_time">("monthly");

  const handleFreeSelect = () => {
    onSelectPricing("I'd like to make my circle free for members to join");
  };

  const handleCustomPriceSubmit = () => {
    const price = parseFloat(customPrice);
    if (isNaN(price) || price <= 0) return;
    
    if (billingType === "one_time") {
      onSelectPricing(`I'd like to charge $${price} as a one-time fee for members to join`);
    } else {
      onSelectPricing(`I'd like to charge $${price} per ${billingType === "yearly" ? "year" : "month"} for members to join`);
    }
  };

  const quickPrices = [
    { label: "$9/mo", price: 9, period: "monthly" as const },
    { label: "$19/mo", price: 19, period: "monthly" as const },
    { label: "$49/mo", price: 49, period: "monthly" as const },
    { label: "$99/mo", price: 99, period: "monthly" as const },
  ];

  return (
    <div className="space-y-3 mt-4">
      <p className="text-sm font-medium text-muted-foreground px-1">
        Set your circle's membership price — what members pay to join:
      </p>

      {/* Free option */}
      <Card
        className="cursor-pointer transition-all hover:shadow-md border-muted bg-muted/20"
        onClick={() => !disabled && handleFreeSelect()}
      >
        <CardContent className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-background text-muted-foreground">
            <Users className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold">Free Circle</h4>
            <p className="text-xs text-muted-foreground">No charge — open to everyone</p>
          </div>
          <Button variant="outline" size="sm" disabled={disabled}>Select</Button>
        </CardContent>
      </Card>

      {/* Custom price */}
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            <h4 className="font-semibold">Set a Custom Price</h4>
          </div>

          {/* Quick price buttons */}
          <div className="flex flex-wrap gap-2">
            {quickPrices.map((qp) => (
              <Button
                key={qp.label}
                variant="outline"
                size="sm"
                disabled={disabled}
                className="text-xs"
                onClick={() => {
                  setCustomPrice(qp.price.toString());
                  setBillingType(qp.period);
                }}
              >
                {qp.label}
              </Button>
            ))}
          </div>

          {/* Custom input */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
              <Input
                type="number"
                min="1"
                step="1"
                placeholder="Enter price"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="pl-7"
                disabled={disabled}
              />
            </div>
            <div className="flex gap-1">
              <Button
                variant={billingType === "monthly" ? "default" : "outline"}
                size="sm"
                className="text-xs"
                onClick={() => setBillingType("monthly")}
                disabled={disabled}
              >
                <Repeat className="h-3 w-3 mr-1" />
                /mo
              </Button>
              <Button
                variant={billingType === "yearly" ? "default" : "outline"}
                size="sm"
                className="text-xs"
                onClick={() => setBillingType("yearly")}
                disabled={disabled}
              >
                /yr
              </Button>
              <Button
                variant={billingType === "one_time" ? "default" : "outline"}
                size="sm"
                className="text-xs"
                onClick={() => setBillingType("one_time")}
                disabled={disabled}
              >
                <ShoppingCart className="h-3 w-3 mr-1" />
                Once
              </Button>
            </div>
          </div>

          <Button 
            className="w-full" 
            size="sm" 
            disabled={disabled || !customPrice || parseFloat(customPrice) <= 0}
            onClick={handleCustomPriceSubmit}
          >
            Set Price: ${customPrice || "0"}{billingType === "monthly" ? "/month" : billingType === "yearly" ? "/year" : " one-time"}
          </Button>

          {customPrice && parseFloat(customPrice) > 0 && (
            <p className="text-xs text-muted-foreground text-center">
              Your revenue share depends on your account plan (91%–100%). You can upgrade your account plan anytime from the Billing section.
            </p>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center px-4">
        This is the price <strong>members pay you</strong> to join your circle. Your account plan (which determines platform fees) can be managed separately in Billing.
      </p>
    </div>
  );
}
