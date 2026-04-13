import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, User, Circle, CheckCircle, XCircle, Clock, Eye, RefreshCw } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { formatDistanceToNow } from 'date-fns';

interface GuideApplication {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  linkedin_url: string | null;
  bio: string;
  expertise_areas: string[];
  years_of_experience: string;
  why_become_guide: string;
  proposed_circle_name: string;
  proposed_topic: string;
  proposed_description: string;
  proposed_price_cents: number;
  proposed_max_members: number;
  target_audience: string | null;
  unique_value_proposition: string | null;
  proposed_tags: string[];
  status: string;
  admin_notes: string | null;
  created_at: string;
  reviewed_at: string | null;
}

export function AdminGuideApplications() {
  const [applications, setApplications] = useState<GuideApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<GuideApplication | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('pending');
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('guide_applications')
        .select('*')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      setApplications(data || []);
    } catch (error: any) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    setProcessing(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Update application status
      const { error } = await supabase
        .from('guide_applications')
        .update({
          status: newStatus,
          admin_notes: adminNotes || null,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', applicationId);

      if (error) throw error;

      // If approved, add the guide role to the user
      if (newStatus === 'approved' && selectedApplication) {
        // Add guide role
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: selectedApplication.user_id,
            role: 'guide',
          });

        if (roleError && !roleError.message.includes('duplicate')) {
          console.error('Error adding role:', roleError);
        }

        // Create the circle
        const { data: circle, error: circleError } = await supabase
          .from('circles')
          .insert({
            name: selectedApplication.proposed_circle_name,
            topic: selectedApplication.proposed_topic,
            description: selectedApplication.proposed_description,
            price_cents: selectedApplication.proposed_price_cents,
            max_members: selectedApplication.proposed_max_members,
            guide_id: selectedApplication.user_id,
            status: 'coming_soon',
            visibility: 'public',
            requires_approval: true,
            is_active: true,
            tags: selectedApplication.proposed_tags,
          })
          .select()
          .single();

        if (circleError) {
          console.error('Error creating circle:', circleError);
        } else if (circle) {
          // Update application with created circle ID
          await supabase
            .from('guide_applications')
            .update({ created_circle_id: circle.id })
            .eq('id', applicationId);

          // Add guide as circle member
          await supabase
            .from('circle_members')
            .insert({
              circle_id: circle.id,
              user_id: selectedApplication.user_id,
              role: 'guide',
              payment_status: 'active',
            });
        }
      }

      toast.success(`Application ${newStatus}`);
      setSelectedApplication(null);
      setAdminNotes('');
      fetchApplications();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update application');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
      case 'under_review':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200"><Eye className="w-3 h-3 mr-1" /> Under Review</Badge>;
      case 'approved':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" /> Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Guide Applications</CardTitle>
            <CardDescription>Review and manage Circle Guide applications</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={fetchApplications}>
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
        ) : applications.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No applications found
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div 
                key={app.id}
                className="p-4 rounded-lg border bg-card hover:bg-accent/5 transition-colors cursor-pointer"
                onClick={() => {
                  setSelectedApplication(app);
                  setAdminNotes(app.admin_notes || '');
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium">{app.full_name}</h4>
                      <p className="text-sm text-muted-foreground">{app.email}</p>
                    </div>
                  </div>
                  {getStatusBadge(app.status)}
                </div>
                <div className="mt-3 flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Circle className="w-4 h-4" />
                    <span>{app.proposed_circle_name}</span>
                  </div>
                  <div className="text-muted-foreground">
                    ${app.proposed_price_cents / 100}/mo
                  </div>
                  <div className="text-muted-foreground">
                    {formatDistanceToNow(new Date(app.created_at), { addSuffix: true })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Application Detail Dialog */}
        <Dialog open={!!selectedApplication} onOpenChange={(open) => !open && setSelectedApplication(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Application Review</DialogTitle>
              <DialogDescription>
                Review the guide application and Circle proposal
              </DialogDescription>
            </DialogHeader>

            {selectedApplication && (
              <div className="space-y-6">
                {/* Applicant Info */}
                <div className="p-4 rounded-lg bg-muted/50">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <User className="w-4 h-4" /> Applicant Profile
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-muted-foreground">Name</p>
                      <p className="font-medium">{selectedApplication.full_name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-medium">{selectedApplication.email}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Experience</p>
                      <p className="font-medium">{selectedApplication.years_of_experience} years</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">LinkedIn</p>
                      <p className="font-medium">
                        {selectedApplication.linkedin_url ? (
                          <a href={selectedApplication.linkedin_url} target="_blank" className="text-primary underline">View Profile</a>
                        ) : 'Not provided'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-muted-foreground text-sm">Expertise</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedApplication.expertise_areas.map((area) => (
                        <Badge key={area} variant="secondary" className="text-xs">{area}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-muted-foreground text-sm">Bio</p>
                    <p className="text-sm mt-1">{selectedApplication.bio}</p>
                  </div>
                  <div className="mt-3">
                    <p className="text-muted-foreground text-sm">Why they want to be a guide</p>
                    <p className="text-sm mt-1">{selectedApplication.why_become_guide}</p>
                  </div>
                </div>

                {/* Circle Proposal */}
                <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                  <h4 className="font-semibold mb-3 flex items-center gap-2 text-amber-900">
                    <Circle className="w-4 h-4" /> Circle Proposal
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-amber-700">Circle Name</p>
                      <p className="font-medium text-amber-900">{selectedApplication.proposed_circle_name}</p>
                    </div>
                    <div>
                      <p className="text-amber-700">Topic</p>
                      <p className="font-medium text-amber-900">{selectedApplication.proposed_topic}</p>
                    </div>
                    <div>
                      <p className="text-amber-700">Price</p>
                      <p className="font-medium text-amber-900">${selectedApplication.proposed_price_cents / 100}/month</p>
                    </div>
                    <div>
                      <p className="text-amber-700">Max Members</p>
                      <p className="font-medium text-amber-900">{selectedApplication.proposed_max_members}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-amber-700 text-sm">Description</p>
                    <p className="text-sm mt-1 text-amber-900">{selectedApplication.proposed_description}</p>
                  </div>
                  {selectedApplication.proposed_tags.length > 0 && (
                    <div className="mt-3">
                      <p className="text-amber-700 text-sm">SmartTags</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedApplication.proposed_tags.map((tag) => (
                          <Badge key={tag} className="bg-amber-200 text-amber-800 text-xs">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Admin Notes */}
                <div>
                  <label className="text-sm font-medium">Admin Notes</label>
                  <Textarea
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add notes about this application..."
                    rows={3}
                    className="mt-1"
                  />
                </div>

                {/* Actions */}
                {selectedApplication.status === 'pending' || selectedApplication.status === 'under_review' ? (
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={() => handleStatusChange(selectedApplication.id, 'under_review')}
                      disabled={processing || selectedApplication.status === 'under_review'}
                      className="flex-1"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Mark Under Review
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleStatusChange(selectedApplication.id, 'rejected')}
                      disabled={processing}
                      className="flex-1"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      onClick={() => handleStatusChange(selectedApplication.id, 'approved')}
                      disabled={processing}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Approve & Create Circle
                    </Button>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    {getStatusBadge(selectedApplication.status)}
                    {selectedApplication.reviewed_at && (
                      <p className="text-sm text-muted-foreground mt-2">
                        Reviewed {formatDistanceToNow(new Date(selectedApplication.reviewed_at), { addSuffix: true })}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
