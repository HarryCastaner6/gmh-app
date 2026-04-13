import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { Eye, User, Calendar } from 'lucide-react';

interface Referral {
  id: string;
  created_at: string;
  status: string;
  converted_at: string | null;
  conversion_value_cents: number | null;
  referred_user_id: string | null;
  referred_user_name?: string;
  referred_user_email?: string;
}

export function AffiliateReferralLog() {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetchReferrals();
    }
  }, [user]);

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('affiliate_referrals')
        .select(`
          *,
          profiles!affiliate_referrals_referred_user_id_fkey(
            full_name,
            email
          )
        `)
        .eq('referrer_email', user?.email)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform data to flatten profile info
      const transformedData = (data || []).map(referral => ({
        ...referral,
        referred_user_name: referral.profiles?.full_name,
        referred_user_email: referral.profiles?.email
      }));
      
      setReferrals(transformedData);
    } catch (error) {
      console.error('Error fetching referrals:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (referral: Referral) => {
    const { status, converted_at, conversion_value_cents } = referral;
    
    // Check if it's a pre-registration (converted_at exists but value is 0)
    if (converted_at && conversion_value_cents === 0) {
      return <Badge variant="default">Pre-Registered</Badge>;
    }
    
    // Check if it's a paid partner
    if (converted_at && (conversion_value_cents === 149700 || conversion_value_cents === 299700 || conversion_value_cents === 99700 || conversion_value_cents === 50)) {
      const amount = conversion_value_cents === 50 ? '$0.50 (TEST)' : `$${(conversion_value_cents / 100).toLocaleString()}`;
      return <Badge variant="default" className="bg-green-600">Paid ({amount})</Badge>;
    }
    
    // Default statuses
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      'pending': 'outline',
      'converted': 'default',
      'expired': 'destructive'
    };
    const labels: Record<string, string> = {
      'pending': 'Pending',
      'converted': 'Converted',
      'expired': 'Expired'
    };
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5" />
          Referral Log
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Track all your referrals and their conversion status
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto"></div>
          </div>
        ) : referrals.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <User className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No referrals yet. Start sharing your link!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Referred User</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Converted</TableHead>
                  <TableHead className="text-right">Value</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {referrals.map((referral) => (
                  <TableRow key={referral.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">{referral.referred_user_name || 'Unknown'}</div>
                          <div className="text-xs text-muted-foreground">{referral.referred_user_email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      {format(new Date(referral.created_at), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={
                          referral.status === 'converted' && (referral.conversion_value_cents === 149700 || referral.conversion_value_cents === 299700 || referral.conversion_value_cents === 99700 || referral.conversion_value_cents === 50) ? 'default' : 
                          referral.converted_at && referral.conversion_value_cents === 0 ? 'secondary' :
                          'outline'
                        }
                        className={
                          (referral.conversion_value_cents === 149700 || referral.conversion_value_cents === 299700 || referral.conversion_value_cents === 99700 || referral.conversion_value_cents === 50) ? 'bg-green-600' : ''
                        }
                      >
                        {referral.status === 'converted' && (referral.conversion_value_cents === 149700 || referral.conversion_value_cents === 299700 || referral.conversion_value_cents === 99700 || referral.conversion_value_cents === 50)
                          ? `Paid ($${(referral.conversion_value_cents / 100).toLocaleString()}${referral.conversion_value_cents === 50 ? ' TEST' : ''})`
                          : referral.converted_at && referral.conversion_value_cents === 0 ? 'Pre-Registered' 
                          : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {referral.converted_at 
                        ? format(new Date(referral.converted_at), 'MMM dd, yyyy')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {referral.conversion_value_cents 
                        ? `$${(referral.conversion_value_cents / 100).toFixed(2)}`
                        : referral.converted_at ? 'Pre-reg' : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
