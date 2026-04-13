import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CreditCard, 
  Crown, 
  Zap, 
  Sparkles, 
  Users, 
  CircleDot, 
  ExternalLink, 
  Globe, 
  Link2,
  Check,
  ArrowUpRight,
  Loader2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSubscription } from "@/hooks/useSubscription";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { SUBSCRIPTION_PLANS } from "@/types/subscription";

interface OwnedCircle {
  id: string;
  name: string;
  tier: string | null;
  price_cents: number;
  current_members: number;
  status: string;
  is_monetized: boolean | null;
  pricing_model: string | null;
}

export function BillingDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    plan, 
    isFoundingMember, 
    canMonetize, 
    transactionFeePercentage,
    currentPeriodEnd,
    activeFeatures, 
    loading 
  } = useSubscription();

  const [circles, setCircles] = useState<OwnedCircle[]>([]);
  const [circlesLoading, setCirclesLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    if (user) fetchCircles();
  }, [user]);

  const fetchCircles = async () => {
    try {
      const { data, error } = await supabase
        .from('circles')
        .select('id, name, tier, price_cents, current_members, status, is_monetized, pricing_model')
        .eq('guide_id', user!.id)
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCircles(data || []);
    } catch (err) {
      console.error('Error fetching circles:', err);
    } finally {
      setCirclesLoading(false);
    }
  };

  const openCustomerPortal = async () => {
    setPortalLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('plan-customer-portal');
      if (error) throw error;
      if (data?.url) window.open(data.url, '_blank');
    } catch (err) {
      toast.error('Unable to open billing portal. You may not have an active subscription yet.');
    } finally {
      setPortalLoading(false);
    }
  };

  const getPlanIcon = () => {
    if (isFoundingMember) return <Crown className="h-6 w-6 text-[hsl(var(--gmh-amber))]" />;
    if (plan === 'pro') return <Zap className="h-6 w-6 text-amber-500" />;
    if (plan === 'starter') return <Sparkles className="h-6 w-6 text-primary" />;
    return <Users className="h-6 w-6 text-muted-foreground" />;
  };

  const getPlanLabel = () => {
    return SUBSCRIPTION_PLANS[plan]?.name || 'Free';
  };

  const getTierLabel = (tier: string | null) => {
    switch (tier) {
      case 'pro': return 'Pro';
      case 'starter': return 'Starter';
      case 'community': return 'Community';
      default: return 'Community';
    }
  };

  const getTierBadgeVariant = (tier: string | null) => {
    switch (tier) {
      case 'pro': return 'default';
      case 'starter': return 'secondary';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-white/50" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Account Plan */}
      <Card className="bg-white/95 border-0 shadow-xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getPlanIcon()}
              <div>
                <CardTitle className="text-lg">Account Plan</CardTitle>
                <CardDescription>Your current monetization plan</CardDescription>
              </div>
            </div>
            <Badge 
              variant={plan === 'free' ? 'outline' : 'default'}
              className={isFoundingMember ? 'bg-[hsl(var(--gmh-amber))] text-[hsl(var(--gmh-slate))]' : ''}
            >
              {getPlanLabel()}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Transaction Fee</p>
              <p className="text-lg font-bold">{isFoundingMember ? '0%' : `${transactionFeePercentage}%`}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Can Monetize</p>
              <p className="text-lg font-bold">{canMonetize ? 'Yes' : 'No'}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Revenue Share</p>
              <p className="text-lg font-bold">{isFoundingMember ? '100%' : `${(100 - transactionFeePercentage).toFixed(1)}%`}</p>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <p className="text-xs text-muted-foreground">Renewal</p>
              <p className="text-sm font-medium">
                {currentPeriodEnd 
                  ? new Date(currentPeriodEnd).toLocaleDateString() 
                  : isFoundingMember ? 'Lifetime' : 'N/A'}
              </p>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            {plan !== 'partner' && (
              <Button 
                variant="default" 
                size="sm"
                onClick={() => navigate('/pricing')}
              >
                <ArrowUpRight className="h-4 w-4 mr-1" />
                {plan === 'free' ? 'Upgrade Plan' : 'Change Plan'}
              </Button>
            )}
            {plan !== 'free' && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={openCustomerPortal}
                disabled={portalLoading}
              >
                {portalLoading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <ExternalLink className="h-4 w-4 mr-1" />}
                Manage Billing
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Circle Statuses */}
      <Card className="bg-white/95 border-0 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <CircleDot className="h-5 w-5 text-primary" />
            <div>
              <CardTitle className="text-lg">Circle Plans & Status</CardTitle>
              <CardDescription>Hosting tier and monetization status for each circle</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {circlesLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : circles.length === 0 ? (
            <div className="text-center py-6">
              <CircleDot className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No circles yet. Create your first circle to get started.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/my-circles')}>
                Create Circle
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {circles.map((circle) => (
                <div key={circle.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex-shrink-0">
                      <CircleDot className="h-5 w-5 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{circle.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant={getTierBadgeVariant(circle.tier)} className="text-xs">
                          {getTierLabel(circle.tier)}
                        </Badge>
                        <Badge variant={circle.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                          {circle.status === 'active' ? 'Live' : 'Draft'}
                        </Badge>
                        {circle.price_cents > 0 && (
                          <span className="text-xs text-muted-foreground">
                            ${(circle.price_cents / 100).toFixed(0)}/mo
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm text-muted-foreground">{circle.current_members} members</span>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => navigate(`/circles/${circle.id}`)}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Tools & Add-ons */}
      <Card className="bg-white/95 border-0 shadow-xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-[hsl(var(--gmh-amber))]" />
            <div>
              <CardTitle className="text-lg">Active Tools & Add-ons</CardTitle>
              <CardDescription>Premium features you've subscribed to</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {activeFeatures.length === 0 && !isFoundingMember ? (
            <div className="text-center py-6">
              <Sparkles className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No active add-ons. Browse available tools to enhance your mentoring.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/tools')}>
                Browse Tools
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {isFoundingMember && (
                <div className="flex items-center justify-between p-3 rounded-lg bg-[hsl(var(--gmh-amber)/0.1)] border border-[hsl(var(--gmh-amber)/0.3)]">
                  <div className="flex items-center gap-3">
                    <Crown className="h-5 w-5 text-[hsl(var(--gmh-amber))]" />
                    <div>
                      <p className="font-medium">Partner Benefits</p>
                      <p className="text-xs text-muted-foreground">All current & future features included for life</p>
                    </div>
                  </div>
                  <Badge className="bg-[hsl(var(--gmh-amber))] text-[hsl(var(--gmh-slate))]">Lifetime</Badge>
                </div>
              )}
              {activeFeatures.map((feature) => (
                <div key={feature.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                  <div className="flex items-center gap-3">
                    <Check className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="font-medium text-sm">{feature.featureName.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</p>
                      <p className="text-xs text-muted-foreground">
                        ${(feature.featurePriceCents / 100).toFixed(2)}/{feature.billingCycle === 'yearly' ? 'yr' : 'mo'}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {feature.status === 'active' ? 'Active' : feature.status}
                  </Badge>
                </div>
              ))}
              <Separator className="my-2" />
              <div className="flex justify-between">
                <Button variant="outline" size="sm" onClick={() => navigate('/tools')}>
                  Browse More Tools
                </Button>
                {activeFeatures.length > 0 && (
                  <Button variant="ghost" size="sm" onClick={openCustomerPortal} disabled={portalLoading}>
                    {portalLoading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <ExternalLink className="h-4 w-4 mr-1" />}
                    Manage Subscriptions
                  </Button>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
