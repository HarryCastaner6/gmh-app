import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { DollarSign, RefreshCw, Play, CheckCircle, XCircle, Clock, Edit } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { format } from 'date-fns';

interface PayoutRequest {
  id: string;
  affiliate_user_id: string;
  amount_cents: number;
  payout_method: string;
  status: string;
  created_at: string;
  admin_notes?: string;
  manually_approved_at?: string;
  profiles: {
    full_name: string;
    email: string;
  };
}

export function EnhancedPayoutManager() {
  const { user } = useAuth();
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [selectedPayout, setSelectedPayout] = useState<PayoutRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');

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

  const manuallyApprovePayout = async (payoutId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('affiliate_payout_requests' as any)
        .update({
          manually_approved_by: user.id,
          manually_approved_at: new Date().toISOString(),
          admin_notes: adminNotes,
          status: 'pending'
        })
        .eq('id', payoutId);

      if (error) throw error;

      toast.success('Payout manually approved');
      setSelectedPayout(null);
      setAdminNotes('');
      await fetchPayouts();
    } catch (error: any) {
      console.error('Error approving payout:', error);
      toast.error('Failed to approve payout');
    }
  };

  const delayPayout = async (payoutId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('affiliate_payout_requests' as any)
        .update({
          admin_notes: adminNotes,
          status: 'pending'
        })
        .eq('id', payoutId);

      if (error) throw error;

      toast.success('Payout delayed with notes');
      setSelectedPayout(null);
      setAdminNotes('');
      await fetchPayouts();
    } catch (error: any) {
      console.error('Error delaying payout:', error);
      toast.error('Failed to delay payout');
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-orange-500 animate-spin" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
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
            Enhanced Payout Manager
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
                  <div className="flex items-center gap-2">
                    {getStatusIcon(payout.status)}
                    <div>
                      <div className="font-medium">{payout.profiles?.full_name}</div>
                      <div className="text-sm text-muted-foreground">
                        {payout.profiles?.email}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(payout.status)}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedPayout(payout);
                            setAdminNotes(payout.admin_notes || '');
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Manual Payout Override</DialogTitle>
                          <DialogDescription>
                            Approve or delay this payout request with admin notes
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <label className="text-sm font-medium">Admin Notes</label>
                            <Textarea
                              value={adminNotes}
                              onChange={(e) => setAdminNotes(e.target.value)}
                              placeholder="Add notes about this payout decision..."
                              rows={4}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => manuallyApprovePayout(payout.id)}
                              className="flex-1"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              onClick={() => delayPayout(payout.id)}
                              variant="outline"
                              className="flex-1"
                            >
                              <Clock className="w-4 h-4 mr-2" />
                              Delay
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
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

                {payout.admin_notes && (
                  <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-sm">
                    <span className="font-medium text-blue-900">Admin Notes: </span>
                    <span className="text-blue-700">{payout.admin_notes}</span>
                  </div>
                )}

                {payout.manually_approved_at && (
                  <div className="mt-2 text-xs text-green-600">
                    Manually approved on {format(new Date(payout.manually_approved_at), 'MMM d, yyyy')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}