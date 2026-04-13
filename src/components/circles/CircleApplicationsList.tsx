import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";

interface Application {
  id: string;
  user_id: string;
  application_message: string;
  applied_at: string;
  status: string;
  circles: {
    name: string;
  };
  profiles: {
    full_name: string;
    email: string;
  };
}

interface CircleApplicationsListProps {
  circleId?: string;
}

export function CircleApplicationsList({ circleId }: CircleApplicationsListProps = {}) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchApplications();
  }, [circleId]);

  const fetchApplications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // If circleId is provided, fetch only for that circle
      if (circleId) {
        const { data, error } = await supabase
          .from("circle_applications")
          .select(`
            id,
            user_id,
            circle_id,
            application_message,
            applied_at,
            status
          `)
          .eq("circle_id", circleId)
          .order("applied_at", { ascending: false });

        if (error) throw error;

        const appsWithDetails = await Promise.all(
          (data || []).map(async (app) => {
            const [circleResult, profileResult] = await Promise.all([
              supabase.from("circles").select("name").eq("id", app.circle_id).single(),
              supabase.from("profiles").select("full_name, email").eq("id", app.user_id).single()
            ]);

            return {
              ...app,
              circles: circleResult.data,
              profiles: profileResult.data,
            };
          })
        );

        setApplications(appsWithDetails as Application[]);
        setLoading(false);
        return;
      }

      // Otherwise fetch for all circles owned by the user
      const { data: circleData } = await supabase
        .from("circles")
        .select("id")
        .eq("guide_id", user.id);

      if (!circleData || circleData.length === 0) {
        setLoading(false);
        return;
      }

      const circleIds = circleData.map(c => c.id);

      const { data, error } = await supabase
        .from("circle_applications")
        .select(`
          id,
          user_id,
          circle_id,
          application_message,
          applied_at,
          status
        `)
        .in("circle_id", circleIds)
        .order("applied_at", { ascending: false });

      if (error) throw error;

      // Fetch related data separately
      const appsWithDetails = await Promise.all(
        (data || []).map(async (app) => {
          const [circleResult, profileResult] = await Promise.all([
            supabase.from("circles").select("name").eq("id", app.circle_id).single(),
            supabase.from("profiles").select("full_name, email").eq("id", app.user_id).single()
          ]);

          return {
            ...app,
            circles: circleResult.data,
            profiles: profileResult.data,
          };
        })
      );

      setApplications(appsWithDetails as Application[]);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleApplication = async (applicationId: string, status: "approved" | "rejected") => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      // Get the application details first
      const application = applications.find(a => a.id === applicationId);
      if (!application) throw new Error("Application not found");

      // Get circle details for pricing
      const { data: circle } = await supabase
        .from("circles")
        .select("price_cents")
        .eq("id", (application as any).circle_id)
        .single();

      const { error } = await supabase
        .from("circle_applications")
        .update({
          status,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user.id,
        })
        .eq("id", applicationId);

      if (error) throw error;

      // Send email notification to applicant
      try {
        await supabase.functions.invoke("send-circle-notification-email", {
          body: {
            type: status === "approved" ? "application_approved" : "application_rejected",
            recipientEmail: application.profiles?.email,
            recipientName: application.profiles?.full_name,
            circleName: application.circles?.name,
            circleId: (application as any).circle_id,
            data: {
              priceCents: circle?.price_cents || 0,
            },
          },
        });
      } catch (emailError) {
        console.error("Failed to send notification email:", emailError);
        // Don't fail the whole operation if email fails
      }

      toast({
        title: status === "approved" ? "Application Approved" : "Application Rejected",
        description: status === "approved" 
          ? "The applicant has been notified and can now complete payment."
          : "The applicant has been notified.",
      });

      fetchApplications();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading applications...</div>;
  }

  const pendingApplications = applications.filter(app => app.status === "pending");
  const reviewedApplications = applications.filter(app => app.status !== "pending");

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Pending Applications ({pendingApplications.length})</CardTitle>
          <CardDescription>Review and respond to membership applications</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {pendingApplications.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No pending applications
            </p>
          ) : (
            pendingApplications.map((app) => (
              <Card key={app.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <Avatar>
                        <AvatarFallback>
                          {app.profiles?.full_name?.charAt(0) || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{app.profiles?.full_name || "Unknown"}</h4>
                          <Badge variant="outline" className="text-xs">
                            {app.circles?.name}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {app.profiles?.email}
                        </p>
                        {app.application_message && (
                          <p className="text-sm bg-muted p-3 rounded-md">
                            {app.application_message}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-2">
                          Applied {formatDistanceToNow(new Date(app.applied_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleApplication(app.id, "rejected")}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleApplication(app.id, "approved")}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>

      {reviewedApplications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Reviews</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reviewedApplications.slice(0, 5).map((app) => (
              <div key={app.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-sm">{app.profiles?.full_name || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground">{app.circles?.name}</p>
                </div>
                <Badge variant={app.status === "approved" ? "default" : "destructive"}>
                  {app.status}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}