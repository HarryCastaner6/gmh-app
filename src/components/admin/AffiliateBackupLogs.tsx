import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Search, RefreshCw, AlertTriangle, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ClickLog {
  id: string;
  created_at: string;
  referral_code: string | null;
  referrer_email: string | null;
  session_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  page_url: string | null;
  user_id: string | null;
  status: string;
  note: string | null;
}

interface ConversionLog {
  id: string;
  created_at: string;
  order_id: string;
  total_cost_cents: number;
  product_id: string;
  user_email: string | null;
  user_id: string | null;
  affiliate_id: string | null;
  referral_code: string | null;
  referrer_email: string | null;
  pap_status: string;
  pap_response: string | null;
  error: string | null;
  metadata: any;
}

export function AffiliateBackupLogs() {
  const [clickLogs, setClickLogs] = useState<ClickLog[]>([]);
  const [conversionLogs, setConversionLogs] = useState<ConversionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    try {
      // Fetch click logs
      const { data: clicks, error: clickError } = await supabase
        .from('affiliate_clicks_backup')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (clickError) {
        console.error('Error fetching click logs:', clickError);
        toast({
          title: "Error",
          description: "Failed to fetch click logs",
          variant: "destructive",
        });
      } else {
        setClickLogs(clicks || []);
      }

      // Fetch conversion logs
      const { data: conversions, error: conversionError } = await supabase
        .from('affiliate_conversions_backup')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (conversionError) {
        console.error('Error fetching conversion logs:', conversionError);
        toast({
          title: "Error",
          description: "Failed to fetch conversion logs",
          variant: "destructive",
        });
      } else {
        setConversionLogs(conversions || []);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      toast({
        title: "Error",
        description: "Failed to fetch backup logs",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      toast({
        title: "No Data",
        description: "No data available to export",
        variant: "destructive",
      });
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (typeof value === 'object' && value !== null) {
            return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
          }
          return `"${String(value || '').replace(/"/g, '""')}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export Complete",
      description: `${filename} exported successfully`,
    });
  };

  const filterData = (data: any[]) => {
    return data.filter(item => {
      const searchMatch = !searchTerm || 
        Object.values(item).some(value => 
          String(value || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
      
      const dateMatch = !dateFilter || 
        item.created_at?.startsWith(dateFilter);
      
      return searchMatch && dateMatch;
    });
  };

  const filteredClicks = filterData(clickLogs);
  const filteredConversions = filterData(conversionLogs);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Success</Badge>;
      case 'failed':
        return <Badge variant="destructive"><AlertTriangle className="w-3 h-3 mr-1" />Failed</Badge>;
      case 'attempting':
        return <Badge variant="secondary">Attempting</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5" />
          Affiliate Backup Logs
        </CardTitle>
        <CardDescription>
          Secure backup logs of all affiliate activities. These logs are maintained even if PAP fails.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex gap-2 flex-1">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="max-w-xs"
            />
          </div>
          <Button
            onClick={fetchLogs}
            disabled={loading}
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Tabs defaultValue="clicks" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="clicks">
              Click Logs ({filteredClicks.length})
            </TabsTrigger>
            <TabsTrigger value="conversions">
              Conversion Logs ({filteredConversions.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="clicks" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Affiliate Click Backup Logs</h3>
              <Button
                onClick={() => exportToCSV(filteredClicks, 'affiliate_clicks_backup')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Referral Code</TableHead>
                    <TableHead>Referrer Email</TableHead>
                    <TableHead>IP Address</TableHead>
                    <TableHead>Page URL</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClicks.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-sm">
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>{log.referral_code}</TableCell>
                      <TableCell>{log.referrer_email}</TableCell>
                      <TableCell className="font-mono text-sm">{log.ip_address}</TableCell>
                      <TableCell className="max-w-xs truncate" title={log.page_url || ''}>
                        {log.page_url}
                      </TableCell>
                      <TableCell>{getStatusBadge(log.status)}</TableCell>
                    </TableRow>
                  ))}
                  {filteredClicks.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No click logs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="conversions" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Affiliate Conversion Backup Logs</h3>
              <Button
                onClick={() => exportToCSV(filteredConversions, 'affiliate_conversions_backup')}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>

            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>User Email</TableHead>
                    <TableHead>Affiliate ID</TableHead>
                    <TableHead>PAP Status</TableHead>
                    <TableHead>Error</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredConversions.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-mono text-sm">
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell className="font-mono">{log.order_id}</TableCell>
                      <TableCell>${(log.total_cost_cents / 100).toFixed(2)}</TableCell>
                      <TableCell>{log.user_email}</TableCell>
                      <TableCell>{log.affiliate_id}</TableCell>
                      <TableCell>{getStatusBadge(log.pap_status)}</TableCell>
                      <TableCell className="max-w-xs truncate text-red-600" title={log.error || ''}>
                        {log.error}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredConversions.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No conversion logs found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}