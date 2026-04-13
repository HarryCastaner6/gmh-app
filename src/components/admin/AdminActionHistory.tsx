import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { History, Search, Filter, Download, Calendar } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AdminAction {
  id: string;
  admin_id: string;
  target_user_id: string;
  action: string;
  old_value?: any;
  new_value?: any;
  created_at: string;
  admin_profile?: {
    id: string;
    full_name?: string;
    email?: string;
  } | null;
  target_profile?: {
    id: string;
    full_name?: string;
    email?: string;
  } | null;
}

export const AdminActionHistory = () => {
  const [actions, setActions] = useState<AdminAction[]>([]);
  const [filteredActions, setFilteredActions] = useState<AdminAction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [dateRange, setDateRange] = useState('7days');
  const { toast } = useToast();

  useEffect(() => {
    fetchActions();
  }, [dateRange]);

  useEffect(() => {
    filterActions();
  }, [actions, searchTerm, filterAction]);

  const fetchActions = async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const now = new Date();
      const daysBack = dateRange === '7days' ? 7 : dateRange === '30days' ? 30 : 90;
      const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));

      // First get the audit log entries
      const { data: auditData, error: auditError } = await supabase
        .from('admin_audit_log')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })
        .limit(100);

      if (auditError) throw auditError;

      // Then get profile information for admin and target users
      const adminIds = [...new Set(auditData?.map(a => a.admin_id) || [])];
      const targetIds = [...new Set(auditData?.map(a => a.target_user_id) || [])];
      const allUserIds = [...new Set([...adminIds, ...targetIds])];

      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', allUserIds);

      if (profilesError) throw profilesError;

      // Combine the data
      const enrichedActions = auditData?.map(action => ({
        ...action,
        admin_profile: profilesData?.find(p => p.id === action.admin_id) || null,
        target_profile: profilesData?.find(p => p.id === action.target_user_id) || null,
      })) || [];

      setActions(enrichedActions);
    } catch (error) {
      console.error('Error fetching admin actions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch admin action history",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const filterActions = () => {
    let filtered = actions;

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(action =>
        action.admin_profile?.full_name?.toLowerCase().includes(term) ||
        action.admin_profile?.email?.toLowerCase().includes(term) ||
        action.target_profile?.full_name?.toLowerCase().includes(term) ||
        action.target_profile?.email?.toLowerCase().includes(term) ||
        action.action.toLowerCase().includes(term)
      );
    }

    // Filter by action type
    if (filterAction !== 'all') {
      filtered = filtered.filter(action => action.action === filterAction);
    }

    setFilteredActions(filtered);
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'admin_status_change':
        return <Badge variant="default">Admin Status</Badge>;
      case 'mentor_approval':
        return <Badge variant="secondary">Mentor Approval</Badge>;
      case 'user_suspension':
        return <Badge variant="destructive">Suspension</Badge>;
      case 'content_moderation':
        return <Badge variant="outline">Content Moderation</Badge>;
      default:
        return <Badge variant="outline">{action}</Badge>;
    }
  };

  const exportHistory = () => {
    const csv = [
      ['Date', 'Admin', 'Target User', 'Action', 'Details'].join(','),
      ...filteredActions.map(action => [
        new Date(action.created_at).toLocaleString(),
        action.admin_profile?.full_name || 'Unknown',
        action.target_profile?.full_name || 'Unknown',
        action.action,
        JSON.stringify(action.new_value || {})
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin_history_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Loading...</CardTitle>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="h-5 w-5" />
          Admin Action History ({filteredActions.length} records)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search actions, admins, users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={filterAction} onValueChange={setFilterAction}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by action" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="admin_status_change">Admin Status</SelectItem>
              <SelectItem value="mentor_approval">Mentor Approval</SelectItem>
              <SelectItem value="user_suspension">Suspension</SelectItem>
              <SelectItem value="content_moderation">Content Moderation</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" onClick={exportHistory} size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>

        {/* Actions List */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredActions.map((action) => (
            <div key={action.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {getActionBadge(action.action)}
                  <span className="text-sm text-muted-foreground">
                    {new Date(action.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="font-medium">Admin:</p>
                  <p className="text-muted-foreground">
                    {action.admin_profile?.full_name || 'Unknown'} ({action.admin_profile?.email})
                  </p>
                </div>
                <div>
                  <p className="font-medium">Target User:</p>
                  <p className="text-muted-foreground">
                    {action.target_profile?.full_name || 'Unknown'} ({action.target_profile?.email})
                  </p>
                </div>
              </div>

              {(action.old_value || action.new_value) && (
                <div className="mt-3 p-3 bg-muted rounded-lg">
                  <p className="font-medium text-sm mb-2">Changes:</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    {action.old_value && (
                      <div>
                        <p className="font-medium text-red-600">Before:</p>
                        <pre className="text-muted-foreground">
                          {JSON.stringify(action.old_value, null, 2)}
                        </pre>
                      </div>
                    )}
                    {action.new_value && (
                      <div>
                        <p className="font-medium text-green-600">After:</p>
                        <pre className="text-muted-foreground">
                          {JSON.stringify(action.new_value, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {filteredActions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No admin actions found</p>
              <p className="text-sm">Try adjusting your filters or date range</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};