import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Sparkles, Eye, EyeOff, Save } from "lucide-react";
import { NewsImageUpload } from "../NewsImageUpload";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { RichTextEditor } from "./RichTextEditor";
import { AINewsGenerator } from "./AINewsGenerator";
import { Badge } from "@/components/ui/badge";
import { AutoSaveIndicator } from "@/components/ui/auto-save-indicator";
import { CategorySelector } from "./CategorySelector";

const EDIT_STATUSES = [
  { value: 'draft', label: 'Draft - In Progress' },
  { value: 'in_review', label: 'In Review - Needs Review' },
  { value: 'ready_to_publish', label: 'Ready to Publish' },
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
  edit_status?: string;
}

interface EnhancedNewsFormProps {
  initialData: NewsFormData;
  onSubmit: (data: NewsFormData, draftId?: string) => Promise<void>;
  onCancel: () => void;
  isEditing: boolean;
  saving: boolean;
  postId?: string;
  onDraftSaved?: (id: string) => void;
}

export const EnhancedNewsForm = ({ 
  initialData, 
  onSubmit, 
  onCancel, 
  isEditing, 
  saving,
  postId,
  onDraftSaved 
}: EnhancedNewsFormProps) => {
  const [formData, setFormData] = useState<NewsFormData>({ ...initialData, edit_status: initialData.edit_status || 'draft' });
  const [showAiGenerator, setShowAiGenerator] = useState(!isEditing && !initialData.title);
  const [showPreview, setShowPreview] = useState(false);
  const [improving, setImproving] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [draftId, setDraftId] = useState<string | undefined>(postId);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousDataRef = useRef<string>(JSON.stringify(initialData));

  // Auto-save to database
  const saveDraft = useCallback(async (data: NewsFormData, showToast = false) => {
    const currentData = JSON.stringify(data);
    if (currentData === previousDataRef.current && draftId) return;
    if (!data.title.trim()) return;

    setIsSaving(true);
    try {
      const tagsArray = data.tags.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
      const baseSlug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
      
      // Proactively check for slug uniqueness before inserting
      let finalSlug = baseSlug;
      // Always check for slug uniqueness, excluding current draft if updating
      const { data: existing } = draftId
        ? await supabase.from('news_posts').select('id').eq('slug', baseSlug).neq('id', draftId).maybeSingle()
        : await supabase.from('news_posts').select('id').eq('slug', baseSlug).maybeSingle();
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
        is_published: false,
        edit_status: data.edit_status || 'draft',
      };

      if (draftId) {
        let { error } = await supabase.from('news_posts').update(postData).eq('id', draftId);

        // Safety fallback for update path
        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase.from('news_posts').update(postData).eq('id', draftId);
          if (retry.error) throw retry.error;
        } else if (error) {
          throw error;
        }
      } else {
        let { data: newPost, error } = await supabase.from('news_posts').insert(postData).select('id').single();
        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase.from('news_posts').insert(postData).select('id').single();
          if (retry.error) throw retry.error;
          newPost = retry.data;
        } else if (error) {
          throw error;
        }
        if (newPost) {
          setDraftId(newPost.id);
          onDraftSaved?.(newPost.id);
        }
      }

      previousDataRef.current = currentData;
      setLastSaved(new Date());
      if (showToast) toast.success("Draft saved");
    } catch (err: any) {
      console.error("Auto-save error:", err);
      if (showToast) toast.error("Failed to save draft");
    } finally {
      setIsSaving(false);
    }
  }, [draftId, onDraftSaved]);

  // Debounced auto-save (every 5 seconds after changes)
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => saveDraft(formData), 5000);
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
  }, [formData, saveDraft]);

  const saveNow = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    saveDraft(formData, true);
  };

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

  const handleAIGenerated = (data: { title: string; summary: string; body: string; tags: string; type: string }) => {
    // Convert markdown to basic HTML for the rich text editor
    const htmlBody = data.body
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^\* (.*$)/gim, '<li>$1</li>')
      .replace(/^\- (.*$)/gim, '<li>$1</li>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/\n\n/g, '</p><p>')
      .replace(/^(.+)$/gim, '<p>$1</p>')
      .replace(/<p><h/g, '<h')
      .replace(/<\/h([23])><\/p>/g, '</h$1>')
      .replace(/<p><li>/g, '<li>')
      .replace(/<\/li><\/p>/g, '</li>');

    setFormData(prev => ({
      ...prev,
      title: data.title,
      summary: data.summary,
      body: htmlBody,
      tags: data.tags,
      type: data.type,
      slug: generateSlug(data.title),
    }));
    setShowAiGenerator(false);
  };

  const improveWithAI = async () => {
    if (!formData.body.trim()) {
      toast.error("Write some content first to improve");
      return;
    }

    setImproving(true);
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
        
        // Convert improved markdown to HTML
        const htmlBody = (parsed.body || '')
          .replace(/^### (.*$)/gim, '<h3>$1</h3>')
          .replace(/^## (.*$)/gim, '<h2>$1</h2>')
          .replace(/^\* (.*$)/gim, '<li>$1</li>')
          .replace(/^\- (.*$)/gim, '<li>$1</li>')
          .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
          .replace(/\*(.*)\*/gim, '<em>$1</em>')
          .replace(/\n\n/g, '</p><p>')
          .replace(/^(.+)$/gim, '<p>$1</p>');

        setFormData(prev => ({
          ...prev,
          title: parsed.title || prev.title,
          summary: parsed.summary || prev.summary,
          body: htmlBody || prev.body,
          tags: parsed.tags || prev.tags,
        }));
        toast.success("Content improved!");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to improve content");
    } finally {
      setImproving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convert HTML back to a cleaner format for storage
    const cleanBody = formData.body
      .replace(/<p><br><\/p>/g, '\n\n')
      .replace(/<br\s*\/?>/g, '\n');
    
    await onSubmit({ ...formData, body: cleanBody }, draftId);
  };

  // If AI generator is showing, show that first
  if (showAiGenerator) {
    return (
      <AINewsGenerator 
        onGenerated={handleAIGenerated}
        onSkip={() => setShowAiGenerator(false)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Quick AI Improve Button */}
      {formData.body && (
        <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-sm text-muted-foreground flex-1">
            Want to polish your content?
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={improveWithAI}
            disabled={improving}
          >
            {improving ? (
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            ) : (
              <Sparkles className="h-3 w-3 mr-1" />
            )}
            Improve with AI
          </Button>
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
          className="text-lg"
        />
      </div>

      {/* Category & Date Row */}
      <div className="grid grid-cols-2 gap-4">
        <CategorySelector
          value={formData.type}
          onChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
          disabled={saving || improving}
        />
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
        <Label htmlFor="summary">Summary (shows on news cards)</Label>
        <Input
          id="summary"
          value={formData.summary}
          onChange={(e) => setFormData(prev => ({ ...prev, summary: e.target.value }))}
          placeholder="Brief description that appears in the news feed"
        />
      </div>

      {/* Featured Image */}
      <NewsImageUpload
        value={formData.featured_image}
        onChange={(url) => setFormData(prev => ({ ...prev, featured_image: url }))}
        disabled={saving || improving}
      />

      {/* Rich Text Editor */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Article Content *</Label>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? (
              <>
                <EyeOff className="h-3 w-3 mr-1" />
                Edit
              </>
            ) : (
              <>
                <Eye className="h-3 w-3 mr-1" />
                Preview
              </>
            )}
          </Button>
        </div>
        
        {showPreview ? (
          <div className="border rounded-lg p-4 min-h-[200px] prose prose-sm max-w-none bg-muted/20">
            <div dangerouslySetInnerHTML={{ __html: formData.body || '<p class="text-muted-foreground">No content yet...</p>' }} />
          </div>
        ) : (
          <RichTextEditor
            content={formData.body}
            onChange={(html) => setFormData(prev => ({ ...prev, body: html }))}
            placeholder="Start writing your article content..."
            disabled={saving || improving}
          />
        )}
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          value={formData.tags}
          onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
          placeholder="feature, update, community (comma-separated)"
        />
        {formData.tags && (
          <div className="flex flex-wrap gap-1 mt-2">
            {formData.tags.split(',').filter(t => t.trim()).map((tag, i) => (
              <Badge key={i} variant="secondary" className="text-xs">
                {tag.trim()}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Edit Status - for collaborative workflow */}
      <div className="space-y-2">
        <Label htmlFor="edit_status">Draft Status</Label>
        <Select
          value={formData.edit_status || 'draft'}
          onValueChange={(value) => setFormData(prev => ({ ...prev, edit_status: value }))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-background z-50">
            {EDIT_STATUSES.map(status => (
              <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">
          Set to "Ready to Publish" when another team member should review and publish.
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-4 border-t">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Switch
              id="is_published"
              checked={formData.is_published}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_published: checked }))}
            />
            <Label htmlFor="is_published" className="text-sm">
              Publish immediately
            </Label>
          </div>
          <AutoSaveIndicator isSaving={isSaving} lastSaved={lastSaved} />
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={saveNow} disabled={isSaving}>
            <Save className="h-3 w-3 mr-1" />
            Save Draft
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving || improving || !formData.title || !formData.body}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? 'Update' : (formData.is_published ? 'Publish' : 'Save & Close')}
          </Button>
        </div>
      </div>
    </form>
  );
};
