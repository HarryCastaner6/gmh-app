import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquare, Bug, Lightbulb, Star, Clock, Mail } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedbackSubmission {
  id: string;
  user_id: string | null;
  feedback_type: string;
  subject: string | null;
  message: string;
  email: string | null;
  rating: number | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export const AdminFeedbackSubmissions = () => {
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const feedbackTypes = [
    { value: "bug", label: "Bug Report", icon: Bug, color: "text-red-500" },
    { value: "feature", label: "Feature Request", icon: Lightbulb, color: "text-blue-500" },
    { value: "improvement", label: "UI/UX Improvement", icon: Star, color: "text-purple-500" },
    { value: "general", label: "General Feedback", icon: MessageSquare, color: "text-gray-500" },
  ];

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('alpha_feedback_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast({
        title: "Error",
        description: "Failed to fetch feedback submissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSubmissionStatus = async (id: string, status: string, notes?: string) => {
    setUpdating(true);
    try {
      const { error } = await supabase
        .from('alpha_feedback_submissions')
        .update({ 
          status, 
          admin_notes: notes || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Feedback submission updated successfully",
      });

      fetchSubmissions();
      setSelectedSubmission(null);
      setAdminNotes("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update submission",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">New</Badge>;
      case 'reviewed':
        return <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">Reviewed</Badge>;
      case 'resolved':
        return <Badge className="bg-green-100 text-green-800 border-green-200">Resolved</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getTypeIcon = (type: string) => {
    const feedbackType = feedbackTypes.find(t => t.value === type);
    if (feedbackType) {
      const IconComponent = feedbackType.icon;
      return <IconComponent className={cn("h-4 w-4", feedbackType.color)} />;
    }
    return <MessageSquare className="h-4 w-4 text-gray-500" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
          <p className="text-muted-foreground">Loading feedback submissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Alpha Feedback Submissions</h2>
        <p className="text-muted-foreground">
          Manage and respond to user feedback from the alpha testing phase.
        </p>
      </div>

      <div className="grid gap-4">
        {submissions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No feedback submissions yet.</p>
            </CardContent>
          </Card>
        ) : (
          submissions.map((submission) => (
            <Card key={submission.id} className="bg-card border-border">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getTypeIcon(submission.feedback_type)}
                    <CardTitle className="text-lg text-card-foreground">
                      {submission.subject || 'No Subject'}
                    </CardTitle>
                    {getStatusBadge(submission.status)}
                  </div>
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(submission.created_at).toLocaleDateString()}
                  </div>
                </div>
                
                {submission.email && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Mail className="h-3 w-3" />
                    {submission.email}
                  </div>
                )}

                {submission.feedback_type === 'general' && submission.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-muted-foreground">Rating:</span>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          submission.rating >= star
                            ? "text-yellow-500 fill-current"
                            : "text-gray-300"
                        )}
                      />
                    ))}
                  </div>
                )}
              </CardHeader>

              <CardContent>
                <p className="text-card-foreground mb-4 whitespace-pre-wrap">
                  {submission.message}
                </p>

                {submission.admin_notes && (
                  <div className="bg-muted p-3 rounded-md mb-4">
                    <h4 className="text-sm font-medium text-foreground mb-1">Admin Notes:</h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {submission.admin_notes}
                    </p>
                  </div>
                )}

                {selectedSubmission === submission.id ? (
                  <div className="space-y-3">
                    <Textarea
                      placeholder="Add admin notes..."
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      className="bg-background border-border"
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setSelectedSubmission(null);
                          setAdminNotes("");
                        }}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={() => updateSubmissionStatus(submission.id, 'reviewed', adminNotes)}
                        disabled={updating}
                        className="bg-yellow-600 hover:bg-yellow-700"
                      >
                        Mark Reviewed
                      </Button>
                      <Button
                        onClick={() => updateSubmissionStatus(submission.id, 'resolved', adminNotes)}
                        disabled={updating}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark Resolved
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    {submission.status === 'new' && (
                      <Button
                        variant="outline"
                        onClick={() => updateSubmissionStatus(submission.id, 'reviewed')}
                        disabled={updating}
                      >
                        Mark as Reviewed
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedSubmission(submission.id);
                        setAdminNotes(submission.admin_notes || "");
                      }}
                    >
                      Add Notes
                    </Button>
                    {submission.status !== 'resolved' && (
                      <Button
                        onClick={() => updateSubmissionStatus(submission.id, 'resolved')}
                        disabled={updating}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        Mark Resolved
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};