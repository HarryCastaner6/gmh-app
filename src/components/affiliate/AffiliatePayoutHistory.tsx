import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, CheckCircle, XCircle, Clock, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format } from 'date-fns';

interface PayoutHistory {
  id: string;
  amount_cents: number;
  payout_method: string;
  transaction_id: string;
  status: string;
  processed_at: string;
  metadata: any;
}

export function AffiliatePayoutHistory() {
  const { user } = useAuth();
  const [payoutHistory, setPayoutHistory] = useState<PayoutHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchPayoutHistory();
    }
  }, [user]);

  const fetchPayoutHistory = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('affiliate_payout_history' as any)
        .select('*')
        .eq('affiliate_user_id', user.id)
        .order('processed_at', { ascending: false });

      if (error) throw error;
      setPayoutHistory(data as any || []);
    } catch (error) {
      console.error('Error fetching payout history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-orange-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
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

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            Payout History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Loading payout history...
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5" />
          Payout History
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          View all your completed and pending payouts
        </p>
      </CardHeader>
      <CardContent>
        {payoutHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <DollarSign className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No payout history yet</p>
            <p className="text-sm">Your completed payouts will appear here</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {payoutHistory.map((payout) => (
                <div
                  key={payout.id}
                  className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(payout.status)}
                      <span className="font-medium">
                        ${(payout.amount_cents / 100).toFixed(2)}
                      </span>
                    </div>
                    {getStatusBadge(payout.status)}
                  </div>

                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Method:</span>
                      <span className="font-medium capitalize">
                        {payout.payout_method.replace('_', ' ')}
                      </span>
                    </div>

                    {payout.transaction_id && (
                      <div className="flex justify-between">
                        <span>Transaction ID:</span>
                        <span className="font-mono text-xs">
                          {payout.transaction_id}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between">
                      <span>Processed:</span>
                      <span>
                        {format(new Date(payout.processed_at), 'MMM d, yyyy')}
                      </span>
                    </div>

                    {payout.metadata?.failure_reason && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-red-700 text-xs">
                        <strong>Failure Reason:</strong> {payout.metadata.failure_reason}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}