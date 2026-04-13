import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { Plus, MessageSquare, ThumbsUp, Pin, Trash2, MoreVertical } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface ForumPost {
  id: string;
  title: string;
  content: string;
  author_id: string;
  created_at: string;
  post_type: string;
  reply_count: number;
  like_count: number;
  is_pinned: boolean;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  };
}

interface CircleForumProps {
  circleId: string;
  isMember: boolean;
  isGuide?: boolean;
  canPinPosts?: boolean;
  canModerateContent?: boolean;
}

export function CircleForum({ circleId, isMember, isGuide = false, canPinPosts = false, canModerateContent = false }: CircleForumProps) {
  const { user } = useAuth();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [forumId, setForumId] = useState<string | null>(null);

  useEffect(() => {
    initializeForum();
  }, [circleId]);

  const initializeForum = async () => {
    try {
      // Check if forum exists for this circle
      const { data: existingForum } = await supabase
        .from("discussion_forums")
        .select("id")
        .eq("title", `Circle Forum - ${circleId}`)
        .single();

      if (existingForum) {
        setForumId(existingForum.id);
        fetchPosts(existingForum.id);
      } else {
        // Create forum for this circle
        const { data: user } = await supabase.auth.getUser();
        if (!user.user) return;

        const { data: newForum, error } = await supabase
          .from("discussion_forums")
          .insert({
            title: `Circle Forum - ${circleId}`,
            description: "Community discussions for circle members",
            category: "general",
            created_by: user.user.id,
            is_private: true,
          })
          .select()
          .single();

        if (error) throw error;
        setForumId(newForum.id);
        fetchPosts(newForum.id);
      }
    } catch (error) {
      console.error("Error initializing forum:", error);
      toast.error("Failed to load forum");
    } finally {
      setLoading(false);
    }
  };

  const fetchPosts = async (forumId: string) => {
    try {
      // Fetch posts first
      const { data: postsData, error: postsError } = await supabase
        .from("forum_posts")
        .select("*")
        .eq("forum_id", forumId)
        .order("is_pinned", { ascending: false })
        .order("created_at", { ascending: false });

      if (postsError) throw postsError;

      // Get unique author IDs
      const authorIds = [...new Set((postsData || []).map(p => p.author_id))];
      
      // Fetch profiles for authors
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("id, full_name, avatar_url")
        .in("id", authorIds);

      // Create a map of profiles
      const profilesMap = new Map(
        (profilesData || []).map(p => [p.id, { full_name: p.full_name, avatar_url: p.avatar_url }])
      );

      // Combine posts with profile data
      const postsWithProfiles = (postsData || []).map(post => ({
        ...post,
        profiles: profilesMap.get(post.author_id) || { full_name: "Unknown", avatar_url: null }
      }));

      setPosts(postsWithProfiles as any);
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to load posts");
    }
  };

  const togglePinPost = async (postId: string, currentlyPinned: boolean) => {
    try {
      const { error } = await supabase
        .from("forum_posts")
        .update({ is_pinned: !currentlyPinned })
        .eq("id", postId);

      if (error) throw error;
      toast.success(currentlyPinned ? "Post unpinned" : "Post pinned");
      if (forumId) fetchPosts(forumId);
    } catch (error) {
      console.error("Error toggling pin:", error);
      toast.error("Failed to update post");
    }
  };

  const deletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    
    try {
      const { error } = await supabase
        .from("forum_posts")
        .delete()
        .eq("id", postId);

      if (error) throw error;
      toast.success("Post deleted");
      if (forumId) fetchPosts(forumId);
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error("Failed to delete post");
    }
  };

  const canModerate = isGuide || canPinPosts || canModerateContent;

  const CreatePostDialog = () => {
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [postType, setPostType] = useState("discussion");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!forumId) return;

      setSubmitting(true);
      try {
        const { data: user } = await supabase.auth.getUser();
        if (!user.user) throw new Error("Not authenticated");

        const { error } = await supabase.from("forum_posts").insert({
          forum_id: forumId,
          author_id: user.user.id,
          title,
          content,
          post_type: postType,
        });

        if (error) throw error;

        toast.success("Post created successfully");
        setIsCreateDialogOpen(false);
        setTitle("");
        setContent("");
        setPostType("discussion");
        fetchPosts(forumId);
      } catch (error) {
        console.error("Error creating post:", error);
        toast.error("Failed to create post");
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Post</DialogTitle>
          <DialogDescription>
            Start a discussion with your circle members
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Post Type</label>
            <Select value={postType} onValueChange={setPostType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="discussion">Discussion</SelectItem>
                <SelectItem value="question">Question</SelectItem>
                <SelectItem value="announcement">Announcement</SelectItem>
                <SelectItem value="resource_share">Resource Share</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What's your post about?"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium mb-2 block">Content</label>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your thoughts..."
              rows={6}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Creating..." : "Create Post"}
            </Button>
          </div>
        </form>
      </DialogContent>
    );
  };

  if (!isMember) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Join this circle to participate in discussions</p>
      </div>
    );
  }

  if (loading) {
    return <div className="text-center py-12">Loading forum...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold">Circle Discussions</h2>
          <p className="text-muted-foreground">Share ideas and ask questions</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </DialogTrigger>
          <CreatePostDialog />
        </Dialog>
      </div>

      <div className="space-y-3">
        {posts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-muted-foreground">
                No discussions yet. Be the first to start one!
              </p>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={post.profiles.avatar_url || undefined} />
                    <AvatarFallback>
                      {post.profiles.full_name?.charAt(0) || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {post.is_pinned && <Pin className="h-4 w-4 text-primary" />}
                        <h3 className="font-semibold text-lg">{post.title}</h3>
                        <Badge variant="secondary">{post.post_type}</Badge>
                      </div>
                      {/* Moderation menu for guides and council members */}
                      {(canModerate || post.author_id === user?.id) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {(isGuide || canPinPosts) && (
                              <DropdownMenuItem onClick={() => togglePinPost(post.id, post.is_pinned)}>
                                <Pin className="h-4 w-4 mr-2" />
                                {post.is_pinned ? "Unpin" : "Pin"} Post
                              </DropdownMenuItem>
                            )}
                            {(isGuide || canModerateContent || post.author_id === user?.id) && (
                              <DropdownMenuItem 
                                onClick={() => deletePost(post.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Post
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      by {post.profiles.full_name} · {new Date(post.created_at).toLocaleDateString()}
                    </p>
                    <p className="text-muted-foreground line-clamp-2 mb-3">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MessageSquare className="h-4 w-4" />
                        {post.reply_count} replies
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp className="h-4 w-4" />
                        {post.like_count} likes
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
