import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, Settings, Eye, Radio, MessageSquare, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getAILevelDisplayName, getCircleModeDisplayName } from "@/lib/circlePlanConfig";

interface Circle {
  id: string;
  name: string;
  topic: string;
  description: string;
  price_cents: number;
  pricing_model: string | null;
  max_members: number;
  current_members: number;
  status: string;
  visibility: string;
  tier: string | null;
  ai_level: string | null;
  circle_mode: string | null;
}

export function MyCirclesList() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    fetchMyCircles();
  }, []);

  const fetchMyCircles = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase
        .from("circles")
        .select("*")
        .eq("guide_id", user.id)
        .eq("is_active", true)
        .is("deleted_at", null)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCircles(data || []);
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

  if (loading) {
    return <div className="text-center py-8">Loading your Circles...</div>;
  }

  if (circles.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Circles Yet</CardTitle>
          <CardDescription>Create your first Circle to get started</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {circles.map((circle) => (
        <Card key={circle.id} className="hover:shadow-lg transition-shadow">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{circle.name}</CardTitle>
                <CardDescription>{circle.topic}</CardDescription>
              </div>
              <Badge variant={circle.status === "active" ? "default" : "secondary"}>
                {circle.status}
              </Badge>
            </div>
            {/* Tier & Mode Badges */}
            <div className="flex gap-2 mt-2">
              {circle.circle_mode && (
                <Badge variant="outline" className="text-xs">
                  {circle.circle_mode === "BROADCAST" ? (
                    <><Radio className="h-3 w-3 mr-1" />Broadcast</>
                  ) : (
                    <><MessageSquare className="h-3 w-3 mr-1" />Community</>
                  )}
                </Badge>
              )}
              {circle.ai_level && (
                <Badge variant="outline" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  {getAILevelDisplayName(circle.ai_level as any)}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground line-clamp-2">{circle.description}</p>
            
            <div className="flex items-center justify-end text-sm">
              <div className="flex items-center gap-1 font-semibold">
                <DollarSign className="h-4 w-4" />
                {/* Display Free if pricing_model is 'free' OR price is 0 */}
                <span>
                  {circle.pricing_model === 'free' || circle.price_cents === 0 
                    ? 'Free' 
                    : `$${(circle.price_cents / 100).toFixed(0)}/mo`}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => navigate(`/circles/${circle.id}`)}
              >
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
              <Button 
                size="sm" 
                className="flex-1"
                onClick={() => navigate(`/circles/${circle.id}/manage?tab=settings`)}
              >
                <Settings className="h-4 w-4 mr-1" />
                Manage
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}