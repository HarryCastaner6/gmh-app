import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, Calendar, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format, startOfWeek, startOfMonth } from 'date-fns';

interface CommissionBreakdown {
  commission_date: string;
  week_start: string;
  month_start: string;
  commission_count: number;
  total_cents: number;
  status: string;
}

export function CommissionBreakdown() {
  const { user } = useAuth();
  const [breakdowns, setBreakdowns] = useState<CommissionBreakdown[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  useEffect(() => {
    if (user?.id) {
      fetchBreakdowns();
    }
  }, [user]);

  const fetchBreakdowns = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('affiliate_commission_breakdown' as any)
        .select('*')
        .eq('affiliate_user_id', user.id)
        .order('commission_date', { ascending: false });

      if (error) throw error;
      setBreakdowns(data as any || []);
    } catch (error) {
      console.error('Error fetching commission breakdown:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupByPeriod = () => {
    const grouped = new Map<string, CommissionBreakdown[]>();

    breakdowns.forEach((breakdown) => {
      let key = '';
      if (view === 'daily') {
        key = breakdown.commission_date;
      } else if (view === 'weekly') {
        key = breakdown.week_start;
      } else {
        key = breakdown.month_start;
      }

      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(breakdown);
    });

    return Array.from(grouped.entries()).map(([period, items]) => ({
      period,
      total: items.reduce((sum, item) => sum + item.total_cents, 0),
      count: items.reduce((sum, item) => sum + item.commission_count, 0),
      pending: items.filter(i => i.status === 'pending').reduce((sum, i) => sum + i.total_cents, 0),
      paid: items.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total_cents, 0),
    }));
  };

  const formatPeriod = (period: string) => {
    try {
      const date = new Date(period);
      if (view === 'daily') {
        return format(date, 'MMM d, yyyy');
      } else if (view === 'weekly') {
        return `Week of ${format(date, 'MMM d, yyyy')}`;
      } else {
        return format(date, 'MMMM yyyy');
      }
    } catch {
      return period;
    }
  };

  const periodData = groupByPeriod();

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          Loading commission breakdown...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Commission Breakdown
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track your earnings over time with detailed breakdowns
        </p>
      </CardHeader>
      <CardContent>
        <Tabs value={view} onValueChange={(v) => setView(v as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>

          <TabsContent value={view} className="mt-6 space-y-4">
            {periodData.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No commission data yet</p>
                <p className="text-sm">Start referring members to see your earnings breakdown</p>
              </div>
            ) : (
              periodData.map((data, idx) => (
                <div
                  key={idx}
                  className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gmh-amber" />
                      <span className="font-medium">{formatPeriod(data.period)}</span>
                    </div>
                    <Badge variant="secondary">{data.count} referrals</Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground mb-1">Total</div>
                      <div className="text-2xl font-bold text-gmh-slate">
                        ${(data.total / 100).toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Pending</div>
                      <div className="text-lg font-semibold text-orange-600">
                        ${(data.pending / 100).toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1">Paid</div>
                      <div className="text-lg font-semibold text-green-600">
                        ${(data.paid / 100).toFixed(2)}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500"
                      style={{
                        width: `${data.total > 0 ? (data.paid / data.total) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}