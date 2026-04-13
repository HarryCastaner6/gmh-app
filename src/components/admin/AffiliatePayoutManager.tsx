import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DollarSign, RefreshCw, Play, CheckCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface PayoutRequest {
  id: string;
  affiliate_user_id: string;
  amount_cents: number;
  payout_method: string;
  status: string;
  created_at: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

export function AffiliatePayoutManager() {
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('affiliate_payout_requests' as any)
        .select(`
          *,
          profiles!affiliate_payout_requests_affiliate_user_id_fkey (
            full_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPayouts(data as any || []);
    } catch (error) {
      console.error('Error fetching payouts:', error);
      toast.error('Failed to load payout requests');
    } finally {
      setLoading(false);
    }
  };

  const processPayouts = async () => {
    try {
      setProcessing(true);
      toast.info('Starting automated payout processing...');

      const { data, error } = await supabase.functions.invoke('process-affiliate-payouts');

      if (error) throw error;

      toast.success(`Processed ${data.processed} payouts, ${data.failed} failed`);
      await fetchPayouts();
    } catch (error: any) {
      console.error('Error processing payouts:', error);
      toast.error(error.message || 'Failed to process payouts');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      completed: 'default',
      failed: 'destructive',
      processing: 'secondary',
      pending: 'outline'
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  const pendingCount = payouts.filter(p => p.status === 'pending').length;
  const pendingTotal = payouts
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount_cents, 0) / 100;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="w-5 h-5" />
            Affiliate Payout Manager
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchPayouts}
              disabled={loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              variant="gold-glow"
              size="sm"
              onClick={processPayouts}
              disabled={processing || pendingCount === 0}
            >
              <Play className="w-4 h-4 mr-2" />
              Process {pendingCount} Payouts
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="text-sm text-orange-700">Pending Payouts</div>
            <div className="text-2xl font-bold text-orange-900">{pendingCount}</div>
            <div className="text-xs text-orange-600">${pendingTotal.toFixed(2)} total</div>
          </div>
          <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="text-sm text-green-700">Total Requests</div>
            <div className="text-2xl font-bold text-green-900">{payouts.length}</div>
            <div className="text-xs text-green-600">All time</div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[500px]">
          <div className="space-y-3">
            {payouts.map((payout) => (
              <div
                key={payout.id}
                className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-medium">{payout.profiles?.full_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {payout.profiles?.email}
                    </div>
                  </div>
                  {getStatusBadge(payout.status)}
                </div>

                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Amount: </span>
                    <span className="font-medium">
                      ${(payout.amount_cents / 100).toFixed(2)}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Method: </span>
                    <span className="capitalize">
                      {payout.payout_method.replace('_', ' ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Requested: </span>
                    <span>{format(new Date(payout.created_at), 'MMM d')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}