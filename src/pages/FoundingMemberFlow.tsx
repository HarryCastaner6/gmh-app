import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Star, CheckCircle, ArrowRight } from "lucide-react";
import { Header } from "@/components/navigation/Header";
import { FooterSection } from "@/components/sections/FooterSection";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FoundingMemberFlow = () => {
  const { user } = useAuth();
  const { profile } = useUserProfile();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [membershipData, setMembershipData] = useState<any>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/login?redirect=founding-member-flow", { replace: true });
      return;
    }
    
    // Capture referral code from URL
    const refParam = searchParams.get('ref');
    if (refParam) {
      console.log('📎 Captured partner referral code:', refParam);
      setReferralCode(refParam);
      sessionStorage.setItem('fym_founding_referral_code', refParam);
      localStorage.setItem('fym_founding_referral_code', refParam);
      
      toast.success("Referral tracked! You're signing up through a special referral link.");
    } else {
      // Check storage for existing referral
      const storedRef = sessionStorage.getItem('fym_founding_referral_code') || localStorage.getItem('fym_founding_referral_code');
      if (storedRef) {
        setReferralCode(storedRef);
      }
    }
    
    // Fetch current membership pricing
    fetchMembershipPricing();
  }, [user, navigate, searchParams]);

  const fetchMembershipPricing = async () => {
    try {
      const { data, error } = await supabase.rpc('get_current_membership_pricing');
      if (error) throw error;
      
      if (data && data.length > 0) {
        setMembershipData(data[0]);
      }
    } catch (error) {
      console.error('Error fetching membership pricing:', error);
    }
  };

  const handlePurchaseMembership = async () => {
    if (!user?.id || !membershipData) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-membership-checkout', {
        body: {
          userId: user.id,
          referralCode: referralCode // Pass the referral code to track affiliate conversion
        }
      });

      if (error) throw error;

      if (data?.url) {
        // Open Stripe checkout in a new tab
        window.open(data.url, '_blank');
      } else {
        toast.error('Failed to create checkout session');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error('Failed to initiate purchase');
    } finally {
      setLoading(false);
    }
  };

  const benefits = [
    {
      icon: Crown,
      title: "Exclusive Access",
      description: "Be among the first to access all premium features"
    },
    {
      icon: Star,
      title: "Partner Badge",
      description: "Special recognition throughout the platform"
    },
    {
      icon: CheckCircle,
      title: "Priority Support",
      description: "Direct line to our founding team for support"
    },
    {
      icon: ArrowRight,
      title: "Legacy Pricing",
      description: "Lock in partner pricing for life"
    }
  ];

  if (!user) {
    return null; // Redirect will happen in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <Header />
      
      <main className="pt-32 md:pt-36 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          {/* Welcome Section */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Crown className="w-12 h-12 text-gmh-amber" />
              <Star className="w-12 h-12 text-gmh-amber" />
            </div>
            <h1 className="text-4xl font-bold text-gmh-slate mb-4">
              Welcome, {profile?.full_name || 'Future Partner'}!
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              You're one step away from joining our exclusive partner community and shaping the future of mentorship.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Benefits Card */}
            <Card className="bg-gradient-to-br from-gmh-amber/5 to-gmh-slate/5 border-gmh-amber/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gmh-slate">
                  <Crown className="w-6 h-6 text-gmh-amber" />
                  Partner Benefits
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="w-10 h-10 bg-gmh-amber/10 rounded-full flex items-center justify-center flex-shrink-0">
                      <benefit.icon className="w-5 h-5 text-gmh-amber" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gmh-slate mb-1">{benefit.title}</h3>
                      <p className="text-sm text-muted-foreground">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Membership Purchase Card */}
            <Card className="bg-white shadow-lg">
              <CardHeader className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Badge variant="secondary" className="bg-gmh-amber text-white">
                    Limited Time
                  </Badge>
                </div>
                <CardTitle className="text-2xl text-gmh-slate">
                  {membershipData?.tier_name || 'Partnership'}
                </CardTitle>
                <div className="text-4xl font-bold text-gmh-amber mb-2">
                  ${membershipData ? (membershipData.price_cents / 100).toFixed(2) : '1,497'}
                </div>
                <p className="text-sm text-muted-foreground">
                  One-time payment • Lifetime access
                </p>
                {membershipData?.memberships_remaining && (
                  <p className="text-sm font-medium text-orange-600">
                    Only {membershipData.memberships_remaining} spots remaining!
                  </p>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Lifetime platform access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">All premium features included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Priority mentor matching</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    <span className="text-sm">Exclusive partner events</span>
                  </div>
                </div>

                <Button 
                  onClick={handlePurchaseMembership}
                  disabled={loading}
                  className="w-full bg-gmh-amber hover:bg-gmh-amber/90 text-white py-6 text-lg font-semibold"
                >
                  {loading ? 'Processing...' : 'Become a Partner'}
                </Button>

                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-2">
                    Secure payment powered by Stripe
                  </p>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => navigate('/founding-members')}
                  >
                    Learn more about partners
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Call to Action */}
          <div className="text-center mt-12 p-8 bg-gradient-to-r from-gmh-slate/5 to-gmh-amber/5 rounded-lg border">
            <h2 className="text-2xl font-bold text-gmh-slate mb-4">
              Ready to Shape the Future of Mentorship?
            </h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Join a select group of visionaries who believe in the power of human connection and are committed to making mentorship accessible to everyone.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                onClick={handlePurchaseMembership}
                disabled={loading}
                size="lg"
                className="bg-gmh-amber hover:bg-gmh-amber/90"
              >
                {loading ? 'Processing...' : 'Join Now'}
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => navigate('/browse')}
              >
                Explore the Platform First
              </Button>
            </div>
          </div>
        </div>
      </main>

      <FooterSection />
    </div>
  );
};

export default FoundingMemberFlow;