import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sparkles, Users, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface RecommendedCircle {
  id: string;
  name: string;
  description: string;
  topic: string;
  image_url: string | null;
  current_members: number;
  price_cents: number;
  guide: {
    full_name: string;
    avatar_url: string | null;
  } | null;
  reason: string;
}

export function CrossCircleRecommendations({ currentCircleId }: { currentCircleId?: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState<RecommendedCircle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user, currentCircleId]);

  const fetchRecommendations = async () => {
    try {
      // Get user's current circles to exclude
      const { data: memberCircles } = await supabase
        .from("circle_members")
        .select("circle_id")
        .eq("user_id", user?.id);

      const excludeIds = [
        ...(memberCircles?.map(m => m.circle_id) || []),
        currentCircleId,
      ].filter(Boolean);

      // Get user's interests from their current circle topics
      const { data: userCircles } = await supabase
        .from("circle_members")
        .select("circles:circle_id(topic, tags)")
        .eq("user_id", user?.id);

      const userTags: string[] = [];
      (userCircles || []).forEach((uc: any) => {
        if (uc.circles?.topic) userTags.push(uc.circles.topic.toLowerCase());
        if (uc.circles?.tags) userTags.push(...(uc.circles.tags as string[]));
      });

      // Fetch public circles with their guides
      const { data: circles } = await supabase
        .from("circles")
        .select(`
          id,
          name,
          description,
          topic,
          image_url,
          current_members,
          price_cents,
          tags,
          guide:guide_id (
            full_name,
            avatar_url
          )
        `)
        .eq("visibility", "public")
        .eq("is_active", true)
        .not("id", "in", `(${excludeIds.join(",")})`)
        .limit(10);

      // Score circles by tag overlap
      const scored = (circles || [])
        .map((circle: any) => {
          const circleTags = (circle.tags || []) as string[];
          const overlap = userTags.filter(ut => 
            circleTags.some(ct => ct.toLowerCase().includes(ut.toLowerCase()))
          );
          return {
            ...circle,
            score: overlap.length,
            reason: overlap.length > 0 
              ? `Based on your interest in ${overlap.slice(0, 2).join(", ")}`
              : `Popular circle about ${circle.topic}`,
          };
        })
        .sort((a: any, b: any) => b.score - a.score)
        .slice(0, 3);

      setRecommendations(scored);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          Recommended Circles
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recommendations.map((circle) => (
          <div
            key={circle.id}
            className="flex items-start gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer"
            onClick={() => navigate(`/circles/${circle.id}`)}
          >
            <Avatar className="h-12 w-12 rounded-lg">
              <AvatarImage src={circle.image_url || undefined} />
              <AvatarFallback className="rounded-lg bg-primary/10 text-primary">
                {circle.name[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm truncate">{circle.name}</h4>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {circle.reason}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-xs">
                  <Users className="h-3 w-3 mr-1" />
                  {circle.current_members || 0}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {circle.price_cents === 0 ? "Free" : `$${(circle.price_cents / 100).toFixed(0)}/mo`}
                </span>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </div>
        ))}
        <Button
          variant="ghost"
          className="w-full text-sm"
          onClick={() => navigate("/circles")}
        >
          Browse All Circles
        </Button>
      </CardContent>
    </Card>
  );
}
