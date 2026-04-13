import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useSubscription } from "@/hooks/useSubscription";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  DollarSign, 
  Users, 
  Lock, 
  AlertCircle, 
  ExternalLink, 
  CheckCircle2,
  Sparkles,
  CreditCard,
  ArrowRight,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";

interface CircleMembershipSettingsProps {
  circleId: string;
  initialPriceCents: number;
  initialPricingModel: string | null;
  initialMaxMembers: number;
  initialVisibility: string;
  initialRequiresApproval: boolean;
  initialIsActive: boolean;
  onUpdate: (updates: Record<string, unknown>) => Promise<void>;
}

interface MentorStripeStatus {
  hasStripeConnect: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  accountId: string | null;
}

export function CircleMembershipSettings({
  circleId,
  initialPriceCents,
  initialPricingModel,
  initialMaxMembers,
  initialVisibility,
  initialRequiresApproval,
  initialIsActive,
  onUpdate,
}: CircleMembershipSettingsProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { canMonetize, plan, transactionFeePercentage, isFoundingMember, loading: subscriptionLoading } = useSubscription();
  
  // A circle is currently free if pricing_model is 'free' OR price is 0
  const isCurrentlyFree = initialPricingModel === 'free' || initialPriceCents === 0;
  
  // For free circles, show price as 0 even if DB has leftover values
  const [priceCents, setPriceCents] = useState(isCurrentlyFree ? 0 : initialPriceCents);
  const [maxMembers, setMaxMembers] = useState(initialMaxMembers);
  const [visibility, setVisibility] = useState(initialVisibility);
  const [requiresApproval, setRequiresApproval] = useState(initialRequiresApproval);
  const [isActive, setIsActive] = useState(initialIsActive);
  const [stripeStatus, setStripeStatus] = useState<MentorStripeStatus | null>(null);
  const [checkingStripe, setCheckingStripe] = useState(true);
  const [saving, setSaving] = useState(false);
  const [connectingStripe, setConnectingStripe] = useState(false);

  // Check mentor's Stripe Connect status
  useEffect(() => {
    const checkStripeStatus = async () => {
      if (!user) return;
      
      try {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select(`
            stripe_connect_account_id,
            stripe_connect_charges_enabled,
            stripe_connect_payouts_enabled
          `)
          .eq("id", user.id)
          .single();

        if (error) throw error;

        setStripeStatus({
          hasStripeConnect: !!profile?.stripe_connect_account_id,
          chargesEnabled: profile?.stripe_connect_charges_enabled || false,
          payoutsEnabled: profile?.stripe_connect_payouts_enabled || false,
          accountId: profile?.stripe_connect_account_id,
        });
      } catch (error) {
        console.error("Error checking Stripe status:", error);
      } finally {
        setCheckingStripe(false);
      }
    };

    checkStripeStatus();
  }, [user]);

  const handlePriceUpdate = async () => {
    // Block pricing changes if user can't monetize
    if (priceCents > 0 && !canMonetizeCircle) {
      toast({
        title: "Upgrade Required",
        description: "You need to upgrade your plan and connect Stripe to set a price.",
        variant: "destructive",
      });
      setPriceCents(0); // Reset to 0
      return;
    }

    setSaving(true);
    try {
      // When setting a price > 0, also update pricing_model to 'subscription'
      // When setting price to 0, update pricing_model to 'free'
      const pricingModel = priceCents > 0 ? 'subscription' : 'free';
      await onUpdate({ price_cents: priceCents, pricing_model: pricingModel });
      toast({
        title: "Price Updated",
        description: priceCents > 0 
          ? `Circle price set to $${(priceCents / 100).toFixed(2)}/month`
          : "Circle is now free",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleStartStripeOnboarding = async () => {
    if (connectingStripe) return; // Prevent double-clicks
    
    setConnectingStripe(true);
    try {
      const { data, error } = await supabase.functions.invoke("stripe-connect-onboard", {
        body: { returnPath: `/circles/${circleId}/manage` }
      });
      if (error) throw error;
      
      if (data?.url) {
        // Use same-tab navigation to avoid popup blockers
        window.location.href = data.url;
      } else {
        throw new Error("No onboarding URL received");
      }
    } catch (error: any) {
      setConnectingStripe(false);
      toast({
        title: "Error",
        description: error.message || "Failed to start Stripe onboarding",
        variant: "destructive",
      });
    }
    // Don't reset connectingStripe on success - we're navigating away
  };

  // Calculate what mentor receives after platform fee
  const mentorRevenue = priceCents > 0 ? priceCents * ((100 - transactionFeePercentage) / 100) : 0;
  const platformFee = priceCents > 0 ? priceCents * (transactionFeePercentage / 100) : 0;

  // Can monetize = has proper plan AND Stripe Connect is ready
  const canMonetizeCircle = canMonetize && stripeStatus?.chargesEnabled;
  const wantsToBePaid = priceCents > 0;

  if (checkingStripe || subscriptionLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Monetization Status Banner */}
      {isCurrentlyFree && !canMonetizeCircle && (
        <Alert className="border-amber-200 bg-amber-50">
          <Lock className="h-4 w-4 text-amber-600" />
          <AlertTitle className="text-amber-800">Monetization Locked</AlertTitle>
          <AlertDescription className="text-amber-700">
            To charge for your circle, you need:
            <ul className="list-disc list-inside mt-2 space-y-1">
              {!canMonetize && (
                <li>
                  <strong>Upgrade to Starter or Pro plan</strong> - 
                  <Button variant="link" className="p-0 h-auto text-amber-800 underline" onClick={() => navigate("/pricing")}>
                    View Plans
                  </Button>
                </li>
              )}
              {canMonetize && !stripeStatus?.chargesEnabled && (
                <li>
                  <strong>Connect your Stripe account</strong> to receive payments
                </li>
              )}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Stripe Connect Status */}
      {canMonetize && (
        <Card className={stripeStatus?.chargesEnabled ? "border-green-200" : "border-amber-200"}>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard className="h-5 w-5" />
              Payment Setup
              {stripeStatus?.chargesEnabled ? (
                <Badge className="bg-green-100 text-green-800 ml-2">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Connected
                </Badge>
              ) : (
                <Badge variant="outline" className="border-amber-500 text-amber-600 ml-2">
                  Setup Required
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stripeStatus?.chargesEnabled ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Your Stripe account is connected and ready to receive payments.
                </p>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span>Charges enabled</span>
                </div>
                {stripeStatus?.payoutsEnabled && (
                  <div className="flex items-center gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span>Payouts enabled</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Connect your Stripe account to start accepting payments for your circle.
                </p>
                <Button 
                  onClick={handleStartStripeOnboarding} 
                  className="w-full"
                  disabled={connectingStripe}
                >
                  {connectingStripe ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Connect Stripe Account
                    </>
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Pricing Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Membership Pricing
          </CardTitle>
          <CardDescription>
            Set the membership price your members will pay. The platform fee (based on your hosting plan) is deducted separately — your members only see the price you set.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="price">Monthly Price ($)</Label>
              <div className="flex gap-3">
                <Input
                  id="price"
                  type="number"
                  min={0}
                  step={1}
                  value={priceCents / 100}
                  onChange={(e) => setPriceCents(Math.max(0, parseInt(e.target.value) || 0) * 100)}
                  disabled={!canMonetizeCircle && priceCents > 0}
                  className="max-w-[150px]"
                />
                <Button 
                  onClick={handlePriceUpdate}
                  disabled={saving || priceCents === initialPriceCents || (!canMonetizeCircle && priceCents > 0)}
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Price"}
                </Button>
              </div>
              {priceCents === 0 && (
                <p className="text-sm text-muted-foreground">
                  Free circle - members can join without payment
                </p>
              )}
            </div>

            {/* Revenue Split Display */}
            {canMonetizeCircle && priceCents > 0 && (
              <div className="rounded-lg border bg-gradient-to-r from-green-50 to-emerald-50 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-green-600" />
                  <span className="font-semibold text-green-800">Revenue Split</span>
                  {isFoundingMember && (
                    <Badge className="bg-amber-100 text-amber-800">Partner Bonus</Badge>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white rounded-lg p-3 border border-green-200">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">You Receive</p>
                    <p className="text-2xl font-bold text-green-700">
                      ${(mentorRevenue / 100).toFixed(2)}
                    </p>
                    <p className="text-sm text-green-600">
                      {(100 - transactionFeePercentage).toFixed(1)}% of subscription
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">Platform Fee</p>
                    <p className="text-2xl font-bold text-gray-600">
                      ${(platformFee / 100).toFixed(2)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {transactionFeePercentage.toFixed(1)}% for FYM
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  {plan === "pro" || isFoundingMember 
                    ? "You're on the Pro rate with the lowest platform fees!"
                    : "Upgrade to Pro to reduce your platform fee from 9% to 2.7%"
                  }
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Member Capacity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Member Capacity
          </CardTitle>
          <CardDescription>
            By default, your circle has unlimited members. Optionally set a manual cap for exclusivity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="max_members">Member Cap (optional)</Label>
            <Input
              id="max_members"
              type="number"
              min={0}
              value={maxMembers}
              onChange={(e) => setMaxMembers(Math.max(0, parseInt(e.target.value) || 0))}
              onBlur={() => onUpdate({ max_members: maxMembers })}
              className="max-w-[150px]"
              placeholder="0"
            />
            <p className="text-sm text-muted-foreground">
              {maxMembers === 0 ? 'Unlimited members (default)' : `Limited to ${maxMembers} members`}. Set to 0 for unlimited.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Access Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Access Settings</CardTitle>
          <CardDescription>Control how members find and join your circle</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="visibility">Visibility</Label>
            <Select
              value={visibility}
              onValueChange={(value) => {
                setVisibility(value);
                onUpdate({ visibility: value });
              }}
            >
              <SelectTrigger className="max-w-[250px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Public - Visible in directory</SelectItem>
                <SelectItem value="unlisted">Unlisted - Only with link</SelectItem>
                <SelectItem value="private">Private - Invite only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Approval</Label>
              <p className="text-sm text-muted-foreground">
                Review applications before members can join
              </p>
            </div>
            <Switch
              checked={requiresApproval}
              onCheckedChange={(checked) => {
                setRequiresApproval(checked);
                onUpdate({ requires_approval: checked });
              }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Active</Label>
              <p className="text-sm text-muted-foreground">
                Circle is visible and accepting members
              </p>
            </div>
            <Switch
              checked={isActive}
              onCheckedChange={(checked) => {
                setIsActive(checked);
                onUpdate({ is_active: checked });
              }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Prompt for Free Users */}
      {!canMonetize && (
        <Card className="border-primary/30 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-primary/10 p-3">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="font-semibold">Unlock Monetization</h3>
                <p className="text-sm text-muted-foreground">
                  Upgrade to a paid plan to charge for your circle and start earning. 
                  You'll keep <strong>90%+ of revenue</strong> with our competitive platform fees.
                </p>
                <Button onClick={() => navigate("/pricing")} className="mt-2">
                  View Plans
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
