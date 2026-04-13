import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Star, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface MembershipTier {
  tier_name: string;
  price_cents: number;
  memberships_remaining: number;
  is_golden_circle: boolean;
}

interface MembershipStats {
  total_memberships_sold: number;
  golden_circle_sold: number;
  total_revenue_cents: number;
}

export const MembershipPricingCard = () => {
  const { user } = useAuth();
  const [currentTier, setCurrentTier] = useState<MembershipTier | null>(null);
  const [stats, setStats] = useState<MembershipStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    fetchMembershipData();
    
    // Check for referral code in URL
    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get('ref');
    if (ref) {
      setReferralCode(ref);
    }
  }, []);

  const fetchMembershipData = async () => {
    try {
      setLoading(true);
      
      // Get current pricing
      const { data: pricingData, error: pricingError } = await supabase
        .rpc('get_current_membership_pricing');
      
      if (pricingError) throw pricingError;
      
      if (pricingData && pricingData.length > 0) {
        setCurrentTier(pricingData[0]);
      }

      // Get stats
      const { data: statsData, error: statsError } = await supabase
        .from('membership_stats')
        .select('*')
        .single();
      
      if (statsError) throw statsError;
      setStats(statsData);
      
    } catch (error) {
      console.error('Error fetching membership data:', error);
      toast.error('Failed to load membership information');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async () => {
    if (!user) {
      toast.error('Please log in to purchase a membership');
      return;
    }

    if (!currentTier) {
      toast.error('Membership information not available');
      return;
    }

    setPurchasing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-membership-checkout', {
        body: { referral_code: referralCode }
      });

      if (error) throw error;

      if (data?.url) {
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Failed to create checkout session');
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="h-6 bg-gray-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentTier) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          <h3 className="text-lg font-semibold mb-2">Memberships Sold Out</h3>
          <p className="text-gray-600">All Fortune 5000 memberships have been sold.</p>
        </CardContent>
      </Card>
    );
  }

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const isGoldenCircle = currentTier.is_golden_circle;

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      {/* Current Membership Card */}
      <Card className={`relative overflow-hidden ${isGoldenCircle ? 'border-2 border-gmh-amber shadow-gold-glow' : 'border-2 border-gmh-slate'}`}>
        {isGoldenCircle && (
          <div className="absolute top-0 right-0 bg-gmh-amber text-white px-3 py-1 rounded-bl-lg">
            <Crown className="w-4 h-4 inline mr-1" />
            Limited
          </div>
        )}
        
        <CardHeader className="text-center pb-4">
          <CardTitle className="text-2xl font-bold text-gmh-slate">
            {currentTier.tier_name}
          </CardTitle>
          <div className="text-4xl font-bold text-gmh-slate">
            {formatPrice(currentTier.price_cents)}
          </div>
          <Badge variant={isGoldenCircle ? "default" : "secondary"} className="mx-auto">
            {currentTier.memberships_remaining} remaining
          </Badge>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Benefits */}
          <div className="space-y-3">
            {isGoldenCircle ? (
              <>
                <div className="flex items-center space-x-3">
                  <Crown className="w-5 h-5 text-gmh-amber" />
                  <span className="text-sm">Advisory Board Status</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-gmh-amber" />
                  <span className="text-sm">Lifetime Platform Access</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gmh-amber" />
                  <span className="text-sm">Shape Platform Development</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-gmh-amber" />
                  <span className="text-sm">Non-commissioned (Exclusive)</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-gmh-slate" />
                  <span className="text-sm">Lifetime Platform Access</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-gmh-slate" />
                  <span className="text-sm">20% Direct Referral Commission</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-gmh-slate" />
                  <span className="text-sm">10% Second-tier Commission</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Crown className="w-5 h-5 text-gmh-slate" />
                  <span className="text-sm">Partner Recognition</span>
                </div>
              </>
            )}
          </div>

          {/* Referral Code Input */}
          {!isGoldenCircle && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gmh-slate">
                Referral Code (Optional)
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                placeholder="Enter referral code"
              />
            </div>
          )}

          <Button 
            onClick={handlePurchase}
            disabled={purchasing}
            className={`w-full py-6 text-lg font-bold ${
              isGoldenCircle 
                ? 'bg-gmh-amber hover:bg-gmh-amber-light text-white shadow-gold-glow' 
                : 'bg-gmh-slate hover:bg-gmh-slate-light text-white'
            }`}
          >
            {purchasing ? 'Processing...' : `Join Fortune 5000 - ${formatPrice(currentTier.price_cents)}`}
          </Button>
        </CardContent>
      </Card>

      {/* Progress Stats */}
      {stats && (
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gmh-slate">{stats.total_memberships_sold}</div>
                <div className="text-sm text-gray-600">Memberships Sold</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gmh-amber">{stats.golden_circle_sold}/33</div>
                <div className="text-sm text-gray-600">Golden Circle</div>
              </div>
            </div>
            
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-1">
                <span>Progress to 5,000</span>
                <span>{((stats.total_memberships_sold / 5000) * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gmh-slate h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(stats.total_memberships_sold / 5000) * 100}%` }}
                ></div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};