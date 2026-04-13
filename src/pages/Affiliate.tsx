import { useEffect } from "react";
import { Header } from "@/components/navigation/Header";
import { AffiliateDashboard } from "@/components/affiliate/AffiliateDashboard";
import { AffiliateTrackingScript } from "@/components/affiliate/AffiliateTrackingScript";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Navigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DollarSign, Users, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { AffiliatePrompt } from "@/components/affiliate/AffiliatePrompt";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Affiliate = () => {
  const { user, loading } = useAuth();
  const { profile, refetch } = useUserProfile();
  const [searchParams, setSearchParams] = useSearchParams();

  // When user returns from Stripe Connect onboarding, mark them as affiliate
  useEffect(() => {
    const stripeConnected = searchParams.get('stripe_connected');
    if (stripeConnected === 'true' && user?.id && user?.email && !profile?.is_pap_affiliate) {
      const markAsAffiliate = async () => {
        try {
          const { error } = await supabase
            .from('profiles')
            .update({
              is_pap_affiliate: true,
              pap_affiliate_id: user.email,
              pap_refid: user.email
            })
            .eq('id', user.id);

          if (error) throw error;

          toast.success('Successfully registered as affiliate! Your Stripe payout account is connected.');
          // Clean up URL params
          setSearchParams({});
          await refetch();
        } catch (error) {
          console.error('Failed to complete affiliate registration:', error);
          toast.error('Failed to complete affiliate registration. Please try again.');
        }
      };
      markAsAffiliate();
    }
  }, [searchParams, user, profile?.is_pap_affiliate, refetch, setSearchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If user is already an affiliate, show the dashboard
  if (profile?.is_pap_affiliate) {
    return (
      <div className="min-h-screen bg-gradient-subtle">
        <AffiliateTrackingScript />
        <Header />
        <main className="max-w-6xl mx-auto px-3 sm:px-4 py-8 sm:py-12 pt-24 sm:pt-32 lg:pt-36">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-4xl font-bold text-gmh-slate mb-2">
              Affiliate Dashboard
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground">
              Track your referrals, earnings, and performance
            </p>
          </div>
          <AffiliateDashboard />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <AffiliateTrackingScript />
      <Header />
      
      <main className="max-w-4xl mx-auto px-3 sm:px-4 py-8 sm:py-12 pt-24 sm:pt-32 lg:pt-36">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-4xl font-bold text-gmh-slate mb-4">
            Join Our Affiliate Program
          </h1>
          <p className="text-base sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-4">
            Earn commissions by sharing Get Myself Help with your network. 
            Help others find their perfect mentor while building your passive income.
          </p>
          <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto">
            Share Get Myself Help, earn rewards, and be part of growing the global mentorship movement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12">
          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gmh-amber" />
                Program Benefits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">20% Commission Rate</h4>
                  <p className="text-sm text-muted-foreground">Earn 20% on all partner referrals</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Lifetime Cookies</h4>
                  <p className="text-sm text-muted-foreground">Get credit for future purchases from your referrals</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Low Minimum Payout</h4>
                  <p className="text-sm text-muted-foreground">Only $50 minimum for withdrawals</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <h4 className="font-medium">Real-time Tracking</h4>
                  <p className="text-sm text-muted-foreground">Monitor your clicks, conversions, and earnings</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-gmh-amber" />
                Earning Potential
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-gmh-amber/10 rounded-lg">
                  <DollarSign className="w-8 h-8 text-gmh-amber mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gmh-slate">$100</div>
                  <div className="text-sm text-muted-foreground">Per Partner</div>
                </div>
                <div className="text-center p-4 bg-gmh-slate/10 rounded-lg">
                  <Users className="w-8 h-8 text-gmh-slate mx-auto mb-2" />
                  <div className="text-2xl font-bold text-gmh-slate">∞</div>
                  <div className="text-sm text-muted-foreground">Referral Limit</div>
                </div>
                <div className="text-center p-4 bg-green-100 rounded-lg">
                  <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-green-600">24h</div>
                  <div className="text-sm text-muted-foreground">Approval Time</div>
                </div>
                <div className="text-center p-4 bg-blue-100 rounded-lg">
                  <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <div className="text-2xl font-bold text-blue-600">30%</div>
                  <div className="text-sm text-muted-foreground">Avg. Conversion</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Signup Form */}
        <div className="max-w-2xl mx-auto">
          <AffiliatePrompt variant="card" />
        </div>

        {/* How it Works */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="text-center">How It Works</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">1</span>
                </div>
                <h3 className="font-semibold mb-2">Sign Up</h3>
                <p className="text-sm text-muted-foreground">
                  Register as an affiliate and get your unique referral link
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">2</span>
                </div>
                <h3 className="font-semibold mb-2">Share</h3>
                <p className="text-sm text-muted-foreground">
                  Share your link with friends, family, and your network
                </p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gmh-amber rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold">3</span>
                </div>
                <h3 className="font-semibold mb-2">Earn</h3>
                <p className="text-sm text-muted-foreground">
                  Get paid 20% commission for every partner signup
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Affiliate;