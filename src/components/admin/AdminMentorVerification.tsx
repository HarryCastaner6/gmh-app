import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  ExternalLink, 
  Eye, 
  User,
  Briefcase,
  Award,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface AIReviewResult {
  decision: string;
  confidence: number;
  ethicsScore: number;
  authenticityScore: number;
  professionalismScore: number;
  redFlags: string[];
  positiveIndicators: string[];
  reasoning: string;
  adminSummary: string;
}

interface VerificationRequest {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  linkedin_url: string;
  company: string;
  job_title: string;
  years_of_experience: number;
  expertise_areas: string[];
  bio: string;
  why_mentor: string;
  availability: string;
  mentorship_approach: string;
  certifications: string;
  achievements: string;
  submitted_at: string;
  status: string;
  reviewed_at?: string;
  reviewed_by?: string;
  admin_notes?: string;
  rejection_reason?: string;
  ai_review_completed_at?: string;
  ai_review_result?: AIReviewResult;
  requires_manual_review?: boolean;
}

interface AdminMentorVerificationProps {
  highlightApplicationId?: string | null;
}

const AdminMentorVerification = ({ highlightApplicationId }: AdminMentorVerificationProps = {}) => {
  const [requests, setRequests] = useState<VerificationRequest[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<VerificationRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>(highlightApplicationId ? 'all' : 'pending');
  const { toast } = useToast();

  useEffect(() => {
    fetchVerificationRequests();
  }, [filter]);

  // Auto-select highlighted application when data loads
  useEffect(() => {
    if (highlightApplicationId && requests.length > 0) {
      const target = requests.find(r => r.id === highlightApplicationId);
      if (target) {
        setSelectedRequest(target);
      }
    }
  }, [highlightApplicationId, requests]);

  const fetchVerificationRequests = async () => {
    try {
      let query = supabase
        .from('mentor_verification_requests')
        .select('*')
        .order('submitted_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setRequests((data || []) as unknown as VerificationRequest[]);
    } catch (error) {
      console.error('Error fetching verification requests:', error);
      toast({
        title: "Error",
        description: "Failed to fetch verification requests",
        variant: "destructive"
      });
    }
  };

  const handleApprove = async (requestId: string) => {
    setIsLoading(true);
    try {
      const { error: updateError } = await supabase
        .from('mentor_verification_requests')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes
        })
        .eq('id', requestId);

      if (updateError) throw updateError;

      // Update user profile to mark as verified mentor
      const request = requests.find(r => r.id === requestId);
      if (request) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            is_mentor: true,
            mentor_verification_status: 'verified',
            verified_at: new Date().toISOString()
          })
          .eq('id', request.user_id);

        if (profileError) throw profileError;

        // Send approval email to applicant
        await supabase.functions.invoke('send-mentor-status-email', {
          body: {
            type: 'applicant_approved',
            applicationId: request.id,
            applicantName: request.full_name,
            applicantEmail: request.email
          }
        });
      }

      toast({
        title: "Success",
        description: "Mentor verification approved successfully"
      });

      setSelectedRequest(null);
      setAdminNotes('');
      fetchVerificationRequests();
    } catch (error) {
      console.error('Error approving verification:', error);
      toast({
        title: "Error",
        description: "Failed to approve verification",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for rejection",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const request = requests.find(r => r.id === requestId);
      
      const { error } = await supabase
        .from('mentor_verification_requests')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          admin_notes: adminNotes,
          rejection_reason: rejectionReason
        })
        .eq('id', requestId);

      if (error) throw error;

      // Send rejection email to applicant
      if (request) {
        await supabase.functions.invoke('send-mentor-status-email', {
          body: {
            type: 'applicant_rejected',
            applicationId: request.id,
            applicantName: request.full_name,
            applicantEmail: request.email,
            rejectionReason: rejectionReason
          }
        });
      }

      toast({
        title: "Success",
        description: "Mentor verification rejected"
      });

      setSelectedRequest(null);
      setAdminNotes('');
      setRejectionReason('');
      fetchVerificationRequests();
    } catch (error) {
      console.error('Error rejecting verification:', error);
      toast({
        title: "Error",
        description: "Failed to reject verification",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-500 text-white">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-500 text-white">Rejected</Badge>;
      default:
        return <Badge className="bg-yellow-500 text-white">Pending</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gmh-slate">Mentor Verification Requests</h2>
        <div className="flex space-x-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <Button
              key={status}
              variant={filter === status ? "hero" : "outline"}
              size="sm"
              onClick={() => setFilter(status)}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4">
        {requests.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-muted-foreground">
              No verification requests found for "{filter}" status.
            </CardContent>
          </Card>
        ) : (
          requests.map((request) => (
            <Card key={request.id} className="border-border">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-gmh-amber" />
                    <div>
                      <CardTitle className="text-lg">{request.full_name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{request.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusBadge(request.status)}
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            setSelectedRequest(request);
                            setAdminNotes(request.admin_notes || '');
                            setRejectionReason(request.rejection_reason || '');
                          }}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Review
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Mentor Verification Review</DialogTitle>
                        </DialogHeader>
                        {selectedRequest && (
                          <div className="space-y-6">
                            {/* Basic Info */}
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-3">
                                <div>
                                  <Label className="font-medium">Full Name</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.full_name}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Email</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.email}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Company</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.company}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Job Title</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.job_title}</p>
                                </div>
                              </div>
                              <div className="space-y-3">
                                <div>
                                  <Label className="font-medium">Years of Experience</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.years_of_experience} years</p>
                                </div>
                                <div>
                                  <Label className="font-medium">Availability</Label>
                                  <p className="text-sm text-muted-foreground">{selectedRequest.availability}</p>
                                </div>
                                <div>
                                  <Label className="font-medium">LinkedIn</Label>
                                  {selectedRequest.linkedin_url ? (
                                    <a 
                                      href={selectedRequest.linkedin_url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="text-sm text-gmh-amber hover:underline flex items-center"
                                    >
                                      View Profile <ExternalLink className="w-3 h-3 ml-1" />
                                    </a>
                                  ) : (
                                    <p className="text-sm text-muted-foreground">Not provided</p>
                                  )}
                                </div>
                                <div>
                                  <Label className="font-medium">Submitted</Label>
                                  <p className="text-sm text-muted-foreground">{formatDate(selectedRequest.submitted_at)}</p>
                                </div>
                              </div>
                            </div>

                            {/* Expertise */}
                            <div>
                              <Label className="font-medium">Areas of Expertise</Label>
                              <div className="flex flex-wrap gap-2 mt-2">
                                {selectedRequest.expertise_areas.map((area) => (
                                  <Badge key={area} variant="secondary" className="text-xs">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>

                            {/* Bio */}
                            <div>
                              <Label className="font-medium">Professional Bio</Label>
                              <div className="bg-muted/50 p-3 rounded-lg mt-2">
                                <p className="text-sm">{selectedRequest.bio}</p>
                              </div>
                            </div>

                            {/* Why Mentor */}
                            <div>
                              <Label className="font-medium">Why They Want to Mentor</Label>
                              <div className="bg-muted/50 p-3 rounded-lg mt-2">
                                <p className="text-sm">{selectedRequest.why_mentor}</p>
                              </div>
                            </div>

                            {/* Mentorship Approach */}
                            <div>
                              <Label className="font-medium">Mentorship Approach</Label>
                              <div className="bg-muted/50 p-3 rounded-lg mt-2">
                                <p className="text-sm">{selectedRequest.mentorship_approach}</p>
                              </div>
                            </div>

                            {/* Optional Fields */}
                            {selectedRequest.achievements && (
                              <div>
                                <Label className="font-medium">Key Achievements</Label>
                                <div className="bg-muted/50 p-3 rounded-lg mt-2">
                                  <p className="text-sm">{selectedRequest.achievements}</p>
                                </div>
                              </div>
                            )}

                            {selectedRequest.certifications && (
                              <div>
                                <Label className="font-medium">Certifications</Label>
                                <div className="bg-muted/50 p-3 rounded-lg mt-2">
                                  <p className="text-sm">{selectedRequest.certifications}</p>
                                </div>
                              </div>
                            )}

                            {/* Admin Review Section */}
                            {selectedRequest.status === 'pending' && (
                              <div className="space-y-4 border-t pt-6">
                                <h4 className="font-medium text-gmh-slate">Admin Review</h4>
                                
                                <div>
                                  <Label htmlFor="admin_notes">Admin Notes (Optional)</Label>
                                  <Textarea
                                    id="admin_notes"
                                    value={adminNotes}
                                    onChange={(e) => setAdminNotes(e.target.value)}
                                    placeholder="Add any notes about this verification..."
                                    rows={3}
                                    className="bg-muted border-border"
                                  />
                                </div>

                                <div>
                                  <Label htmlFor="rejection_reason">Rejection Reason (Required if rejecting)</Label>
                                  <Textarea
                                    id="rejection_reason"
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                    placeholder="Provide detailed feedback if rejecting this application..."
                                    rows={3}
                                    className="bg-muted border-border"
                                  />
                                </div>

                                <div className="flex space-x-3">
                                  <Button
                                    variant="default"
                                    onClick={() => handleApprove(selectedRequest.id)}
                                    disabled={isLoading}
                                    className="bg-green-600 hover:bg-green-700 text-white"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Approve Mentor
                                  </Button>
                                  <Button
                                    variant="destructive"
                                    onClick={() => handleReject(selectedRequest.id)}
                                    disabled={isLoading || !rejectionReason.trim()}
                                  >
                                    <XCircle className="w-4 h-4 mr-2" />
                                    Reject Application
                                  </Button>
                                </div>
                              </div>
                            )}

                            {/* Show review info for reviewed requests */}
                            {selectedRequest.status !== 'pending' && (
                              <div className="border-t pt-6">
                                <h4 className="font-medium text-gmh-slate mb-3">Review Information</h4>
                                <div className="space-y-2">
                                  <p className="text-sm">
                                    <strong>Status:</strong> {getStatusBadge(selectedRequest.status)}
                                  </p>
                                  {selectedRequest.reviewed_at && (
                                    <p className="text-sm">
                                      <strong>Reviewed:</strong> {formatDate(selectedRequest.reviewed_at)}
                                    </p>
                                  )}
                                  {selectedRequest.admin_notes && (
                                    <div>
                                      <strong className="text-sm">Admin Notes:</strong>
                                      <div className="bg-muted/50 p-3 rounded-lg mt-1">
                                        <p className="text-sm">{selectedRequest.admin_notes}</p>
                                      </div>
                                    </div>
                                  )}
                                  {selectedRequest.rejection_reason && (
                                    <div>
                                      <strong className="text-sm">Rejection Reason:</strong>
                                      <div className="bg-red-50 border border-red-200 p-3 rounded-lg mt-1">
                                        <p className="text-sm text-red-700">{selectedRequest.rejection_reason}</p>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Briefcase className="w-4 h-4 text-muted-foreground" />
                    <span>{request.company}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Award className="w-4 h-4 text-muted-foreground" />
                    <span>{request.years_of_experience} years experience</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-muted-foreground" />
                    <span>{formatDate(request.submitted_at)}</span>
                  </div>
                </div>
                
                <div className="mt-3">
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {request.bio}
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-1 mt-2">
                  {request.expertise_areas.slice(0, 3).map((area) => (
                    <Badge key={area} variant="secondary" className="text-xs">
                      {area}
                    </Badge>
                  ))}
                  {request.expertise_areas.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{request.expertise_areas.length - 3} more
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default AdminMentorVerification;