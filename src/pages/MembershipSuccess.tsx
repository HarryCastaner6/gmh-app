import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Crown, Star, Copy } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useScoutRecommendations } from "@/hooks/useScoutRecommendations";

interface Membership {
  id: string;
  membership_type: string;
  membership_number: number;
  purchase_price_cents: number;
  purchased_at: string;
}

const MembershipSuccess = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [membership, setMembership] = useState<Membership | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const { trackConversion } = useScoutRecommendations();

  const sessionId = searchParams.get('session_id');
  const recommendationId = searchParams.get('recommendation_id');

  useEffect(() => {
    if (sessionId && user) {
      processMembershipPayment();
    }
  }, [sessionId, user]);

  const processMembershipPayment = async () => {
    if (!sessionId) return;

    setProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke('process-membership-payment', {
        body: { session_id: sessionId }
      });

      if (error) throw error;

      if (data?.membership) {
        setMembership(data.membership);
        toast.success('Membership activated successfully!');
        
        // Track Lumina recommendation conversion if applicable
        if (recommendationId) {
          await trackConversion(recommendationId, data.membership.purchase_price_cents);
        }
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error('Failed to process membership payment');
    } finally {
      setProcessing(false);
      setLoading(false);
    }
  };

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const generateReferralCode = () => {
    if (!user) return '';
    return `FYM${membership?.membership_number?.toString().padStart(4, '0')}`;
  };

  const copyReferralCode = () => {
    const code = generateReferralCode();
    navigator.clipboard.writeText(code);
    toast.success('Referral code copied to clipboard!');
  };

  const isGoldenCircle = membership?.membership_type === 'golden_circle';

  if (loading || processing) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gmh-slate mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gmh-slate mb-2">
              {processing ? 'Processing Your Membership...' : 'Loading...'}
            </h2>
            <p className="text-gray-600">
              Please wait while we activate your Fortune 5000 membership.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!membership) {
    return (
      <div className="min-h-screen bg-gradient-subtle flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-4">
              Payment Processing Error
            </h2>
            <p className="text-gray-600 mb-6">
              There was an issue processing your membership. Please contact support.
            </p>
            <Link to="/founding-members">
              <Button>Return to Membership Page</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Success Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-4xl font-bold text-gmh-slate mb-4">
            Welcome, Partner!
          </h1>
          <p className="text-xl text-gray-600">
            You now have early access to Get Myself Help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Membership Details */}
          <Card className={`${isGoldenCircle ? 'border-2 border-gmh-amber shadow-gold-glow' : 'border-2 border-gmh-slate'}`}>
            <CardHeader className="text-center">
              <div className="flex items-center justify-center mb-4">
                {isGoldenCircle ? (
                  <Crown className="w-8 h-8 text-gmh-amber" />
                ) : (
                  <Star className="w-8 h-8 text-gmh-slate" />
                )}
              </div>
              <CardTitle className="text-2xl">
                {isGoldenCircle ? 'Golden Circle Partner' : 'Partner'}
              </CardTitle>
              <Badge variant={isGoldenCircle ? "default" : "secondary"} className="mx-auto">
                Member #{membership.membership_number}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-600">Purchase Date:</span>
                  <div className="text-gmh-slate">{formatDate(membership.purchased_at)}</div>
                </div>
                <div>
                  <span className="font-medium text-gray-600">Amount Paid:</span>
                  <div className="text-gmh-slate font-bold">{formatPrice(membership.purchase_price_cents)}</div>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-semibold text-gmh-slate mb-3">Your Benefits:</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span>Lifetime platform access</span>
                  </li>
                  {isGoldenCircle ? (
                    <>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Advisory Board status</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Platform development input</span>
                      </li>
                    </>
                  ) : (
                    <>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>20% referral commissions</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>10% second-tier commissions</span>
                      </li>
                      <li className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span>Founding member recognition</span>
                      </li>
                    </>
                  )}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Referral & Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-gmh-slate">
                {isGoldenCircle ? 'Your Golden Circle Status' : 'Start Earning Referrals'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {!isGoldenCircle && (
                <div>
                  <h4 className="font-semibold text-gmh-slate mb-3">Your Referral Code:</h4>
                  <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
                    <code className="flex-1 font-mono text-lg">{generateReferralCode()}</code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={copyReferralCode}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    Share this code to earn 20% commission on direct referrals!
                  </p>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-gmh-slate mb-3">What's Next?</h4>
                <div className="space-y-3">
                  <Link to="/profile">
                    <Button className="w-full" variant="outline">
                      Complete Your Profile
                    </Button>
                  </Link>
                  <Link to="/community">
                    <Button className="w-full" variant="outline">
                      Join the Community
                    </Button>
                  </Link>
                  <Link to="/academy">
                    <Button className="w-full" variant="outline">
                      Access the Academy
                    </Button>
                  </Link>
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <Link to="/">
                  <Button className="w-full bg-gmh-slate hover:bg-gmh-slate-light text-white">
                    Continue to Platform
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gmh-slate mb-3">Important Information:</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>• Your membership is active immediately and provides lifetime access</li>
              <li>• You'll receive email confirmation and access instructions shortly</li>
              <li>• All transactions are secured by Stripe payment processing</li>
              {!isGoldenCircle && (
                <li>• Commission payments are processed monthly to your designated account</li>
              )}
              <li>• For questions or support, contact our member success team</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MembershipSuccess;