import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { DollarSign, CreditCard, AlertCircle, CheckCircle2, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface AffiliatePayoutRequestProps {
  pendingCommissions: number;
  onRequestSubmitted: () => void;
}

export function AffiliatePayoutRequest({ pendingCommissions, onRequestSubmitted }: AffiliatePayoutRequestProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [stripeStatus, setStripeStatus] = useState<{
    connected: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    loading: boolean;
  }>({ connected: false, chargesEnabled: false, payoutsEnabled: false, loading: true });
  const [notes, setNotes] = useState('');

  // Check Stripe Connect status on mount
  useEffect(() => {
    checkStripeStatus();
  }, []);

  const checkStripeStatus = async () => {
    try {
      setStripeStatus(prev => ({ ...prev, loading: true }));
      const { data, error } = await supabase.functions.invoke('stripe-connect-status');
      if (error) throw error;
      setStripeStatus({
        connected: data.connected,
        chargesEnabled: data.chargesEnabled,
        payoutsEnabled: data.payoutsEnabled,
        loading: false,
      });
    } catch (error) {
      console.error('Error checking Stripe status:', error);
      setStripeStatus({ connected: false, chargesEnabled: false, payoutsEnabled: false, loading: false });
    }
  };

  const handleStripeConnect = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('stripe-connect-onboard', {
        body: { returnPath: '/affiliate' }
      });
      if (error) throw error;
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      console.error('Stripe Connect error:', error);
      toast.error(error.message || 'Failed to connect Stripe');
    }
  };

  const handlePayoutRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    if (pendingCommissions < 50) {
      toast.error('Minimum payout amount is $50.00');
      return;
    }

    if (!stripeStatus.connected) {
      toast.error('Please connect your Stripe account first to receive payouts.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('affiliate_payout_requests' as any)
        .insert({
          affiliate_user_id: user.id,
          amount_cents: Math.round(pendingCommissions * 100),
          payout_method: 'stripe_connect',
          payout_details: { notes },
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Payout request submitted! Funds will be transferred to your Stripe account.');
      onRequestSubmitted();
      setNotes('');
    } catch (error) {
      console.error('Payout request error:', error);
      toast.error('Failed to submit payout request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5" />
          Request Payout
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Payouts are sent directly to your connected Stripe account (minimum $50.00)
        </p>
      </CardHeader>
      <CardContent>
        <div className="mb-6 p-4 bg-gradient-subtle rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <CreditCard className="w-5 h-5 text-gmh-amber" />
            <span className="font-medium">Available for Payout</span>
          </div>
          <div className="text-2xl font-bold text-gmh-slate">
            ${pendingCommissions.toFixed(2)}
          </div>
        </div>

        {/* Stripe Connect Status */}
        <div className={`mb-4 p-4 rounded-lg border ${
          stripeStatus.loading
            ? 'bg-muted/50 border-muted'
            : stripeStatus.connected && stripeStatus.payoutsEnabled
              ? 'bg-green-50 border-green-200'
              : stripeStatus.connected
                ? 'bg-amber-50 border-amber-200'
                : 'bg-red-50 border-red-200'
        }`}>
          {stripeStatus.loading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Checking Stripe account status...</span>
            </div>
          ) : stripeStatus.connected && stripeStatus.payoutsEnabled ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-800">Stripe Connected</p>
                  <p className="text-sm text-green-700">Your account is ready to receive payouts</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={checkStripeStatus}>
                Refresh
              </Button>
            </div>
          ) : stripeStatus.connected ? (
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">Stripe Verification Pending</p>
                  <p className="text-sm text-amber-700">
                    Your account is connected but payouts aren't enabled yet. Stripe is verifying your details.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={checkStripeStatus}>
                  Refresh Status
                </Button>
                <Button variant="outline" size="sm" onClick={handleStripeConnect}>
                  <ExternalLink className="w-4 h-4 mr-1" />
                  Complete Setup
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Stripe Not Connected</p>
                  <p className="text-sm text-red-700">
                    You must connect a Stripe account to receive affiliate payouts.
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={handleStripeConnect} className="w-full">
                <ExternalLink className="w-4 h-4 mr-2" />
                Connect Stripe Account
              </Button>
            </div>
          )}
        </div>

        {pendingCommissions < 50 && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
            <div>
              <div className="font-medium text-orange-800">Minimum Payout Not Met</div>
              <div className="text-sm text-orange-700">
                You need at least $50.00 in pending commissions to request a payout.
                Current amount: ${pendingCommissions.toFixed(2)}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handlePayoutRequest} className="space-y-4">
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Payout Method</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Stripe Connect — funds transfer directly to your connected Stripe account
            </p>
          </div>

          <div>
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional information for processing your payout..."
              rows={3}
            />
          </div>

          <Button 
            type="submit" 
            disabled={loading || pendingCommissions < 50 || !stripeStatus.connected}
            className="w-full"
          >
            {loading ? 'Submitting Request...' : `Request Payout of $${pendingCommissions.toFixed(2)}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
