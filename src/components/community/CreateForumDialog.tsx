import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useCommunity, type DiscussionForum } from '@/hooks/useCommunity';

interface CreateForumDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateForumDialog = ({ open, onOpenChange }: CreateForumDialogProps) => {
  const { createForum, loading } = useCommunity();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '' as DiscussionForum['category'] | '',
    is_private: false,
  });

  const categories = [
    { value: 'general', label: 'General Discussion' },
    { value: 'career_advice', label: 'Career Advice' },
    { value: 'skill_development', label: 'Skill Development' },
    { value: 'industry_specific', label: 'Industry Specific' },
    { value: 'networking', label: 'Networking' },
    { value: 'mentorship_tips', label: 'Mentorship Tips' },
  ];

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '' as DiscussionForum['category'] | '',
      is_private: false,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.category) {
      return;
    }

    const forum = await createForum({
      title: formData.title,
      description: formData.description || undefined,
      category: formData.category as DiscussionForum['category'],
      is_private: formData.is_private,
    });

    if (forum) {
      resetForm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create New Forum</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title">Forum Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="e.g., Frontend Development Tips"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what this forum is about..."
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label>Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value: DiscussionForum['category']) => 
                setFormData(prev => ({ ...prev, category: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-1">
              <Label htmlFor="is_private">Private Forum</Label>
              <p className="text-sm text-muted-foreground">
                Only members can see and participate in this forum
              </p>
            </div>
            <Switch
              id="is_private"
              checked={formData.is_private}
              onCheckedChange={(checked) => 
                setFormData(prev => ({ ...prev, is_private: checked }))
              }
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Creating...' : 'Create Forum'}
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