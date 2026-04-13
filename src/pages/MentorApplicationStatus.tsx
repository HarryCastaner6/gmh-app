import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, XCircle, ArrowRight, ArrowLeft, Mail, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface VerificationRequest {
  status: string;
  created_at: string;
  updated_at: string;
  admin_notes?: string;
}

export default function MentorApplicationStatus() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useUserProfile();
  const [verificationRequest, setVerificationRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
      return;
    }

    if (user) {
      fetchVerificationStatus();
    }
  }, [user, authLoading]);

  const fetchVerificationStatus = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('mentor_verification_requests')
        .select('status, created_at, updated_at, admin_notes')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching verification status:', error);
      } else {
        setVerificationRequest(data);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || profileLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // No verification request found - redirect to application
  if (!verificationRequest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <AlertCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <CardTitle>No Application Found</CardTitle>
            <CardDescription>
              You haven't submitted a mentor application yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => navigate('/become-mentor-application')}
              className="w-full"
            >
              Apply to Become a Mentor
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button 
              variant="outline"
              onClick={() => navigate('/dashboard')}
              className="w-full"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = verificationRequest.status;
  const submittedDate = new Date(verificationRequest.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Pending status - but user has immediate access per background verification policy
  if (status === 'pending' || status === 'draft') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl">You're All Set!</CardTitle>
            <CardDescription className="text-base">
              You have full mentor access
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-center text-muted-foreground">
              Your mentor profile is active and you can start creating circles right away. 
              A brief background review is happening automatically—you'll only hear from us if there's an issue.
            </p>
            
            <div className="bg-muted/50 rounded-lg p-5">
              <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                What you can do now
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Complete your mentor profile with photo and bio
                </li>
                <li className="flex items-start gap-2">
                  <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Create your first circle and invite members
                </li>
                <li className="flex items-start gap-2">
                  <ArrowRight className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  Share your profile link to attract finders
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                onClick={() => navigate("/mentor-profile")}
                className="flex-1"
              >
                Set Up Profile
              </Button>
              <Button 
                onClick={() => navigate("/create-circle")}
                className="flex-1"
              >
                Create a Listing
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Approved status
  if (status === 'approved') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <CardTitle className="text-2xl">You're Approved!</CardTitle>
            <CardDescription className="text-base">
              Congratulations! Your mentor application has been approved.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-center text-muted-foreground">
              You now have full access to mentor features. Switch to Pro mode to start creating circles and connecting with finders.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                onClick={() => navigate("/profile")}
                className="flex-1"
              >
                Set Up Profile
              </Button>
              <Button 
                onClick={() => navigate("/directory/circles")}
                className="flex-1"
              >
                Go to My Services
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Rejected status
  if (status === 'rejected') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <Card className="max-w-lg w-full">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle className="text-2xl">Application Not Approved</CardTitle>
            <CardDescription className="text-base">
              Unfortunately, your application wasn't approved at this time.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {verificationRequest.admin_notes && (
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Feedback from our team:</h4>
                <p className="text-sm text-muted-foreground">{verificationRequest.admin_notes}</p>
              </div>
            )}
            
            <p className="text-center text-muted-foreground">
              You can reapply after addressing the feedback or contact our support team for more information.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                onClick={() => navigate("/help")}
                className="flex-1"
              >
                Contact Support
              </Button>
              <Button 
                onClick={() => navigate("/become-mentor-application")}
                className="flex-1"
              >
                Reapply
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback for unknown status
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle>Application Status</CardTitle>
          <CardDescription>Status: {status}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button 
            onClick={() => navigate('/dashboard')}
            className="w-full"
          >
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
