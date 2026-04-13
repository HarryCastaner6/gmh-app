import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { NewsImageUpload } from "./NewsImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const NEWS_TYPES = [
  'Product Update',
  'Press Release',
  'Event',
  'Design Update',
  'Platform Insight',
];

export interface NewsFormData {
  title: string;
  slug: string;
  date: string;
  type: string;
  summary: string;
  body: string;
  tags: string;
  featured_image: string;
  is_published: boolean;
}

interface NewsPostFormProps {
  initialData: NewsFormData;
  onSubmit: (data: NewsFormData) => Promise<void>;
  onCancel: () => void;
  isEditing: boolean;
  saving: boolean;
}

export const NewsPostForm = ({ initialData, onSubmit, onCancel, isEditing, saving }: NewsPostFormProps) => {
  const [formData, setFormData] = useState<NewsFormData>(initialData);
  const [aiPrompt, setAiPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [showAiHelper, setShowAiHelper] = useState(!isEditing);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: isEditing ? prev.slug : generateSlug(title),
    }));
  };

  const generateWithScout = async () => {
    if (!aiPrompt.trim()) {
      toast.error("Please describe what you want to write about");
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('scout-news-assist', {
        body: { prompt: aiPrompt, type: 'full' }
      });

      if (error) throw error;

      const content = data.content;
      // Parse the JSON response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setFormData(prev => ({
          ...prev,
          title: parsed.title || prev.title,
          summary: parsed.summary || prev.summary,
          body: parsed.body || prev.body,
          tags: parsed.tags || prev.tags,
          type: parsed.type || prev.type,
          slug: generateSlug(parsed.title || prev.title),
        }));
        setShowAiHelper(false);
        toast.success("Content generated! Review and edit as needed.");
      }
    } catch (err: any) {
      console.error("AI generation error:", err);
      toast.error(err.message || "Failed to generate content");
    } finally {
      setGenerating(false);
    }
  };

  const improveWithScout = async () => {
    if (!formData.body.trim()) {
      toast.error("Write some content first to improve");
      return;
    }

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('scout-news-assist', {
        body: { 
          prompt: `Title: ${formData.title}\nSummary: ${formData.summary}\nBody: ${formData.body}\nTags: ${formData.tags}`,
          type: 'improve' 
        }
      });

      if (error) throw error;

      const content = data.content;
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setFormData(prev => ({
          ...prev,
          title: parsed.title || prev.title,
          summary: parsed.summary || prev.summary,
          body: parsed.body || prev.body,
          tags: parsed.tags || prev.tags,
          slug: generateSlug(parsed.title || prev.title),
        }));
        toast.success("Content improved!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to improve content");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* AI Helper Section */}
      {showAiHelper && (
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-lg p-4 border border-primary/20">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Scout AI Assistant</h3>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Describe what you want to announce and I'll draft it for you!
          </p>
          <Textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g., We just launched a new mentor matching feature that uses AI to find the perfect mentor based on goals and preferences..."
            rows={3}
            className="mb-3"
          />
          <div className="flex gap-2">
            <Button 
              type="button" 
              onClick={generateWithScout} 
              disabled={generating}
              className="flex-1"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4 mr-2" />
              )}
              Generate Post
            </Button>
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setShowAiHelper(false)}
            >
              Write manually
            </Button>
          </div>
        </div>
      )}

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={(e) => handleTitleChange(e.target.value)}
          placeholder="Enter a compelling title"
          required
        />
      </div>

      {/* Type & Date Row */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Type</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {NEWS_TYPES.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input
            id="date"
            type="date"
            value={formData.date}
            onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
          />
        </div>
      </div>

      {/* Summary */}
      <div className="space-y-2">
        <Label htmlFor="summary">Summary</Label>
        <Textarea
          id="summary"
          value={formData.summary}
          onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
          placeholder="Brief summary for the news card (1-2 sentences)"
          rows={2}
        />
      </div>

      {/* Featured Image */}
      <NewsImageUpload
        value={formData.featured_image}
        onChange={(url) => setFormData(prev => ({ ...prev, featured_image: url }))}
        disabled={saving || generating}
      />

      {/* Body */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="body">Content * (Markdown)</Label>
          {formData.body && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={improveWithScout}
              disabled={generating}
            >
              {generating ? (
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
              ) : (
                <Sparkles className="h-3 w-3 mr-1" />
              )}
              Improve with AI
            </Button>
          )}
        </div>
        <Textarea
          id="body"
          value={formData.body}
          onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
          placeholder="## Heading&#10;&#10;Your content here..."
          rows={10}
          className="font-mono text-sm"
          required
        />
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          value={formData.tags}
          onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
          placeholder="feature, update, community"
        />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex items-center gap-2">
          <Switch
            id="is_published"
            checked={formData.is_published}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_published: checked }))}
          />
          <Label htmlFor="is_published" className="text-sm">
            Publish now
          </Label>
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || generating}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? 'Update' : 'Create'}
          </Button>
        </div>
      </div>
    </form>
  );
};
