import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/navigation/Header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function JoinCircleByCode() {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const lookupCircle = async () => {
      if (!inviteCode) {
        setError("Invalid invite link");
        setLoading(false);
        return;
      }

      const { data: circle, error: fetchError } = await supabase
        .from("circles")
        .select("id, name")
        .eq("invite_code", inviteCode)
        .maybeSingle();

      if (fetchError) {
        console.error("Error looking up invite code:", fetchError);
        setError("Failed to look up invite code");
        setLoading(false);
        return;
      }

      if (!circle) {
        setError("This invite link is invalid or has expired");
        setLoading(false);
        return;
      }

      // Redirect to the circle's payment/join page
      navigate(`/circles/${circle.id}/payment`, { replace: true });
    };

    lookupCircle();
  }, [inviteCode, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <Header />
        <div className="flex flex-col justify-center items-center h-[calc(100vh-4rem)] gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Looking up your invite...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-background">
        <Header />
        <div className="container mx-auto px-4 pt-32 lg:pt-36">
          <Card className="max-w-md mx-auto text-center border-border/40">
            <CardHeader>
              <CardTitle>Invalid Invite Link</CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                The invite link you used may be incorrect or the circle may no longer exist.
              </p>
              <Button onClick={() => navigate("/circles")}>Browse Categories</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}
