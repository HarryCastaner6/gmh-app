import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Mail, Clock, CheckCircle, Eye, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';

interface ContactSubmission {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export const AdminContactSubmissions = () => {
  const { toast } = useToast();
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('contact_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error('Error fetching contact submissions:', error);
      toast({
        title: "Error",
        description: "Failed to load contact submissions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSubmissionStatus = async (id: string, status: string, notes?: string) => {
    setUpdatingStatus(true);
    try {
      const updateData: any = { status };
      if (notes !== undefined) {
        updateData.admin_notes = notes;
      }

      const { error } = await supabase
        .from('contact_submissions')
        .update(updateData)
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Submission updated successfully"
      });

      fetchSubmissions();
      if (selectedSubmission?.id === id) {
        setSelectedSubmission(null);
      }
    } catch (error) {
      console.error('Error updating submission:', error);
      toast({
        title: "Error",
        description: "Failed to update submission",
        variant: "destructive"
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'unread':
        return <Badge variant="destructive">Unread</Badge>;
      case 'read':
        return <Badge variant="secondary">Read</Badge>;
      case 'replied':
        return <Badge variant="default">Replied</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'unread':
        return <Mail className="w-4 h-4" />;
      case 'read':
        return <Eye className="w-4 h-4" />;
      case 'replied':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading contact submissions...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Contact Form Submissions</h2>
        <div className="text-sm text-muted-foreground">
          Total: {submissions.length} | Unread: {submissions.filter(s => s.status === 'unread').length}
        </div>
      </div>

      <div className="grid gap-6">
        {submissions.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No contact submissions yet</p>
            </CardContent>
          </Card>
        ) : (
          submissions.map((submission) => (
            <Card key={submission.id} className={submission.status === 'unread' ? 'border-primary' : ''}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(submission.status)}
                    <CardTitle className="text-lg">
                      {submission.first_name} {submission.last_name}
                    </CardTitle>
                    {getStatusBadge(submission.status)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {format(new Date(submission.created_at), 'PPp')}
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {submission.email} • {submission.subject}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Message:</h4>
                    <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                      {submission.message}
                    </p>
                  </div>

                  {submission.admin_notes && (
                    <div>
                      <h4 className="font-medium mb-2">Admin Notes:</h4>
                      <p className="text-sm text-muted-foreground bg-yellow-50 p-3 rounded-md border border-yellow-200">
                        {submission.admin_notes}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 flex-wrap">
                    {submission.status === 'unread' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateSubmissionStatus(submission.id, 'read')}
                        disabled={updatingStatus}
                      >
                        Mark as Read
                      </Button>
                    )}
                    {submission.status !== 'replied' && (
                      <Button
                        size="sm"
                        onClick={() => updateSubmissionStatus(submission.id, 'replied')}
                        disabled={updatingStatus}
                      >
                        Mark as Replied
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedSubmission(submission);
                        setAdminNotes(submission.admin_notes || '');
                      }}
                    >
                      Add Notes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Admin Notes Modal/Dialog could be added here */}
      {selectedSubmission && (
        <Card className="fixed inset-4 z-50 bg-background border shadow-lg overflow-auto">
          <CardHeader>
            <CardTitle>Admin Notes - {selectedSubmission.first_name} {selectedSubmission.last_name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Original Message:</h4>
              <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                {selectedSubmission.message}
              </p>
            </div>
            
            <div>
              <label className="text-sm font-medium">Admin Notes:</label>
              <Textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add your notes here..."
                className="mt-2"
                rows={4}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setSelectedSubmission(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateSubmissionStatus(selectedSubmission.id, selectedSubmission.status, adminNotes)}
                disabled={updatingStatus}
              >
                Save Notes
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};