import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Users as UsersIcon, BookOpen } from "lucide-react";
import { toast } from "sonner";

interface Content {
  id: string;
  title: string;
  content: string | null;
  content_url: string | null;
  pillar_type: string;
  posted_at: string | null;
  author_id: string | null;
  author_name?: string;
}

interface CircleContentProps {
  circleId: string;
  isMember: boolean;
}

export function CircleContent({ circleId, isMember }: CircleContentProps) {
  const [mentorContent, setMentorContent] = useState<Content[]>([]);
  const [communityContent, setCommunityContent] = useState<Content[]>([]);
  const [aiContent, setAiContent] = useState<Content[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContent();
  }, [circleId]);

  const fetchContent = async () => {
    try {
      // Fetch mentor-created content
      const { data: mentorData, error: mentorError } = await supabase
        .from("circle_content")
        .select(`
          *,
          profiles:author_id (full_name)
        `)
        .eq("circle_id", circleId)
        .eq("is_published", true)
        .order("posted_at", { ascending: false });

      if (mentorError) throw mentorError;

      // For now, we'll categorize based on author role
      // In future, we can add a content_source field
      const mentor = mentorData?.filter(c => c.pillar_type === "learn") || [];
      const community = mentorData?.filter(c => c.pillar_type === "ask") || [];

      setMentorContent(mentor);
      setCommunityContent(community);
      
      // AI content placeholder - will be populated by Scout in future
      setAiContent([]);
    } catch (error) {
      console.error("Error fetching content:", error);
      toast.error("Failed to load content");
    } finally {
      setLoading(false);
    }
  };

  const ContentCard = ({ item }: { item: Content }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-lg">{item.title}</CardTitle>
            {item.author_name && (
              <CardDescription className="mt-1">
                By {item.author_name}
              </CardDescription>
            )}
          </div>
          <Badge variant="outline">{item.pillar_type}</Badge>
        </div>
      </CardHeader>
      {(item.content || item.content_url) && (
        <CardContent>
          {item.content && <p className="text-muted-foreground">{item.content}</p>}
          {item.content_url && (
            <a 
              href={item.content_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-primary hover:underline mt-2 inline-block"
            >
              View Resource →
            </a>
          )}
        </CardContent>
      )}
    </Card>
  );

  if (!isMember) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">Join this circle to access exclusive content</p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-12">Loading content...</div>;
  }

  return (
    <Tabs defaultValue="mentor" className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="mentor" className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          Mentor
        </TabsTrigger>
        <TabsTrigger value="community" className="flex items-center gap-2">
          <UsersIcon className="h-4 w-4" />
          Community
        </TabsTrigger>
        <TabsTrigger value="ai" className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          AI Insights
        </TabsTrigger>
      </TabsList>

      <TabsContent value="mentor" className="mt-6">
        {mentorContent.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No mentor content yet. Check back soon!
          </p>
        ) : (
          mentorContent.map(item => <ContentCard key={item.id} item={item} />)
        )}
      </TabsContent>

      <TabsContent value="community" className="mt-6">
        {communityContent.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No community content yet. Be the first to contribute!
          </p>
        ) : (
          communityContent.map(item => <ContentCard key={item.id} item={item} />)
        )}
      </TabsContent>

      <TabsContent value="ai" className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              Scout's Adaptive Findings
            </CardTitle>
            <CardDescription>
              AI-powered insights and recommendations based on circle activity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-center py-8">
              Scout is analyzing circle patterns to provide personalized insights. Coming soon!
            </p>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
