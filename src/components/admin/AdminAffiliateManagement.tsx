import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Users, DollarSign, TrendingUp, Search, Eye, Download } from 'lucide-react';
import { toast } from 'sonner';

interface AffiliateProfile {
  id: string;
  email: string;
  full_name: string | null;
  is_pap_affiliate: boolean;
  pap_affiliate_id: string | null;
  created_at: string;
}

interface AffiliateStats {
  totalAffiliates: number;
  activeAffiliates: number;
  totalReferrals: number;
  totalCommissions: number;
  pendingPayouts: number;
}

export function AdminAffiliateManagement() {
  const [affiliates, setAffiliates] = useState<AffiliateProfile[]>([]);
  const [stats, setStats] = useState<AffiliateStats>({
    totalAffiliates: 0,
    activeAffiliates: 0,
    totalReferrals: 0,
    totalCommissions: 0,
    pendingPayouts: 0
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAffiliates();
    fetchStats();
  }, []);

  const fetchAffiliates = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, is_pap_affiliate, pap_affiliate_id, created_at')
        .eq('is_pap_affiliate', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAffiliates(data || []);
    } catch (error) {
      console.error('Error fetching affiliates:', error);
      toast.error('Failed to load affiliates');
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);

      // Get total affiliates
      const { count: totalAffiliates } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('is_pap_affiliate', true);

      // Get total referrals
      const { count: totalReferrals } = await supabase
        .from('affiliate_referrals')
        .select('*', { count: 'exact', head: true });

      // Get total commissions
      const { data: commissions } = await supabase
        .from('affiliate_commissions')
        .select('commission_amount_cents, status');

      const totalCommissions = commissions?.reduce((sum, c) => sum + c.commission_amount_cents, 0) || 0;
      const pendingPayouts = commissions?.filter(c => c.status === 'pending')
        .reduce((sum, c) => sum + c.commission_amount_cents, 0) || 0;

      setStats({
        totalAffiliates: totalAffiliates || 0,
        activeAffiliates: totalAffiliates || 0,
        totalReferrals: totalReferrals || 0,
        totalCommissions: totalCommissions / 100,
        pendingPayouts: pendingPayouts / 100
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    const csv = [
      ['Email', 'Name', 'Affiliate ID', 'Join Date'].join(','),
      ...affiliates.map(a => [
        a.email,
        a.full_name || '',
        a.pap_affiliate_id || '',
        format(new Date(a.created_at), 'yyyy-MM-dd')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `affiliates-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('Affiliate data exported');
  };

  const filteredAffiliates = affiliates.filter(a =>
    a.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Total Affiliates</span>
            </div>
            <div className="text-2xl font-bold">{stats.totalAffiliates}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Active</span>
            </div>
            <div className="text-2xl font-bold">{stats.activeAffiliates}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Referrals</span>
            </div>
            <div className="text-2xl font-bold">{stats.totalReferrals}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <span className="text-sm text-muted-foreground">Total Earned</span>
            </div>
            <div className="text-2xl font-bold text-green-600">${stats.totalCommissions.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-orange-500" />
              <span className="text-sm text-muted-foreground">Pending Payout</span>
            </div>
            <div className="text-2xl font-bold text-orange-500">${stats.pendingPayouts.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* Affiliates List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Affiliates</CardTitle>
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
          </div>
          <div className="flex items-center gap-2 mt-4">
            <Search className="w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by email or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Affiliate ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Join Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAffiliates.map((affiliate) => (
                    <TableRow key={affiliate.id}>
                      <TableCell className="font-medium">{affiliate.email}</TableCell>
                      <TableCell>{affiliate.full_name || '-'}</TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {affiliate.pap_affiliate_id || affiliate.email}
                        </code>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default">Active</Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(affiliate.created_at), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(`/admin/affiliate/${affiliate.id}`, '_blank')}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
