import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, CheckCircle, CreditCard, TestTube, RefreshCw, DollarSign, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

interface TestResult {
  success: boolean;
  timestamp: string;
  tests?: string[];
  recommendations?: string[];
  error?: string;
}

interface MembershipPricing {
  tier_name: string;
  price_cents: number;
  memberships_remaining: number;
  is_golden_circle: boolean;
}

const StripePaymentTest = () => {
  const { user } = useAuth();
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [isRunningTest, setIsRunningTest] = useState(false);
  const [membershipPricing, setMembershipPricing] = useState<MembershipPricing | null>(null);
  const [creatingCheckout, setCreatingCheckout] = useState(false);
  const [creatingTestPayment, setCreatingTestPayment] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Check for test payment results in URL
  const urlParams = new URLSearchParams(window.location.search);
  const testStatus = urlParams.get('test');
  const testSessionId = urlParams.get('session_id');

  const runPaymentSystemTest = async () => {
    setIsRunningTest(true);
    setTestResult(null);

    try {
      const { data, error } = await supabase.functions.invoke('stripe-payment-test');
      
      if (error) throw error;
      
      setTestResult(data);
      
      if (data.success) {
        toast.success('Payment system test completed successfully!');
      } else {
        toast.error('Payment system test failed');
      }
    } catch (error) {
      console.error('Test error:', error);
      setTestResult({
        success: false,
        timestamp: new Date().toISOString(),
        error: error.message || 'Unknown error occurred'
      });
      toast.error('Failed to run payment system test');
    } finally {
      setIsRunningTest(false);
    }
  };

  const loadCurrentPricing = async () => {
    try {
      const { data, error } = await supabase.rpc('get_current_membership_pricing');
      
      if (error) throw error;
      
      if (data && data.length > 0) {
        setMembershipPricing(data[0]);
        toast.success('Pricing data loaded successfully');
      } else {
        toast.error('No pricing data available');
      }
    } catch (error) {
      console.error('Pricing error:', error);
      toast.error('Failed to load pricing data');
    }
  };

  const createTestPayment = async () => {
    if (!user) {
      toast.error('Please login to create test payment');
      return;
    }

    setCreatingTestPayment(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-test-payment');

      if (error) throw error;

      if (data?.url) {
        toast.success('$1 Test payment session created!');
        // Store session ID for verification later
        if (data.sessionId) {
          localStorage.setItem('testPaymentSessionId', data.sessionId);
        }
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Test payment error:', error);
      toast.error(`Failed to create test payment: ${error.message}`);
    } finally {
      setCreatingTestPayment(false);
    }
  };

  const verifyTestPayment = async (sessionId?: string) => {
    const targetSessionId = sessionId || testSessionId || localStorage.getItem('testPaymentSessionId');
    
    if (!targetSessionId) {
      toast.error('No session ID available for verification');
      return;
    }

    setVerifyingPayment(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('verify-test-payment', {
        body: { sessionId: targetSessionId }
      });

      if (error) throw error;

      setVerificationResult(data);
      
      if (data.verification.is_successful) {
        toast.success('Payment verified successfully!');
      } else {
        toast.warning('Payment not completed or failed');
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error(`Failed to verify payment: ${error.message}`);
    } finally {
      setVerifyingPayment(false);
    }
  };

  const createTestCheckout = async () => {
    if (!user) {
      toast.error('Please login to test checkout');
      return;
    }

    setCreatingCheckout(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('create-membership-checkout', {
        body: { referral_code: null }
      });

      if (error) throw error;

      if (data?.url) {
        toast.success('Test checkout session created successfully!');
        window.open(data.url, '_blank');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(`Failed to create checkout: ${error.message}`);
    } finally {
      setCreatingCheckout(false);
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

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          {testStatus === 'success' && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-center gap-2 text-green-700">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">$1 Test Payment Successful!</span>
              </div>
              {testSessionId && (
                <p className="text-sm text-green-600 mt-1">Session ID: {testSessionId}</p>
              )}
              <div className="mt-3">
                <Button
                  onClick={() => verifyTestPayment(testSessionId)}
                  disabled={verifyingPayment}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                >
                  {verifyingPayment ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify Payment Actually Processed'
                  )}
                </Button>
              </div>
            </div>
          )}
          {testStatus === 'canceled' && (
            <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center justify-center gap-2 text-yellow-700">
                <AlertTriangle className="w-5 h-5" />
                <span className="font-medium">Test Payment Canceled</span>
              </div>
              <p className="text-sm text-yellow-600 mt-1">You can try again with the test button below</p>
            </div>
          )}
          <h1 className="text-4xl font-bold text-gmh-slate mb-4 flex items-center justify-center gap-3">
            <TestTube className="w-10 h-10" />
            Stripe Payment System Test
            <Badge variant="destructive" className="text-xs">ADMIN ONLY</Badge>
          </h1>
          <p className="text-xl text-gray-600">
            Test and verify the payment processing system integration
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* $1 Test Payment Card */}
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <DollarSign className="w-5 h-5" />
                $1 Payment Test
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-green-700">
                Quick $1 test to verify the complete payment flow is working correctly.
              </p>
              
              <div className="space-y-3">
                <Button 
                  onClick={createTestPayment}
                  disabled={creatingTestPayment}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {creatingTestPayment ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Creating $1 Test...
                    </>
                  ) : (
                    <>
                      <DollarSign className="w-4 h-4 mr-2" />
                      Create $1 Test Payment
                    </>
                  )}
                </Button>

                <Button 
                  onClick={() => verifyTestPayment()}
                  disabled={verifyingPayment}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  {verifyingPayment ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    'Verify Last Payment'
                  )}
                </Button>

                <div className="text-xs text-green-600 bg-green-100 p-2 rounded">
                  <strong>Safe Test:</strong> This creates a real $1 Stripe checkout session that you can complete with test card numbers or cancel safely.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Test Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment System Test
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Run comprehensive tests to verify Stripe integration, database connections, and payment flow.
              </p>
              
              <Button 
                onClick={runPaymentSystemTest}
                disabled={isRunningTest}
                className="w-full"
              >
                {isRunningTest ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Running Tests...
                  </>
                ) : (
                  <>
                    <TestTube className="w-4 h-4 mr-2" />
                    Run Payment System Test
                  </>
                )}
              </Button>

              {testResult && (
                <div className="mt-4 space-y-3">
                  <Separator />
                  <div className="flex items-center gap-2">
                    {testResult.success ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    )}
                    <Badge variant={testResult.success ? "default" : "destructive"}>
                      {testResult.success ? 'PASSED' : 'FAILED'}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(testResult.timestamp).toLocaleString()}
                    </span>
                  </div>

                  {testResult.success && testResult.tests && (
                    <div>
                      <h4 className="font-medium text-sm text-green-700 mb-2">Test Results:</h4>
                      <ul className="space-y-1">
                        {testResult.tests.map((test, index) => (
                          <li key={index} className="text-xs text-green-600 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            {test}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {testResult.error && (
                    <div>
                      <h4 className="font-medium text-sm text-red-700 mb-2">Error Details:</h4>
                      <p className="text-xs text-red-600 bg-red-50 p-2 rounded">
                        {testResult.error}
                      </p>
                    </div>
                  )}

                  {testResult.recommendations && (
                    <div>
                      <h4 className="font-medium text-sm text-blue-700 mb-2">Recommendations:</h4>
                      <ul className="space-y-1">
                        {testResult.recommendations.map((rec, index) => (
                          <li key={index} className="text-xs text-blue-600">
                            • {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Live Payment Test Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Live Payment Flow Test
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Test the actual checkout process with current membership pricing.
              </p>

              <div className="space-y-3">
                <Button 
                  onClick={loadCurrentPricing}
                  variant="outline"
                  className="w-full"
                >
                  Load Current Pricing
                </Button>

                {membershipPricing && (
                  <div className="p-3 bg-blue-50 rounded-lg border">
                    <h4 className="font-medium text-blue-900 mb-2">Current Offer:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Tier:</span>
                        <span className="font-medium">{membershipPricing.tier_name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Price:</span>
                        <span className="font-medium">{formatPrice(membershipPricing.price_cents)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Available:</span>
                        <span className="font-medium">{membershipPricing.memberships_remaining}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Type:</span>
                        <Badge variant={membershipPricing.is_golden_circle ? "default" : "secondary"}>
                          {membershipPricing.is_golden_circle ? 'Golden Circle' : 'Partner'}
                        </Badge>
                      </div>
                    </div>
                  </div>
                )}

                {user ? (
                  <Button 
                    onClick={createTestCheckout}
                    disabled={creatingCheckout || !membershipPricing}
                    className="w-full bg-gmh-slate hover:bg-gmh-slate-light"
                  >
                    {creatingCheckout ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Creating Checkout...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4 mr-2" />
                        Create Test Checkout
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      Please login to test the checkout flow.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment Verification Results */}
        {verificationResult && (
          <Card className="mt-8 bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className={`w-5 h-5 ${verificationResult.verification.is_successful ? 'text-green-600' : 'text-red-600'}`} />
                Payment Verification Results
                <Badge variant={verificationResult.verification.is_successful ? "default" : "destructive"}>
                  {verificationResult.verification.is_successful ? 'PAID' : 'NOT PAID'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-blue-900 mb-2">Session Details:</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge variant={verificationResult.session.status === 'complete' ? 'default' : 'secondary'}>
                        {verificationResult.session.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Payment Status:</span>
                      <Badge variant={verificationResult.session.payment_status === 'paid' ? 'default' : 'destructive'}>
                        {verificationResult.session.payment_status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Amount:</span>
                      <span className="font-medium">
                        ${(verificationResult.session.amount_total / 100).toFixed(2)} {verificationResult.session.currency?.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span className="font-medium">{verificationResult.session.customer_email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Created:</span>
                      <span className="text-xs">{new Date(verificationResult.session.created).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {verificationResult.payment && (
                  <div>
                    <h4 className="font-medium text-blue-900 mb-2">Payment Details:</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Payment ID:</span>
                        <span className="font-mono text-xs">{verificationResult.payment.id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <Badge variant={verificationResult.payment.status === 'succeeded' ? 'default' : 'destructive'}>
                          {verificationResult.payment.status}
                        </Badge>
                      </div>
                      {verificationResult.payment.charges?.map((charge: any, index: number) => (
                        <div key={index} className="pt-2 border-t">
                          <div className="flex justify-between">
                            <span>Charge {index + 1}:</span>
                            <Badge variant={charge.paid ? 'default' : 'destructive'}>
                              {charge.paid ? 'PAID' : 'UNPAID'}
                            </Badge>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Amount:</span>
                            <span>${(charge.amount / 100).toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 p-3 bg-white rounded border">
                <div className="flex items-center gap-2 mb-2">
                  <ExternalLink className="w-4 h-4" />
                  <span className="font-medium">How to Verify in Stripe Dashboard:</span>
                </div>
                <ol className="text-sm space-y-1 text-gray-700">
                  <li>1. Go to <a href="https://dashboard.stripe.com/payments" target="_blank" className="text-blue-600 underline">Stripe Dashboard → Payments</a></li>
                  <li>2. Look for payment with amount ${(verificationResult.session.amount_total / 100).toFixed(2)}</li>
                  <li>3. Check if it shows "Succeeded" status</li>
                  <li>4. Verify the customer email matches: {verificationResult.session.customer_email}</li>
                </ol>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Information Card */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gmh-slate mb-3">Payment System Overview:</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-blue-900 mb-2">System Components:</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• Stripe Payment Processing</li>
                  <li>• Supabase Database Integration</li>
                  <li>• Membership Management System</li>
                  <li>• Commission Tracking (PAP)</li>
                  <li>• Referral Code System</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-2">Edge Functions:</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• create-test-payment ($1 tests)</li>
                  <li>• create-membership-checkout</li>
                  <li>• process-membership-payment</li>
                  <li>• stripe-payment-test</li>
                  <li>• pap-track-sale</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-2">Test Cards (Stripe):</h4>
                <ul className="space-y-1 text-gray-700">
                  <li>• 4242424242424242 (Success)</li>
                  <li>• 4000000000000002 (Declined)</li>
                  <li>• 4000000000009995 (Insufficient funds)</li>
                  <li>• Use any future date for expiry</li>
                  <li>• Use any 3-digit CVC</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default StripePaymentTest;