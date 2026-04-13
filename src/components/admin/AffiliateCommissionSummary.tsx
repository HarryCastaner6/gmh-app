import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DollarSign, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface CommissionData {
  affiliate_user_id: string;
  affiliate_name: string;
  affiliate_email: string;
  total_earned_cents: number;
  pending_cents: number;
  paid_cents: number;
  commission_count: number;
  last_commission_date: string;
}

export function AffiliateCommissionSummary() {
  const [commissions, setCommissions] = useState<CommissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({
    totalEarned: 0,
    totalPending: 0,
    totalPaid: 0,
    affiliateCount: 0
  });

  useEffect(() => {
    fetchCommissions();
  }, []);

  const fetchCommissions = async () => {
    try {
      setLoading(true);

      // Fetch all commissions with affiliate profile data
      const { data: commissionsData, error } = await supabase
        .from('affiliate_commissions')
        .select(`
          *,
          profiles!affiliate_commissions_affiliate_user_id_fkey (
            full_name,
            email
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Group by affiliate
      const grouped = (commissionsData as any[])?.reduce((acc: Record<string, CommissionData>, comm) => {
        const userId = comm.affiliate_user_id;
        
        if (!acc[userId]) {
          acc[userId] = {
            affiliate_user_id: userId,
            affiliate_name: comm.profiles?.full_name || 'Unknown',
            affiliate_email: comm.profiles?.email || 'Unknown',
            total_earned_cents: 0,
            pending_cents: 0,
            paid_cents: 0,
            commission_count: 0,
            last_commission_date: comm.created_at
          };
        }

        acc[userId].total_earned_cents += comm.commission_amount_cents;
        acc[userId].commission_count += 1;

        if (comm.status === 'pending') {
          acc[userId].pending_cents += comm.commission_amount_cents;
        } else if (comm.status === 'paid') {
          acc[userId].paid_cents += comm.commission_amount_cents;
        }

        // Track latest commission date
        if (new Date(comm.created_at) > new Date(acc[userId].last_commission_date)) {
          acc[userId].last_commission_date = comm.created_at;
        }

        return acc;
      }, {}) || {};

      const commissionsArray = Object.values(grouped) as CommissionData[];
      const sortedCommissions = commissionsArray.sort(
        (a, b) => b.total_earned_cents - a.total_earned_cents
      );

      setCommissions(sortedCommissions);

      // Calculate summary
      const totalEarned = sortedCommissions.reduce((sum, c) => sum + c.total_earned_cents, 0);
      const totalPending = sortedCommissions.reduce((sum, c) => sum + c.pending_cents, 0);
      const totalPaid = sortedCommissions.reduce((sum, c) => sum + c.paid_cents, 0);

      setSummary({
        totalEarned: totalEarned / 100,
        totalPending: totalPending / 100,
        totalPaid: totalPaid / 100,
        affiliateCount: commissionsArray.length
      });

    } catch (error) {
      console.error('Error fetching commissions:', error);
      toast.error('Failed to load commission data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-2 border-gmh-amber/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-gmh-amber" />
          Affiliate Commission Earnings Summary
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Real-time tracking of all affiliate commissions earned vs paid out
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg">
            <TrendingUp className="w-5 h-5 text-green-600 mb-2" />
            <div className="text-2xl font-bold text-green-900">
              ${loading ? '...' : summary.totalEarned.toFixed(2)}
            </div>
            <div className="text-xs text-green-700">Total Earned</div>
          </div>
          <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg">
            <Clock className="w-5 h-5 text-orange-600 mb-2" />
            <div className="text-2xl font-bold text-orange-900">
              ${loading ? '...' : summary.totalPending.toFixed(2)}
            </div>
            <div className="text-xs text-orange-700">Pending Payout</div>
          </div>
          <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
            <CheckCircle className="w-5 h-5 text-blue-600 mb-2" />
            <div className="text-2xl font-bold text-blue-900">
              ${loading ? '...' : summary.totalPaid.toFixed(2)}
            </div>
            <div className="text-xs text-blue-700">Total Paid Out</div>
          </div>
          <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-lg">
            <TrendingUp className="w-5 h-5 text-purple-600 mb-2" />
            <div className="text-2xl font-bold text-purple-900">
              {loading ? '...' : summary.affiliateCount}
            </div>
            <div className="text-xs text-purple-700">Active Earners</div>
          </div>
        </div>

        {summary.totalPending > 0 && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
            <div className="text-sm text-orange-900">
              <span className="font-semibold">${summary.totalPending.toFixed(2)} pending payout</span> - 
              Affiliates can request payouts when they have $50+ in pending commissions.
            </div>
          </div>
        )}

        <ScrollArea className="h-[400px]">
          <div className="space-y-3">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading commission data...
              </div>
            ) : commissions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No commissions earned yet
              </div>
            ) : (
              commissions.map((comm) => (
                <div
                  key={comm.affiliate_user_id}
                  className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="font-medium">{comm.affiliate_name}</div>
                      <div className="text-sm text-muted-foreground">{comm.affiliate_email}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {comm.commission_count} commission{comm.commission_count !== 1 ? 's' : ''}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-gmh-amber">
                        ${(comm.total_earned_cents / 100).toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground">Total Earned</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-2 bg-orange-50 border border-orange-200 rounded">
                      <div className="text-xs text-orange-700 mb-1">Pending</div>
                      <div className="font-semibold text-orange-900">
                        ${(comm.pending_cents / 100).toFixed(2)}
                      </div>
                    </div>
                    <div className="p-2 bg-green-50 border border-green-200 rounded">
                      <div className="text-xs text-green-700 mb-1">Paid Out</div>
                      <div className="font-semibold text-green-900">
                        ${(comm.paid_cents / 100).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {comm.pending_cents >= 5000 && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
                      ✅ Eligible for payout request ($50+ threshold met)
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
