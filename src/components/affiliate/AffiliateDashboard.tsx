import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Copy, ExternalLink, Users, DollarSign, TrendingUp, BarChart3, Crown } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { AffiliatePayoutRequest } from './AffiliatePayoutRequest';
import { AffiliatePrompt } from './AffiliatePrompt';
import { AffiliateReferralLog } from './AffiliateReferralLog';
import { AffiliateClickLog } from './AffiliateClickLog';
import { AffiliateCommissionCalculator } from './AffiliateCommissionCalculator';
import { AffiliateFAQ } from './AffiliateFAQ';
import { AffiliatePayoutHistory } from './AffiliatePayoutHistory';
import { CommissionBreakdown } from './CommissionBreakdown';
import { PayoutNotifications } from './PayoutNotifications';

export function AffiliateDashboard() {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const [affiliateLink, setAffiliateLink] = useState('');
  const [foundingMemberLink, setFoundingMemberLink] = useState('');
  const [affiliateStats, setAffiliateStats] = useState({
    totalCommissions: 0,
    totalReferrals: 0,
    conversionRate: 0,
    pendingCommissions: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      // Generate affiliate links
      const baseUrl = window.location.origin;
      setAffiliateLink(`${baseUrl}/events/alpha-launch?ref=${encodeURIComponent(user.email)}`);
      setFoundingMemberLink(`${baseUrl}/founding-member-registration?ref=${encodeURIComponent(user.email)}`);
      
      // Fetch affiliate stats
      fetchAffiliateStats();
    }
  }, [user]);

  const fetchAffiliateStats = async () => {
    if (!user?.id) return;
    
    try {
      setLoading(true);
      
      // Fetch commissions data
      const { data: commissions, error: commissionsError } = await supabase
        .from('affiliate_commissions')
        .select('*')
        .eq('affiliate_user_id', user.id);
      
      if (commissionsError) {
        console.error('Error fetching commissions:', commissionsError);
        setLoading(false);
        return;
      }
      
      // Calculate stats
      const totalCommissions = commissions?.reduce((sum, comm) => 
        sum + (comm.commission_amount_cents / 100), 0) || 0;
      const pendingCommissions = commissions?.filter(comm => comm.status === 'pending')
        .reduce((sum, comm) => sum + (comm.commission_amount_cents / 100), 0) || 0;
      const totalReferrals = commissions?.length || 0;
      
      // Calculate conversion rate (for now, assume 100% of commissions are conversions)
      const conversionRate = totalReferrals > 0 ? 100 : 0;
      
      setAffiliateStats({
        totalCommissions,
        totalReferrals,
        conversionRate,
        pendingCommissions
      });
    } catch (error) {
      console.error('Error fetching affiliate stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyAffiliateLink = () => {
    navigator.clipboard.writeText(affiliateLink);
    toast.success('Pre-registration link copied!');
  };

  const copyFoundingMemberLink = () => {
    navigator.clipboard.writeText(foundingMemberLink);
    toast.success('Founding member link copied!');
  };

  const registerAsAffiliate = async () => {
    if (!user?.id || !user?.email || !profile?.full_name) {
      toast.error('Missing user information for affiliate registration');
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
      window.location.href = connectData.url;
    } catch (error) {
      console.error('Affiliate registration error:', error);
      toast.error('Failed to start affiliate registration');
    } finally {
      setLoading(false);
    }
  };

  const shareOnSocial = (platform: string) => {
    const message = encodeURIComponent("Join Get Myself Help - the revolutionary platform connecting professionals with AI-powered matching!");
    const url = encodeURIComponent(affiliateLink);
    
    let shareUrl = '';
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${message}&url=${url}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  };

  if (!profile?.is_pap_affiliate) {
    return <AffiliatePrompt variant="card" />;
  }

  return (
    <div className="space-y-6">
      {/* Affiliate Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Affiliate Dashboard
            <Badge variant="secondary">Active</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-gradient-subtle rounded-lg">
              <DollarSign className="w-8 h-8 text-gmh-amber mx-auto mb-2" />
              <div className="text-2xl font-bold text-gmh-slate">
                ${loading ? '...' : affiliateStats.totalCommissions.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Total Earned</div>
            </div>
            <div className="text-center p-4 bg-gradient-subtle rounded-lg">
              <DollarSign className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gmh-slate">
                ${loading ? '...' : affiliateStats.pendingCommissions.toFixed(2)}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center p-4 bg-gradient-subtle rounded-lg">
              <Users className="w-8 h-8 text-gmh-amber mx-auto mb-2" />
              <div className="text-2xl font-bold text-gmh-slate">
                {loading ? '...' : affiliateStats.totalReferrals}
              </div>
              <div className="text-sm text-muted-foreground">Referrals</div>
            </div>
            <div className="text-center p-4 bg-gradient-subtle rounded-lg">
              <TrendingUp className="w-8 h-8 text-gmh-amber mx-auto mb-2" />
              <div className="text-2xl font-bold text-gmh-slate">
                {loading ? '...' : affiliateStats.conversionRate.toFixed(0)}%
              </div>
              <div className="text-sm text-muted-foreground">Conversion Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Affiliate Links */}
      <div className="space-y-4">
        {/* Partner Link */}
        <Card className="border-gmh-amber/30 bg-gradient-to-br from-gmh-amber/5 to-transparent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gmh-amber">
              <Users className="w-5 h-5" />
              Partner Affiliate Link
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Earn <strong className="text-gmh-amber">$299.40</strong> (20% commission) per partner referral ($1,497 introductory membership)
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-muted/20 rounded-lg border border-gmh-amber/20">
              <code className="flex-1 text-sm font-mono break-all">{foundingMemberLink}</code>
              <Button size="sm" variant="outline" onClick={copyFoundingMemberLink} className="border-gmh-amber/30">
                <Copy className="w-4 h-4 text-gmh-amber" />
              </Button>
            </div>

            <div className="text-sm text-muted-foreground space-y-1 p-3 bg-gmh-amber/5 rounded-lg">
              <p className="font-medium text-gmh-slate">💰 Higher Commission Rate:</p>
              <p>• Partner: <strong className="text-gmh-amber">20% commission</strong> = $119.40 per sale</p>
              <p>• Pre-Registration: Track interest and build relationships for future conversions</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Commission Structure */}
      <Card>
        <CardHeader>
          <CardTitle>Commission Structure</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gradient-subtle rounded-lg">
              <div>
                <div className="font-medium">Partnership Sales</div>
                <div className="text-sm text-muted-foreground">Direct referral commissions</div>
              </div>
              <Badge variant="secondary" className="text-gmh-amber">20%</Badge>
            </div>
            <div className="flex justify-between items-center p-3 bg-gradient-subtle rounded-lg">
              <div>
                <div className="font-medium">Second-Tier Referrals</div>
                <div className="text-sm text-muted-foreground">Commissions from your referrals' referrals</div>
              </div>
              <Badge variant="secondary" className="text-gmh-amber">10%</Badge>
            </div>
            <div className="text-sm text-muted-foreground mt-4">
              <p>• Commissions are calculated and paid monthly</p>
              <p>• Golden Circle members are commission-free but get other exclusive benefits</p>
              <p>• All referrals are tracked using lifetime cookies and email matching</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Marketing Materials */}
      <Card>
        <CardHeader>
          <CardTitle>Marketing Materials</CardTitle>
          <p className="text-sm text-muted-foreground">
            Use these materials to promote Get Myself Help
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 border rounded-lg">
              <div className="font-medium mb-1">Email Template</div>
              <p className="text-sm text-muted-foreground">
                Professional email template for reaching out to your network
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="font-medium mb-1">Social Media Posts</div>
              <p className="text-sm text-muted-foreground">
                Ready-to-use social media content with your affiliate link
              </p>
            </div>
            <div className="p-3 border rounded-lg">
              <div className="font-medium mb-1">Banner Images</div>
              <p className="text-sm text-muted-foreground">
                High-quality banners for websites and presentations
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Tracking Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Detailed Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="referrals" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="referrals">Referrals</TabsTrigger>
              <TabsTrigger value="clicks">Clicks</TabsTrigger>
              <TabsTrigger value="calculator">Calculator</TabsTrigger>
            </TabsList>
            <TabsContent value="referrals" className="mt-6">
              <AffiliateReferralLog />
            </TabsContent>
            <TabsContent value="clicks" className="mt-6">
              <AffiliateClickLog />
            </TabsContent>
            <TabsContent value="calculator" className="mt-6">
              <AffiliateCommissionCalculator />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Payout Notifications */}
      <PayoutNotifications />

      {/* Commission Breakdown */}
      <CommissionBreakdown />

      {/* FAQ */}
      <AffiliateFAQ />

      {/* Payout Request - always show so affiliates can see Stripe status */}
      <AffiliatePayoutRequest 
        pendingCommissions={affiliateStats.pendingCommissions}
        onRequestSubmitted={fetchAffiliateStats}
      />

      {/* Payout History */}
      <AffiliatePayoutHistory />
    </div>
  );
}