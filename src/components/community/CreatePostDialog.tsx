import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCommunity, type ForumPost } from '@/hooks/useCommunity';

interface CreatePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  forumId?: string;
}

export const CreatePostDialog = ({ open, onOpenChange, forumId }: CreatePostDialogProps) => {
  const { forums, createPost, loading } = useCommunity();
  const [formData, setFormData] = useState({
    forum_id: forumId || '',
    title: '',
    content: '',
    post_type: 'discussion' as ForumPost['post_type'],
  });

  const postTypes = [
    { value: 'discussion', label: 'Discussion' },
    { value: 'question', label: 'Question' },
    { value: 'announcement', label: 'Announcement' },
    { value: 'resource_share', label: 'Resource Share' },
  ];

  const resetForm = () => {
    setFormData({
      forum_id: forumId || '',
      title: '',
      content: '',
      post_type: 'discussion',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.forum_id || !formData.title || !formData.content) {
      return;
    }

    const post = await createPost({
      forum_id: formData.forum_id,
      title: formData.title,
      content: formData.content,
      post_type: formData.post_type,
    });

    if (post) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create New Post</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Forum *</Label>
              <Select
                value={formData.forum_id}
                onValueChange={(value) => 
                  setFormData(prev => ({ ...prev, forum_id: value }))
                }
                disabled={!!forumId}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a forum" />
                </SelectTrigger>
                <SelectContent>
                  {forums.map(forum => (
                    <SelectItem key={forum.id} value={forum.id}>
                      {forum.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Post Type</Label>
              <Select
                value={formData.post_type}
                onValueChange={(value: ForumPost['post_type']) => 
                  setFormData(prev => ({ ...prev, post_type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {postTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="What's your post about?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content *</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Share your thoughts, ask a question, or provide insights..."
              rows={6}
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Publishing...' : 'Publish Post'}
            </Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};