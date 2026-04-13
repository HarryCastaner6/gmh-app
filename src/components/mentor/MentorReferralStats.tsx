import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, DollarSign, TrendingUp, Sparkles, Loader2 } from "lucide-react";
import { format } from "date-fns";

interface ReferralStats {
  totalReferrals: number;
  convertedReferrals: number;
  conversionRate: number;
  totalRevenue: number;
  pendingCommissions: number;
  paidCommissions: number;
}

interface Referral {
  id: string;
  invited_user_id: string | null;
  status: string | null;
  conversion_value_cents: number | null;
  invited_at: string | null;
  converted_at: string | null;
}

interface Commission {
  id: string;
  commission_amount_cents: number;
  commission_rate: number;
  commission_type: string;
  status: string;
  created_at: string;
}

export function MentorReferralStats() {
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch referrals
      const { data: referralData, error: referralError } = await supabase
        .from("mentor_referrals")
        .select(`
          id,
          invited_user_id,
          status,
          conversion_value_cents,
          invited_at,
          converted_at
        `)
        .eq("inviting_mentor_id", user.id)
        .order("invited_at", { ascending: false })
        .limit(20);

      if (referralError) {
        console.error("Error fetching referrals:", referralError);
      }

      // Fetch commissions
      const { data: commissionData, error: commissionError } = await supabase
        .from("affiliate_commissions")
        .select("*")
        .eq("affiliate_user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);

      if (commissionError) {
        console.error("Error fetching commissions:", commissionError);
      }

      // Calculate stats
      const totalReferrals = referralData?.length || 0;
      const convertedReferrals = referralData?.filter(r => r.status === 'converted').length || 0;
      const totalRevenue = referralData
        ?.filter(r => r.status === 'converted')
        .reduce((sum, r) => sum + (r.conversion_value_cents || 0), 0) || 0;

      const pendingCommissions = commissionData
        ?.filter(c => c.status === 'pending')
        .reduce((sum, c) => sum + c.commission_amount_cents, 0) || 0;

      const paidCommissions = commissionData
        ?.filter(c => c.status === 'paid')
        .reduce((sum, c) => sum + c.commission_amount_cents, 0) || 0;

      setStats({
        totalReferrals,
        convertedReferrals,
        conversionRate: totalReferrals > 0 ? (convertedReferrals / totalReferrals) * 100 : 0,
        totalRevenue: totalRevenue / 100,
        pendingCommissions: pendingCommissions / 100,
        paidCommissions: paidCommissions / 100,
      });

      setReferrals((referralData as Referral[]) || []);
      setCommissions(commissionData || []);
    } catch (error) {
      console.error("Error fetching referral data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalReferrals || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.convertedReferrals || 0} converted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.conversionRate.toFixed(1) || 0}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Commissions</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.pendingCommissions.toFixed(2) || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Earned Total</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.paidCommissions.toFixed(2) || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Lists */}
      <Tabs defaultValue="referrals">
        <TabsList>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
          <TabsTrigger value="commissions">Commissions</TabsTrigger>
        </TabsList>

        <TabsContent value="referrals" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Referrals</CardTitle>
              <CardDescription>Members you've referred to the platform</CardDescription>
            </CardHeader>
            <CardContent>
              {referrals.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No referrals yet. Share your invite link to start earning!
                </p>
              ) : (
                <div className="space-y-4">
                  {referrals.map((referral) => (
                    <div
                      key={referral.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium">
                          User #{referral.invited_user_id?.slice(0, 8) || "Pending"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {referral.invited_at 
                            ? format(new Date(referral.invited_at), "MMM d, yyyy")
                            : "Unknown date"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {referral.conversion_value_cents && (
                          <span className="text-sm font-medium text-green-600">
                            +${(referral.conversion_value_cents / 100).toFixed(2)}
                          </span>
                        )}
                        <Badge
                          variant={referral.status === "converted" ? "default" : "secondary"}
                        >
                          {referral.status || "pending"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissions" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Commission History</CardTitle>
              <CardDescription>Earnings from your referrals</CardDescription>
            </CardHeader>
            <CardContent>
              {commissions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No commissions yet. Keep referring members to earn!
                </p>
              ) : (
                <div className="space-y-4">
                  {commissions.map((commission) => (
                    <div
                      key={commission.id}
                      className="flex items-center justify-between p-4 rounded-lg border"
                    >
                      <div>
                        <p className="font-medium">
                          {commission.commission_type} ({commission.commission_rate * 100}%)
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(commission.created_at), "MMM d, yyyy")}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-bold text-green-600">
                          +${(commission.commission_amount_cents / 100).toFixed(2)}
                        </span>
                        <Badge
                          variant={commission.status === "paid" ? "default" : "secondary"}
                        >
                          {commission.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
