import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CreditCard, Check, Clock, X } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Application {
  id: string;
  circle_id: string;
  application_message: string | null;
  applied_at: string;
  status: string;
  reviewed_at: string | null;
  circle: {
    id: string;
    name: string;
    price_cents: number;
    image_url: string | null;
  };
}

export function MyApplications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchMyApplications();
    }
  }, [user]);

  const fetchMyApplications = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("circle_applications")
        .select(`
          id,
          circle_id,
          application_message,
          applied_at,
          status,
          reviewed_at
        `)
        .eq("user_id", user.id)
        .order("applied_at", { ascending: false });

      if (error) throw error;

      // Fetch circle details for each application
      const appsWithCircles = await Promise.all(
        (data || []).map(async (app) => {
          const { data: circle } = await supabase
            .from("circles")
            .select("id, name, price_cents, image_url")
            .eq("id", app.circle_id)
            .single();

          return { ...app, circle };
        })
      );

      setApplications(appsWithCircles.filter(a => a.circle) as Application[]);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToPayment = async (application: Application) => {
    if (!user) return;

    setProcessingPayment(application.id);

    try {
      if (application.circle.price_cents === 0) {
        // Free circle - join directly
        const { error } = await supabase.functions.invoke("join-free-circle", {
          body: { circleId: application.circle_id, userId: user.id },
        });

        if (error) throw error;

        navigate(`/circles/${application.circle_id}`);
      } else {
        // Paid circle - redirect to checkout
        const { data, error } = await supabase.functions.invoke("create-circle-checkout", {
          body: { circleId: application.circle_id, userId: user.id },
        });

        if (error) throw error;

        if (data?.url) {
          window.open(data.url, "_blank");
        }
      }
    } catch (error: any) {
      console.error("Error processing payment:", error);
    } finally {
      setProcessingPayment(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100"><Check className="h-3 w-3 mr-1" />Approved</Badge>;
      case "rejected":
        return <Badge variant="destructive"><X className="h-3 w-3 mr-1" />Rejected</Badge>;
      case "pending":
      default:
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">You haven't applied to any circles yet.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/circles")}>
            Browse Categories
          </Button>
        </CardContent>
      </Card>
    );
  }

  const approvedApplications = applications.filter(a => a.status === "approved");
  const pendingApplications = applications.filter(a => a.status === "pending");
  const rejectedApplications = applications.filter(a => a.status === "rejected");

  return (
    <div className="space-y-6">
      {/* Approved - Action Required */}
      {approvedApplications.length > 0 && (
        <Card className="border-green-200 bg-green-50/50">
          <CardHeader>
            <CardTitle className="text-green-800">🎉 Approved Applications</CardTitle>
            <CardDescription>Complete your payment to join these circles</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {approvedApplications.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                    {app.circle.image_url ? (
                      <img src={app.circle.image_url} alt={app.circle.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg font-semibold">{app.circle.name.charAt(0)}</span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold">{app.circle.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Approved {app.reviewed_at && formatDistanceToNow(new Date(app.reviewed_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-lg">
                    {app.circle.price_cents === 0 ? "Free" : `$${(app.circle.price_cents / 100).toFixed(0)}/mo`}
                  </span>
                  <Button
                    onClick={() => handleProceedToPayment(app)}
                    disabled={processingPayment === app.id}
                  >
                    {processingPayment === app.id ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <CreditCard className="h-4 w-4 mr-2" />
                    )}
                    {app.circle.price_cents === 0 ? "Join Now" : "Complete Payment"}
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Pending */}
      {pendingApplications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Applications</CardTitle>
            <CardDescription>Waiting for guide review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingApplications.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-sm font-semibold">{app.circle.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="font-medium">{app.circle.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Applied {formatDistanceToNow(new Date(app.applied_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                {getStatusBadge(app.status)}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Rejected */}
      {rejectedApplications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-muted-foreground">Past Applications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {rejectedApplications.map((app) => (
              <div key={app.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg opacity-60">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-sm">{app.circle.name.charAt(0)}</span>
                  </div>
                  <div>
                    <h4 className="font-medium">{app.circle.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      {app.reviewed_at && formatDistanceToNow(new Date(app.reviewed_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                {getStatusBadge(app.status)}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
