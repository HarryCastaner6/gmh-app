import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, DollarSign, Users, TrendingUp, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Referral {
  id: string;
  referrer_email: string;
  referred_user_id: string | null;
  status: string;
  created_at: string;
  converted_at: string | null;
  conversion_value_cents: number | null;
  referral_code: string | null;
  referrer_name?: string;
  referred_user_name?: string;
  referred_user_email?: string;
}

interface ClickLog {
  id: string;
  referrer_email: string;
  status: string;
  conversion_value_cents: number | null;
  converted_at: string | null;
  created_at: string;
  page_url: string | null;
  session_id: string | null;
}

interface PayoutSummary {
  referrerEmail: string;
  referrerName: string;
  totalReferrals: number;
  totalPaidReferrals: number;
  totalRevenue: number;
  commissionRate: number;
  totalPayout: number;
}

export function AdminReferralTracking() {
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [clicks, setClicks] = useState<ClickLog[]>([]);
  const [payoutSummaries, setPayoutSummaries] = useState<PayoutSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const FOUNDING_MEMBER_COMMISSION_RATE = 0.20; // 20% for partners
  const REGULAR_COMMISSION_RATE = 0.10; // 10% for regular members

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch referrals from affiliate_referrals
      const { data: referralsData, error: referralsError } = await supabase
        .from('affiliate_referrals')
        .select('*')
        .order('created_at', { ascending: false });

      if (referralsError) throw referralsError;

      // Fetch clicks from affiliate_clicks_backup
      const { data: clicksData, error: clicksError } = await supabase
        .from('affiliate_clicks_backup')
        .select('*')
        .order('created_at', { ascending: false });

      if (clicksError) throw clicksError;

      // Enrich referrals with profile names
      const enrichedReferrals = await Promise.all(
        (referralsData || []).map(async (referral) => {
          // Get referrer name
          const { data: referrerProfile } = await supabase
            .from('profiles')
            .select('full_name')
            .eq('email', referral.referrer_email)
            .maybeSingle();

          // Get referred user name if exists
          let referredUserName = '';
          let referredUserEmail = '';
          if (referral.referred_user_id) {
            const { data: referredProfile } = await supabase
              .from('profiles')
              .select('full_name, email')
              .eq('id', referral.referred_user_id)
              .maybeSingle();
            
            referredUserName = referredProfile?.full_name || '';
            referredUserEmail = referredProfile?.email || '';
          }

          return {
            ...referral,
            referrer_name: referrerProfile?.full_name || referral.referrer_email,
            referred_user_name: referredUserName,
            referred_user_email: referredUserEmail,
          };
        })
      );

      setReferrals(enrichedReferrals);
      setClicks(clicksData || []);

      // Calculate payout summaries
      calculatePayoutSummaries(enrichedReferrals, clicksData || []);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch referral data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const calculatePayoutSummaries = async (referralsData: Referral[], clicksData: ClickLog[]) => {
    // Group by referrer email
    const referrerMap = new Map<string, PayoutSummary>();

    // Process referrals
    for (const referral of referralsData) {
      const email = referral.referrer_email;
      if (!referrerMap.has(email)) {
        referrerMap.set(email, {
          referrerEmail: email,
          referrerName: referral.referrer_name || email,
          totalReferrals: 0,
          totalPaidReferrals: 0,
          totalRevenue: 0,
          commissionRate: FOUNDING_MEMBER_COMMISSION_RATE,
          totalPayout: 0,
        });
      }

      const summary = referrerMap.get(email)!;
      summary.totalReferrals++;

      if (referral.status === 'converted' && referral.conversion_value_cents) {
        summary.totalPaidReferrals++;
        summary.totalRevenue += referral.conversion_value_cents;
      }
    }

    // Process clicks
    for (const click of clicksData) {
      const email = click.referrer_email;
      if (!referrerMap.has(email)) {
        // Get referrer name
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('email', email)
          .maybeSingle();

        referrerMap.set(email, {
          referrerEmail: email,
          referrerName: profile?.full_name || email,
          totalReferrals: 0,
          totalPaidReferrals: 0,
          totalRevenue: 0,
          commissionRate: FOUNDING_MEMBER_COMMISSION_RATE,
          totalPayout: 0,
        });
      }

      const summary = referrerMap.get(email)!;

      if (click.status === 'paid' && click.conversion_value_cents) {
        summary.totalPaidReferrals++;
        summary.totalRevenue += click.conversion_value_cents;
      }
    }

    // Calculate payouts
    const summaries = Array.from(referrerMap.values()).map((summary) => ({
      ...summary,
      totalPayout: Math.floor(summary.totalRevenue * summary.commissionRate),
    }));

    setPayoutSummaries(summaries.sort((a, b) => b.totalRevenue - a.totalRevenue));
  };

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: any }> = {
      pending: { variant: 'outline', icon: Clock },
      converted: { variant: 'default', icon: CheckCircle },
      paid: { variant: 'default', icon: CheckCircle },
      form_filled_out: { variant: 'secondary', icon: AlertCircle },
    };

    const config = variants[status] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="gap-1">
        <Icon className="h-3 w-3" />
        {status.replace(/_/g, ' ').toUpperCase()}
      </Badge>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gmh-amber" />
        </CardContent>
      </Card>
    );
  }

  const totalStats = {
    totalReferrals: referrals.length + clicks.length,
    totalPaidReferrals: referrals.filter(r => r.status === 'converted').length + clicks.filter(c => c.status === 'paid').length,
    totalRevenue: [...referrals, ...clicks].reduce((sum, item) => sum + (item.conversion_value_cents || 0), 0),
    totalPayouts: payoutSummaries.reduce((sum, p) => sum + p.totalPayout, 0),
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Referrals</p>
                <p className="text-2xl font-bold text-gmh-slate">{totalStats.totalReferrals}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Paid Referrals</p>
                <p className="text-2xl font-bold text-gmh-slate">{totalStats.totalPaidReferrals}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-gmh-slate">{formatCurrency(totalStats.totalRevenue)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-gmh-amber" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Payouts</p>
                <p className="text-2xl font-bold text-gmh-slate">{formatCurrency(totalStats.totalPayouts)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tables */}
      <Tabs defaultValue="payouts" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="payouts">Payout Breakdown</TabsTrigger>
          <TabsTrigger value="referrals">All Referrals</TabsTrigger>
          <TabsTrigger value="clicks">Click Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="payouts">
          <Card>
            <CardHeader>
              <CardTitle>Payout Breakdown by Referrer</CardTitle>
              <CardDescription>Commission calculations for each affiliate</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Referrer</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead className="text-center">Total Referrals</TableHead>
                    <TableHead className="text-center">Paid Referrals</TableHead>
                    <TableHead className="text-right">Total Revenue</TableHead>
                    <TableHead className="text-center">Commission Rate</TableHead>
                    <TableHead className="text-right">Total Payout</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payoutSummaries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        No payout data available
                      </TableCell>
                    </TableRow>
                  ) : (
                    payoutSummaries.map((summary) => (
                      <TableRow key={summary.referrerEmail}>
                        <TableCell className="font-medium">{summary.referrerName}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">{summary.referrerEmail}</TableCell>
                        <TableCell className="text-center">{summary.totalReferrals}</TableCell>
                        <TableCell className="text-center">{summary.totalPaidReferrals}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(summary.totalRevenue)}</TableCell>
                        <TableCell className="text-center">{(summary.commissionRate * 100).toFixed(0)}%</TableCell>
                        <TableCell className="text-right font-bold text-green-600">{formatCurrency(summary.totalPayout)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals">
          <Card>
            <CardHeader>
              <CardTitle>All Referrals</CardTitle>
              <CardDescription>Complete referral tracking from affiliate_referrals table</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Referrer</TableHead>
                    <TableHead>Referred User</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Converted</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {referrals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No referrals found
                      </TableCell>
                    </TableRow>
                  ) : (
                    referrals.map((referral) => (
                      <TableRow key={referral.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{referral.referrer_name}</div>
                            <div className="text-xs text-muted-foreground">{referral.referrer_email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          {referral.referred_user_name ? (
                            <div>
                              <div className="font-medium">{referral.referred_user_name}</div>
                              <div className="text-xs text-muted-foreground">{referral.referred_user_email}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Pending</span>
                          )}
                        </TableCell>
                        <TableCell>{getStatusBadge(referral.status)}</TableCell>
                        <TableCell className="text-sm">{formatDate(referral.created_at)}</TableCell>
                        <TableCell className="text-sm">{formatDate(referral.converted_at)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {referral.conversion_value_cents ? formatCurrency(referral.conversion_value_cents) : '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clicks">
          <Card>
            <CardHeader>
              <CardTitle>Click & Conversion Logs</CardTitle>
              <CardDescription>Detailed tracking from affiliate_clicks_backup table</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Referrer Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Page/Details</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Converted</TableHead>
                    <TableHead className="text-right">Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {clicks.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        No click logs found
                      </TableCell>
                    </TableRow>
                  ) : (
                    clicks.map((click) => (
                      <TableRow key={click.id}>
                        <TableCell className="font-medium">{click.referrer_email}</TableCell>
                        <TableCell>{getStatusBadge(click.status)}</TableCell>
                        <TableCell className="text-sm max-w-xs truncate">{click.page_url || 'N/A'}</TableCell>
                        <TableCell className="text-sm">{formatDate(click.created_at)}</TableCell>
                        <TableCell className="text-sm">{formatDate(click.converted_at)}</TableCell>
                        <TableCell className="text-right font-medium">
                          {click.conversion_value_cents ? formatCurrency(click.conversion_value_cents) : '-'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
