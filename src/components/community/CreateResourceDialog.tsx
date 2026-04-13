import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCommunity, type ResourceItem } from '@/hooks/useCommunity';
import { SmartTagInput } from '@/components/smarttags/SmartTagInput';
import { SmartTag } from '@/hooks/useSmartTags';
import { Sparkles } from 'lucide-react';

interface CreateResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CreateResourceDialog = ({ open, onOpenChange }: CreateResourceDialogProps) => {
  const { createResource, loading } = useCommunity();
  const [smartTags, setSmartTags] = useState<SmartTag[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    content_type: '' as ResourceItem['content_type'] | '',
    url: '',
    category: '',
    difficulty_level: '' as ResourceItem['difficulty_level'] | '',
    estimated_time: '',
  });

  const contentTypes = [
    { value: 'article', label: 'Article' },
    { value: 'video', label: 'Video' },
    { value: 'document', label: 'Document' },
    { value: 'link', label: 'External Link' },
    { value: 'course', label: 'Course' },
    { value: 'template', label: 'Template' },
  ];

  const difficultyLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
  ];

  const categories = [
    'Programming',
    'Design',
    'Marketing',
    'Business',
    'Career Development',
    'Leadership',
    'Communication',
    'Project Management',
    'Data Science',
    'AI/ML',
    'Other'
  ];

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      content_type: '' as ResourceItem['content_type'] | '',
      url: '',
      category: '',
      difficulty_level: '' as ResourceItem['difficulty_level'] | '',
      estimated_time: '',
    });
    setSmartTags([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.content_type || !formData.category) {
      return;
    }

    const resource = await createResource({
      title: formData.title,
      description: formData.description || undefined,
      content_type: formData.content_type as ResourceItem['content_type'],
      url: formData.url || undefined,
      category: formData.category,
      tags: smartTags.map(t => t.name), // Use SmartTag names
      difficulty_level: formData.difficulty_level as ResourceItem['difficulty_level'] || undefined,
      estimated_time: formData.estimated_time ? parseInt(formData.estimated_time) : undefined,
    });

    if (resource) {
      resetForm();
      onOpenChange(false);
    }
  };

  // Combine title and description for SmartTag generation
  const descriptionForTags = `${formData.title} - ${formData.description}`.trim();

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      onOpenChange(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Resource to Library</DialogTitle>
          <DialogDescription>
            Share valuable content with the community. Scout will auto-generate relevant tags.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="e.g., React Best Practices Guide"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Content Type *</Label>
              <Select
                value={formData.content_type}
                onValueChange={(value: ResourceItem['content_type']) => 
                  setFormData(prev => ({ ...prev, content_type: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select content type" />
                </SelectTrigger>
                <SelectContent>
                  {contentTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Describe what this resource covers and who it's for..."
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              A detailed description helps generate better SmartTags
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">URL</Label>
            <Input
              id="url"
              type="url"
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://example.com/resource"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category *</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => 
                  setFormData(prev => ({ ...prev, category: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Difficulty Level</Label>
              <Select
                value={formData.difficulty_level}
                onValueChange={(value: ResourceItem['difficulty_level']) => 
                  setFormData(prev => ({ ...prev, difficulty_level: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  {difficultyLevels.map(level => (
                    <SelectItem key={level.value} value={level.value}>
                      {level.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimated_time">Estimated Time (minutes)</Label>
            <Input
              id="estimated_time"
              type="number"
              min="1"
              value={formData.estimated_time}
              onChange={(e) => setFormData(prev => ({ ...prev, estimated_time: e.target.value }))}
              placeholder="e.g., 15"
            />
          </div>

          {/* SmartTags Section */}
          <div className="space-y-2 p-4 rounded-lg border bg-muted/30">
            <Label className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gmh-amber" />
              SmartTags (AI-Powered)
            </Label>
            <SmartTagInput
              entityType="content"
              description={descriptionForTags}
              onTagsChange={setSmartTags}
              maxTags={8}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1" disabled={loading}>
              {loading ? 'Adding...' : 'Add Resource'}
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
