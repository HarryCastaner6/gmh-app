import { useState } from "react";
import { useNewsPosts, NewsPost } from "@/hooks/useNewsPosts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, EyeOff, Loader2, Newspaper, Sparkles, FileEdit, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { EnhancedNewsForm, NewsFormData } from "./news/EnhancedNewsForm";
import { LastEditedInfo } from "./news/LastEditedInfo";

const initialFormData: NewsFormData = {
  title: '',
  slug: '',
  date: new Date().toISOString().split('T')[0],
  type: 'Product Update',
  summary: '',
  body: '',
  tags: '',
  featured_image: '',
  is_published: false,
  edit_status: 'draft',
};

export const NewsAdminPanel = () => {
  const { posts, loading, refetch } = useNewsPosts(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<NewsPost | null>(null);
  const [formData, setFormData] = useState<NewsFormData>(initialFormData);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const openCreateDialog = () => {
    setEditingPost(null);
    setFormData(initialFormData);
    setIsDialogOpen(true);
  };

  const openEditDialog = (post: NewsPost) => {
    setEditingPost(post);
    setFormData({
      title: post.title,
      slug: post.slug,
      date: post.date,
      type: post.type,
      summary: post.summary || '',
      body: post.body,
      tags: post.tags?.join(', ') || '',
      featured_image: post.featured_image || '',
      is_published: post.is_published,
      edit_status: (post as any).edit_status || 'draft',
    });
    setIsDialogOpen(true);
  };

  // Handle when a new draft is auto-saved
  const handleDraftSaved = (id: string) => {
    // Refresh the list to show the new draft
    refetch();
  };

  const handleSubmit = async (data: NewsFormData, draftId?: string) => {
    setSaving(true);

    try {
      const tagsArray = data.tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);

      const baseSlug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');

      // Proactively check for slug uniqueness before inserting
      let finalSlug = baseSlug;
      const existingId = editingPost?.id || draftId;
      
      // Always check for slug uniqueness, excluding the current post if updating
      const slugQuery = supabase
        .from('news_posts')
        .select('id')
        .eq('slug', baseSlug)
        .maybeSingle();
      
      const { data: existing } = existingId 
        ? await supabase.from('news_posts').select('id').eq('slug', baseSlug).neq('id', existingId).maybeSingle()
        : await slugQuery;
      
      if (existing) {
        finalSlug = `${baseSlug}-${Date.now()}`;
      }

      const postData = {
        title: data.title,
        slug: finalSlug,
        date: data.date,
        type: data.type,
        summary: data.summary || null,
        body: data.body,
        tags: tagsArray,
        featured_image: data.featured_image || null,
        is_published: data.is_published,
        edit_status: data.edit_status || 'draft',
      };

      // If editing an existing post, or if auto-save already created a draft, update it

      if (existingId) {
        let { error } = await supabase
          .from('news_posts')
          .update(postData)
          .eq('id', existingId);

        // Safety fallback: if slug collision still happens on final save, retry with timestamp slug
        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase
            .from('news_posts')
            .update(postData)
            .eq('id', existingId);
          if (retry.error) throw retry.error;
        } else if (error) {
          throw error;
        }

        toast.success(editingPost ? 'News post updated successfully' : 'News post saved successfully');
      } else {
        // New post with no auto-saved draft — insert with slug collision handling
        let { error } = await supabase
          .from('news_posts')
          .insert(postData);

        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase.from('news_posts').insert(postData);
          if (retry.error) throw retry.error;
        } else if (error) {
          throw error;
        }
        toast.success('News post created successfully');
      }

      setIsDialogOpen(false);
      refetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save news post');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this news post?')) return;
    
    setDeleting(postId);
    try {
      const { error } = await supabase
        .from('news_posts')
        .delete()
        .eq('id', postId);

      if (error) throw error;
      toast.success('News post deleted');
      refetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete news post');
    } finally {
      setDeleting(null);
    }
  };

  const togglePublish = async (post: NewsPost) => {
    try {
      const { error } = await supabase
        .from('news_posts')
        .update({ is_published: !post.is_published })
        .eq('id', post.id);

      if (error) throw error;
      toast.success(post.is_published ? 'Post unpublished' : 'Post published');
      refetch();
    } catch (err: any) {
      toast.error(err.message || 'Failed to update post');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Newspaper className="h-6 w-6 text-primary" />
          <div>
            <h2 className="text-xl font-bold text-foreground">News Management</h2>
            <p className="text-sm text-muted-foreground">
              Create and manage platform news and updates
            </p>
          </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {editingPost ? 'Edit News Post' : (
                  <>
                    <Sparkles className="h-5 w-5 text-primary" />
                    Create News Post
                  </>
                )}
              </DialogTitle>
            </DialogHeader>
            
            <EnhancedNewsForm
              initialData={formData}
              onSubmit={handleSubmit}
              onCancel={() => setIsDialogOpen(false)}
              isEditing={!!editingPost}
              saving={saving}
              postId={editingPost?.id}
              onDraftSaved={handleDraftSaved}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : posts.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Newspaper className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No News Posts Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first news post to share platform updates.
            </p>
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4 mr-2" />
              Create First Post
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      {post.is_published ? (
                        <Badge variant="default" className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3" />
                          Published
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <FileEdit className="h-3 w-3" />
                          {(post as any).edit_status === 'in_review' ? 'In Review' : 
                           (post as any).edit_status === 'ready_to_publish' ? 'Ready' : 'Draft'}
                        </Badge>
                      )}
                      <Badge variant="outline">{post.type}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(post.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground truncate">{post.title}</h3>
                    {post.summary && (
                      <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                        {post.summary}
                      </p>
                    )}
                    <LastEditedInfo 
                      lastEditedBy={(post as any).last_edited_by} 
                      lastEditedAt={(post as any).last_edited_at} 
                    />
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => togglePublish(post)}
                      title={post.is_published ? 'Unpublish' : 'Publish'}
                    >
                      {post.is_published ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openEditDialog(post)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(post.id)}
                      disabled={deleting === post.id}
                      className="text-destructive hover:text-destructive"
                    >
                      {deleting === post.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
