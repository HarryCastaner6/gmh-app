import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { MousePointer, Calendar, Globe, Mail } from 'lucide-react';

interface Click {
  id: string;
  created_at: string;
  status: string;
  page_url: string | null;
  session_id: string | null;
  conversion_value_cents?: number;
  converted_at?: string;
}

export function AffiliateClickLog() {
  const { user } = useAuth();
  const [clicks, setClicks] = useState<Click[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.email) {
      fetchClicks();
    }
  }, [user]);

  const fetchClicks = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('affiliate_clicks_backup')
        .select('id, created_at, status, page_url, session_id, conversion_value_cents, converted_at')
        .eq('referrer_email', user?.email)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setClicks(data || []);
    } catch (error) {
      console.error('Error fetching clicks:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (click: Click) => {
    const { status, page_url, conversion_value_cents } = click;
    
    // Check for partner statuses
    if (page_url?.includes('founding-member-form:')) {
      if (status === 'paid') {
        // Show the actual payment amount
        const amount = conversion_value_cents === 50 ? '$0.50 (TEST)' : '$997';
        return <Badge variant="default" className="bg-green-600">Paid ({amount})</Badge>;
      }
      return <Badge variant="outline" className="border-gmh-amber text-gmh-amber">Form Filled Out</Badge>;
    }
    
    // Check for pre-registration
    if (page_url?.includes('pre-registration:')) {
      if (conversion_value_cents === 0) {
        return <Badge variant="default">Pre-Registered</Badge>;
      }
    }
    
    // Default statuses
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      'tracked': 'secondary',
      'linked': 'default',
      'expired': 'destructive',
      'converted': 'default'
    };
    const labels: Record<string, string> = {
      'tracked': 'Clicked',
      'linked': 'Registered',
      'expired': 'Expired',
      'converted': 'Converted'
    };
    return <Badge variant={variants[status] || 'secondary'}>{labels[status] || status}</Badge>;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MousePointer className="w-5 h-5" />
          Click Log
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Recent clicks on your affiliate links (last 50)
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gmh-amber mx-auto"></div>
          </div>
        ) : clicks.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MousePointer className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>No clicks tracked yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Page</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {clicks.map((click) => (
                  <TableRow key={click.id}>
                    <TableCell className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      {format(new Date(click.created_at), 'MMM dd, yyyy HH:mm')}
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(click)}
                    </TableCell>
                    <TableCell>
                      {click.page_url?.includes('pre-registration:') ? (
                        <span className="text-sm font-medium text-green-600">
                          📧 {click.page_url.replace('pre-registration: ', '')}
                        </span>
                      ) : click.page_url?.includes('founding-member-form:') ? (
                        <span className="text-sm font-medium text-gmh-amber">
                          💎 {click.page_url.replace('founding-member-form: ', '')}
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm truncate max-w-xs">
                        {click.page_url?.includes('pre-registration:') 
                          ? 'Alpha Pre-Registration' 
                          : click.page_url?.includes('founding-member-form:')
                          ? 'Partner Registration'
                          : click.page_url || 'Unknown'}
                      </span>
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
