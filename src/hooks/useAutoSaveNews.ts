import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface DraftNewsPost {
  id?: string;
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

interface UseAutoSaveNewsOptions {
  postId?: string;
  initialData: DraftNewsPost;
  debounceMs?: number;
}

export const useAutoSaveNews = ({ postId, initialData, debounceMs = 3000 }: UseAutoSaveNewsOptions) => {
  const [formData, setFormData] = useState<DraftNewsPost>(initialData);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [draftId, setDraftId] = useState<string | undefined>(postId);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const previousDataRef = useRef<string>(JSON.stringify(initialData));

  // Save draft to database
  const saveDraft = useCallback(async (data: DraftNewsPost, showToast = false) => {
    // Don't save if nothing changed
    const currentData = JSON.stringify(data);
    if (currentData === previousDataRef.current && draftId) {
      return;
    }

    // Don't save if title is empty (required field)
    if (!data.title.trim()) {
      return;
    }

    setIsSaving(true);
    try {
      const tagsArray = data.tags
        .split(',')
        .map(t => t.trim().toLowerCase())
        .filter(Boolean);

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
        let { error } = await supabase
          .from('news_posts')
          .update(postData)
          .eq('id', draftId);

        // Safety fallback for update path
        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase
            .from('news_posts')
            .update(postData)
            .eq('id', draftId);
          if (retry.error) throw retry.error;
        } else if (error) {
          throw error;
        }
      } else {
        // Try to insert, handle duplicate slug by appending timestamp
        let { data: newPost, error } = await supabase
          .from('news_posts')
          .insert(postData)
          .select('id')
          .single();

        if (error && error.message?.includes('news_posts_slug_key')) {
          postData.slug = `${baseSlug}-${Date.now()}`;
          const retry = await supabase
            .from('news_posts')
            .insert(postData)
            .select('id')
            .single();
          if (retry.error) throw retry.error;
          newPost = retry.data;
        } else if (error) {
          throw error;
        }

        if (newPost) {
          setDraftId(newPost.id);
        }
      }

      previousDataRef.current = currentData;
      setLastSaved(new Date());
      
      if (showToast) {
        toast.success("Draft saved");
      }
    } catch (err: any) {
      console.error("Auto-save error:", err);
      if (showToast) {
        toast.error("Failed to save draft");
      }
    } finally {
      setIsSaving(false);
    }
  }, [draftId]);

  // Debounced auto-save
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      saveDraft(formData);
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [formData, saveDraft, debounceMs]);

  // Manual save
  const saveNow = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    saveDraft(formData, true);
  }, [formData, saveDraft]);

  // Update form data
  const updateFormData = useCallback((updates: Partial<DraftNewsPost> | ((prev: DraftNewsPost) => DraftNewsPost)) => {
    setFormData(prev => {
      if (typeof updates === 'function') {
        return updates(prev);
      }
      return { ...prev, ...updates };
    });
  }, []);

  return {
    formData,
    setFormData: updateFormData,
    isSaving,
    lastSaved,
    draftId,
    saveNow,
  };
};
