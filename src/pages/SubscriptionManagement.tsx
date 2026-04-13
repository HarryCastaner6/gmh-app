import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { SUBSCRIPTION_PLANS, formatStorageSize } from '@/types/subscription';
import { Header } from '@/components/navigation/Header';
import { FooterSection } from '@/components/sections/FooterSection';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  CreditCard, 
  Settings, 
  Crown, 
  Zap, 
  ArrowUpRight, 
  Loader2, 
  CheckCircle2,
  XCircle,
  Calendar,
  HardDrive,
  Shield,
  ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';

export default function SubscriptionManagement() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    plan, 
    isFoundingMember, 
    foundingMemberNumber,
    canMonetize,
    transactionFeePercentage,
    storageUsedBytes,
    storageLimitBytes,
    storagePercentage,
    currentPeriodEnd,
    activeFeatures,
    loading,
    refetch
  } = useSubscription();
  
  const [isManaging, setIsManaging] = useState(false);
  const [connectStatus, setConnectStatus] = useState<{
    connected: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
  } | null>(null);
  const [loadingConnect, setLoadingConnect] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/subscription-management');
    }
  }, [user, navigate]);

  useEffect(() => {
    const checkConnectStatus = async () => {
      if (!user) return;
      
      try {
        const { data, error } = await supabase.functions.invoke('stripe-connect-status');
        if (!error && data) {
          setConnectStatus(data);
        }
      } catch (err) {
        console.error('Error checking connect status:', err);
      }
    };
    
    checkConnectStatus();
  }, [user]);

  const handleManageSubscription = async () => {
    setIsManaging(true);
    try {
      const { data, error } = await supabase.functions.invoke('plan-customer-portal');
      
      if (error) throw error;
      
      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (err) {
      console.error('Error opening portal:', err);
      toast.error('Failed to open billing portal');
    } finally {
      setIsManaging(false);
    }
  };

  const handleConnectStripe = async () => {
    setLoadingConnect(true);
    try {
      const { data, error } = await supabase.functions.invoke('stripe-connect-onboard');
      
      if (error) throw error;
      
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error('Error starting connect onboarding:', err);
      toast.error('Failed to start Stripe Connect setup');
    } finally {
      setLoadingConnect(false);
    }
  };

  const planDetails = SUBSCRIPTION_PLANS[plan];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Subscription & Billing</h1>
          <p className="text-muted-foreground">
            Manage your plan, payment methods, and connected accounts
          </p>
        </div>

        {/* Current Plan */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isFoundingMember ? (
                  <Crown className="h-6 w-6 text-amber-500" />
                ) : (
                  <Zap className="h-6 w-6 text-primary" />
                )}
                <div>
                  <CardTitle className="text-xl">{planDetails.name}</CardTitle>
                  <CardDescription>{planDetails.description}</CardDescription>
                </div>
              </div>
              {isFoundingMember && foundingMemberNumber && (
                <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                  Partner #{foundingMemberNumber}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  <span className="text-muted-foreground">Price:</span>{' '}
                  <span className="font-medium">{planDetails.priceLabel}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  <span className="text-muted-foreground">Transaction Fee:</span>{' '}
                  <span className="font-medium">{transactionFeePercentage}%</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                {canMonetize ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-sm">
                  <span className="text-muted-foreground">Monetization:</span>{' '}
                  <span className="font-medium">{canMonetize ? 'Enabled' : 'Disabled'}</span>
                </span>
              </div>
            </div>

            {currentPeriodEnd && plan !== 'partner' && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>
                  Next billing date: {new Date(currentPeriodEnd).toLocaleDateString()}
                </span>
              </div>
            )}

            <Separator />

            <div className="flex flex-wrap gap-3">
              {plan !== 'free' && (
                <Button 
                  variant="outline" 
                  onClick={handleManageSubscription}
                  disabled={isManaging}
                >
                  {isManaging ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Settings className="h-4 w-4 mr-2" />
                  )}
                  Manage Subscription
                </Button>
              )}
              {plan === 'free' && (
                <Button onClick={() => navigate('/pricing')}>
                  <ArrowUpRight className="h-4 w-4 mr-2" />
                  Upgrade Plan
                </Button>
              )}
              {plan === 'starter' && (
                <Button variant="outline" onClick={() => navigate('/pricing')}>
                  <ArrowUpRight className="h-4 w-4 mr-2" />
                  Upgrade to Pro
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Storage Usage */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-muted-foreground" />
              <CardTitle className="text-lg">Storage Usage</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>{formatStorageSize(storageUsedBytes)} used</span>
                <span>{storageLimitBytes ? formatStorageSize(storageLimitBytes) : 'Unlimited'}</span>
              </div>
              {storageLimitBytes && (
                <Progress value={storagePercentage} className="h-2" />
              )}
              {!storageLimitBytes && (
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  Priority support with Partner plan
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stripe Connect Status (for mentors) */}
        {canMonetize && (
          <Card className="mb-6">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <CardTitle className="text-lg">Payout Account</CardTitle>
              </div>
              <CardDescription>
                Connect your bank account to receive payments from your Circles
              </CardDescription>
            </CardHeader>
            <CardContent>
              {connectStatus?.connected ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      {connectStatus.chargesEnabled ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-amber-500" />
                      )}
                      <span className="text-sm">
                        Charges: {connectStatus.chargesEnabled ? 'Enabled' : 'Pending'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {connectStatus.payoutsEnabled ? (
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-amber-500" />
                      )}
                      <span className="text-sm">
                        Payouts: {connectStatus.payoutsEnabled ? 'Enabled' : 'Pending'}
                      </span>
                    </div>
                  </div>
                  {(!connectStatus.chargesEnabled || !connectStatus.payoutsEnabled) && (
                    <Button variant="outline" onClick={handleConnectStripe} disabled={loadingConnect}>
                      {loadingConnect ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      ) : (
                        <ExternalLink className="h-4 w-4 mr-2" />
                      )}
                      Complete Setup
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    You haven't connected a payout account yet. Connect your bank account to start receiving payments.
                  </p>
                  <Button onClick={handleConnectStripe} disabled={loadingConnect}>
                    {loadingConnect ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <CreditCard className="h-4 w-4 mr-2" />
                    )}
                    Connect Bank Account
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Active Feature Add-ons */}
        {activeFeatures.length > 0 && (
          <Card className="mb-6">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg">Active Add-ons</CardTitle>
              <CardDescription>
                Your subscribed feature add-ons
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeFeatures.map((feature) => (
                  <div key={feature.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div>
                      <p className="font-medium">{feature.featureName}</p>
                      <p className="text-sm text-muted-foreground">
                        ${(feature.featurePriceCents / 100).toFixed(2)}/{feature.billingCycle === 'yearly' ? 'year' : 'month'}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-200">
                      Active
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Links */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Quick Links</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => navigate('/billing-history')}
              >
                <CreditCard className="h-4 w-4 mr-2" />
                View Billing History
              </Button>
              <Button 
                variant="outline" 
                className="justify-start"
                onClick={() => navigate('/mentor-toolbox-v1')}
              >
                <Zap className="h-4 w-4 mr-2" />
                Browse Feature Add-ons
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
      <FooterSection />
    </div>
  );
}
