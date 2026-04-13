import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useSubscription } from '@/hooks/useSubscription';
import { SUBSCRIPTION_PLANS } from '@/types/subscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, XCircle, PartyPopper } from 'lucide-react';
import { FoundingMemberBadge } from '@/components/subscription/FoundingMemberBadge';

export default function SubscriptionSuccess() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refetch } = useSubscription();
  
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState<any>(null);

  const sessionId = searchParams.get('session_id');
  const planType = searchParams.get('plan');

  useEffect(() => {
    async function processPayment() {
      if (!sessionId) {
        setStatus('error');
        setErrorMessage('No session ID provided');
        return;
      }

      try {
        const { data, error } = await supabase.functions.invoke('process-plan-payment', {
          body: { session_id: sessionId }
        });

        if (error) throw error;
        
        setResult(data);
        setStatus('success');
        
        // Refresh subscription data
        await refetch();
      } catch (error) {
        console.error('Payment processing error:', error);
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Failed to process payment');
      }
    }

    processPayment();
  }, [sessionId, refetch]);

  if (status === 'processing') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <CardTitle>Processing Your Payment</CardTitle>
            <CardDescription>
              Please wait while we activate your subscription...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
        <Card className="w-full max-w-md border-destructive">
          <CardHeader className="text-center">
            <XCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <CardTitle>Payment Error</CardTitle>
            <CardDescription className="text-destructive">
              {errorMessage}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              If you believe this is an error, please contact support.
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => navigate('/pricing')}>
                Back to Pricing
              </Button>
              <Button onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const planDetails = planType ? SUBSCRIPTION_PLANS[planType as keyof typeof SUBSCRIPTION_PLANS] : null;
  const isFoundingMember = result?.plan === 'partner';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle p-4">
      <Card className="w-full max-w-md border-green-500/50">
        <CardHeader className="text-center">
          {isFoundingMember ? (
            <>
              <PartyPopper className="w-12 h-12 text-amber-500 mx-auto mb-4" />
              <div className="flex justify-center mb-4">
                <FoundingMemberBadge 
                  memberNumber={result?.foundingMemberNumber} 
                  wave={result?.foundingMemberWave}
                  size="lg"
                />
              </div>
              <CardTitle className="text-2xl">Welcome, Partner!</CardTitle>
              <CardDescription>
                You are Partner #{result?.foundingMemberNumber}. 
                Thank you for your trust and support!
              </CardDescription>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <CardTitle>Subscription Activated!</CardTitle>
              <CardDescription>
                Your {planDetails?.name || 'plan'} is now active.
              </CardDescription>
            </>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-medium">{planDetails?.name || result?.plan}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction Fee</span>
              <span className="font-medium">{result?.transactionFee}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Monetization</span>
              <span className="font-medium text-green-600">Enabled</span>
            </div>
          </div>

          {isFoundingMember && (
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <h4 className="font-medium text-amber-800 mb-2">What's Included</h4>
              <ul className="text-sm text-amber-700 space-y-1">
                <li>✓ Lifetime access to all features</li>
                <li>✓ 0% transaction fee (truly free!)</li>
                <li>✓ Priority support</li>
                <li>✓ All future features FREE</li>
                <li>✓ Exclusive Partner badge</li>
              </ul>
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => navigate('/settings')}
            >
              View Settings
            </Button>
            <Button 
              className="flex-1"
              onClick={() => navigate('/circles')}
            >
              Create Circle
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
