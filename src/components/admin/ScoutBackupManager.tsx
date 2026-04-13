import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Database,
  Download,
  RefreshCw,
  History,
  Archive,
  CheckCircle,
  AlertCircle,
  Clock,
  RotateCcw,
  Shield,
  FileText,
  Calendar,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface BackupItem {
  id: string;
  original_id: string;
  title: string;
  content: string;
  content_type: string;
  file_path: string | null;
  tags: string[];
  status: string;
  backup_type: string;
  backup_reason: string | null;
  backed_up_at: string;
  is_restored: boolean;
  restored_at: string | null;
}

interface BackupLog {
  id: string;
  operation: string;
  items_processed: number;
  items_succeeded: number;
  items_failed: number;
  started_at: string;
  completed_at: string | null;
  notes: string | null;
}

interface BackupStats {
  totalBackups: number;
  todayBackups: number;
  lastBackupTime: string | null;
  restoredCount: number;
}

export const ScoutBackupManager = () => {
  const [backups, setBackups] = useState<BackupItem[]>([]);
  const [logs, setLogs] = useState<BackupLog[]>([]);
  const [stats, setStats] = useState<BackupStats>({
    totalBackups: 0,
    todayBackups: 0,
    lastBackupTime: null,
    restoredCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [backing, setBacking] = useState(false);
  const [restoring, setRestoring] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchBackups(), fetchLogs(), fetchStats()]);
    } catch (error) {
      console.error('Error fetching backup data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBackups = async () => {
    const { data, error } = await supabase
      .from('lumina_knowledge_base_backups' as any)
      .select('*')
      .order('backed_up_at', { ascending: false })
      .limit(100);

    if (error) {
      console.error('Error fetching backups:', error);
      return;
    }
    setBackups((data as any) || []);
  };

  const fetchLogs = async () => {
    const { data, error } = await supabase
      .from('lumina_backup_log' as any)
      .select('*')
      .order('started_at', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Error fetching logs:', error);
      return;
    }
    setLogs((data as any) || []);
  };

  const fetchStats = async () => {
    // Total backups
    const { count: totalCount } = await supabase
      .from('lumina_knowledge_base_backups' as any)
      .select('*', { count: 'exact', head: true });

    // Today's backups
    const today = new Date().toISOString().split('T')[0];
    const { count: todayCount } = await supabase
      .from('lumina_knowledge_base_backups' as any)
      .select('*', { count: 'exact', head: true })
      .gte('backed_up_at', today);

    // Last backup time
    const { data: lastBackupData } = await supabase
      .from('lumina_knowledge_base_backups' as any)
      .select('backed_up_at')
      .order('backed_up_at', { ascending: false })
      .limit(1);

    const lastBackup = (lastBackupData as unknown as { backed_up_at: string }[])?.[0];

    // Restored count
    const { count: restoredCount } = await supabase
      .from('lumina_knowledge_base_backups' as any)
      .select('*', { count: 'exact', head: true })
      .eq('is_restored', true);

    setStats({
      totalBackups: totalCount || 0,
      todayBackups: todayCount || 0,
      lastBackupTime: lastBackup?.backed_up_at || null,
      restoredCount: restoredCount || 0,
    });
  };

  const runManualBackup = async () => {
    setBacking(true);
    try {
      const { data, error } = await supabase.functions.invoke('scheduled-backup', {
        body: { reason: 'Manual backup triggered by admin' },
      });

      if (error) throw error;

      toast({
        title: 'Backup Complete',
        description: `Successfully backed up ${data.items_backed_up} items`,
      });

      await fetchData();
    } catch (error: any) {
      console.error('Backup error:', error);
      toast({
        title: 'Backup Failed',
        description: error.message || 'Failed to run backup',
        variant: 'destructive',
      });
    } finally {
      setBacking(false);
    }
  };

  const restoreBackup = async (backupId: string) => {
    setRestoring(backupId);
    try {
      // Get the backup item
      const { data: backupData, error: fetchError } = await supabase
        .from('lumina_knowledge_base_backups' as any)
        .select('*')
        .eq('id', backupId)
        .single();

      if (fetchError || !backupData) {
        throw new Error('Backup not found');
      }

      const backup = backupData as unknown as BackupItem;

      // Get current user
      const { data: { user } } = await supabase.auth.getUser();

      // Insert restored item
      const { error: insertError } = await supabase
        .from('lumina_knowledge_base' as any)
        .insert({
          title: backup.title,
          content: backup.content,
          content_type: backup.content_type,
          file_path: backup.file_path,
          url: (backup as any).url,
          tags: backup.tags || [],
          status: 'active',
          created_by: user?.id,
          user_id: user?.id,
        });

      if (insertError) throw insertError;

      // Mark backup as restored
      await supabase
        .from('lumina_knowledge_base_backups' as any)
        .update({
          is_restored: true,
          restored_at: new Date().toISOString(),
          restored_by: user?.id,
        })
        .eq('id', backupId);

      // Create log entry
      await supabase.from('lumina_backup_log' as any).insert({
        operation: 'restore',
        items_processed: 1,
        items_succeeded: 1,
        items_failed: 0,
        initiated_by: user?.id,
        notes: `Restored: ${backup.title}`,
        completed_at: new Date().toISOString(),
      });

      toast({
        title: 'Restore Complete',
        description: `"${backup.title}" has been restored to the knowledge base`,
      });

      await fetchData();
    } catch (error: any) {
      console.error('Restore error:', error);
      toast({
        title: 'Restore Failed',
        description: error.message || 'Failed to restore backup',
        variant: 'destructive',
      });
    } finally {
      setRestoring(null);
    }
  };

  const getBackupTypeBadge = (type: string) => {
    switch (type) {
      case 'scheduled':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-700"><Clock className="h-3 w-3 mr-1" /> Scheduled</Badge>;
      case 'manual':
        return <Badge variant="secondary" className="bg-green-100 text-green-700"><CheckCircle className="h-3 w-3 mr-1" /> Manual</Badge>;
      case 'pre_delete':
        return <Badge variant="secondary" className="bg-orange-100 text-orange-700"><AlertCircle className="h-3 w-3 mr-1" /> Pre-Delete</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const filteredBackups = backups.filter(
    (backup) =>
      backup.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      backup.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const exportBackups = () => {
    const data = {
      backups: backups,
      exported_at: new Date().toISOString(),
      total_items: backups.length,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scout-backups-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Export Complete',
      description: 'Backups exported to JSON file',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Scout AI Backup Manager
          </CardTitle>
          <CardDescription>
            Protect your knowledge base with automatic and manual backups. Documents are automatically backed up before deletion.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <Archive className="h-8 w-8 text-primary mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.totalBackups}</div>
              <div className="text-sm text-muted-foreground">Total Backups</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <Calendar className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.todayBackups}</div>
              <div className="text-sm text-muted-foreground">Today's Backups</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <RotateCcw className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold">{stats.restoredCount}</div>
              <div className="text-sm text-muted-foreground">Restored Items</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <Clock className="h-8 w-8 text-orange-600 mx-auto mb-2" />
              <div className="text-sm font-medium">
                {stats.lastBackupTime
                  ? format(new Date(stats.lastBackupTime), 'MMM d, h:mm a')
                  : 'No backups yet'}
              </div>
              <div className="text-sm text-muted-foreground">Last Backup</div>
            </div>
          </div>

          <Separator className="my-4" />

          <div className="flex gap-2">
            <Button onClick={runManualBackup} disabled={backing}>
              {backing ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Database className="h-4 w-4 mr-2" />
              )}
              {backing ? 'Backing Up...' : 'Run Manual Backup'}
            </Button>
            <Button variant="outline" onClick={exportBackups}>
              <Download className="h-4 w-4 mr-2" />
              Export All Backups
            </Button>
            <Button variant="outline" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Backup History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Backup History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <Label htmlFor="search">Search Backups</Label>
            <Input
              id="search"
              placeholder="Search by title or content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <ScrollArea className="h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Backup Type</TableHead>
                  <TableHead>Backed Up</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBackups.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                      No backups found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBackups.map((backup) => (
                    <TableRow key={backup.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{backup.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{backup.content_type}</Badge>
                      </TableCell>
                      <TableCell>{getBackupTypeBadge(backup.backup_type)}</TableCell>
                      <TableCell>
                        {format(new Date(backup.backed_up_at), 'MMM d, yyyy h:mm a')}
                      </TableCell>
                      <TableCell>
                        {backup.is_restored ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            <CheckCircle className="h-3 w-3 mr-1" /> Restored
                          </Badge>
                        ) : (
                          <Badge variant="outline">Available</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={restoring === backup.id}
                            >
                              {restoring === backup.id ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <RotateCcw className="h-3 w-3 mr-1" />
                              )}
                              Restore
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Restore Backup</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will restore "{backup.title}" to the active knowledge base.
                                The backup will be marked as restored but will remain available
                                for future restorations if needed.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => restoreBackup(backup.id)}>
                                Restore
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Backup Logs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Recent Backup Operations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[200px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Operation</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                      No backup operations recorded
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="capitalize">{log.operation.replace('_', ' ')}</TableCell>
                      <TableCell>
                        {log.items_succeeded}/{log.items_processed}
                      </TableCell>
                      <TableCell>
                        {log.items_failed > 0 ? (
                          <Badge variant="destructive">
                            {log.items_failed} failed
                          </Badge>
                        ) : log.completed_at ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            Success
                          </Badge>
                        ) : (
                          <Badge variant="secondary">In Progress</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {format(new Date(log.started_at), 'MMM d, h:mm a')}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {log.notes || '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
