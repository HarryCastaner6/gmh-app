import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ExternalLink, Check, X, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PendingLink {
  id: string;
  user_id: string;
  website_url: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string;
  submitted_at: string;
  profiles?: { full_name?: string; email?: string };
}

export const AdminLinkApprovals = () => {
  const [pendingLinks, setPendingLinks] = useState<PendingLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const { toast } = useToast();

  useEffect(() => {
    fetchPendingLinks();
  }, []);

  const fetchPendingLinks = async () => {
    try {
      const { data, error } = await supabase
        .from('pending_links' as any)
        .select(`
          *,
          profiles!user_id (full_name, email)
        `)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setPendingLinks((data as any) || []);
    } catch (error) {
      console.error('Error fetching pending links:', error);
      toast({
        title: "Error",
        description: "Failed to fetch pending links",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLinkAction = async (linkId: string, action: 'approved' | 'rejected') => {
    setProcessingId(linkId);
    
    try {
      const link = pendingLinks.find(l => l.id === linkId);
      if (!link) throw new Error('Link not found');

      // Update the pending link status
      const { error: updateError } = await supabase
        .from('pending_links' as any)
        .update({
          status: action,
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id,
          admin_notes: adminNotes[linkId] || null
        } as any)
        .eq('id', linkId);

      if (updateError) throw updateError;

      // If approved, update the user's profile with the approved website
      if (action === 'approved') {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            approved_website_url: link.website_url,
            website_status: 'approved'
          })
          .eq('id', link.user_id);

        if (profileError) throw profileError;
      } else {
        // If rejected, update website status
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            website_status: 'rejected'
          })
          .eq('id', link.user_id);

        if (profileError) throw profileError;
      }

      toast({
        title: "Success",
        description: `Link ${action} successfully`
      });

      fetchPendingLinks();
    } catch (error) {
      console.error('Error processing link:', error);
      toast({
        title: "Error",
        description: `Failed to ${action} link`,
        variant: "destructive"
      });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="default"><Check className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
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
          <ExternalLink className="h-5 w-5" />
          Link Approvals ({pendingLinks.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {pendingLinks.map((link) => (
            <div key={link.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-medium">
                      {(link.profiles as any)?.full_name || 'Unknown User'}
                    </h3>
                    {getStatusBadge(link.status)}
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    {(link.profiles as any)?.email}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Website:</span>
                    <a 
                      href={link.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      {link.website_url}
                    </a>
                    <ExternalLink className="h-3 w-3 text-muted-foreground" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Submitted: {new Date(link.submitted_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {link.status === 'pending' && (
                <div className="space-y-3">
                  <Textarea
                    placeholder="Admin notes (optional)"
                    value={adminNotes[link.id] || ''}
                    onChange={(e) => setAdminNotes({
                      ...adminNotes,
                      [link.id]: e.target.value
                    })}
                    className="min-h-[80px]"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleLinkAction(link.id, 'approved')}
                      disabled={processingId === link.id}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleLinkAction(link.id, 'rejected')}
                      disabled={processingId === link.id}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              )}

              {link.admin_notes && (
                <div className="bg-muted p-3 rounded">
                  <p className="text-sm">
                    <strong>Admin Notes:</strong> {link.admin_notes}
                  </p>
                </div>
              )}
            </div>
          ))}

          {pendingLinks.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No pending link approvals
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};