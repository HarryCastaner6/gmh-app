import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface SmartTag {
  id: string;
  name: string;
  category: string;
  confidence: number;
  isNew?: boolean;
  isUserSelected?: boolean;
}

export interface SmartCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface UseSmartTagsOptions {
  entityType: "profile" | "circle" | "content" | "event";
  entityId?: string;
}

const entityTableMap = {
  profile: { table: "profile_tags", column: "profile_id" },
  circle: { table: "circle_tags", column: "circle_id" },
  content: { table: "content_tags", column: "content_id" },
  event: { table: "event_tags", column: "event_id" },
} as const;

export function useSmartTags({ entityType, entityId }: UseSmartTagsOptions) {
  const [tags, setTags] = useState<SmartTag[]>([]);
  const [suggestedTags, setSuggestedTags] = useState<SmartTag[]>([]);
  const [categories, setCategories] = useState<SmartCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from("smart_categories")
        .select("id, name, description, icon")
        .eq("is_active", true)
        .order("name");

      if (fetchError) throw fetchError;
      if (data) setCategories(data as unknown as SmartCategory[]);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }, []);

  const fetchEntityTags = useCallback(async () => {
    if (!entityId) return;

    setLoading(true);
    setError(null);

    try {
      const { table, column } = entityTableMap[entityType];

      const { data: links, error: linksErr } = await (supabase as any)
        .from(table)
        .select("tag_id, confidence, is_user_selected, created_at")
        .eq(column, entityId)
        .order("created_at", { ascending: false });

      if (linksErr) throw linksErr;

      const linkRows =
        (links as unknown as Array<{
          tag_id: string;
          confidence: number | null;
          is_user_selected: boolean | null;
          created_at: string | null;
        }>) || [];

      if (linkRows.length === 0) {
        setTags([]);
        return;
      }

      const tagIds = linkRows.map((l) => l.tag_id);

      const { data: tagRows, error: tagErr } = await supabase
        .from("smart_tags")
        .select("id, name, category_id")
        .in("id", tagIds);

      if (tagErr) throw tagErr;

      const tagsData = (tagRows as unknown as Array<{ id: string; name: string; category_id: string | null }>) || [];

      const categoryIds = [...new Set(tagsData.map((t) => t.category_id).filter(Boolean))] as string[];
      let categoryMap: Record<string, string> = {};

      if (categoryIds.length > 0) {
        const { data: cats, error: catsErr } = await supabase
          .from("smart_categories")
          .select("id, name")
          .in("id", categoryIds);

        if (catsErr) throw catsErr;
        const catsData = (cats as unknown as Array<{ id: string; name: string }>) || [];
        categoryMap = Object.fromEntries(catsData.map((c) => [c.id, c.name]));
      }

      const linkMap = new Map(linkRows.map((l) => [l.tag_id, l] as const));
      const orderMap = new Map(tagIds.map((id, idx) => [id, idx] as const));

      const merged: SmartTag[] = tagsData
        .map((t) => {
          const link = linkMap.get(t.id);
          return {
            id: t.id,
            name: t.name,
            category: t.category_id ? categoryMap[t.category_id] || "Uncategorized" : "Uncategorized",
            confidence: link?.confidence ?? 1.0,
            isUserSelected: !!link?.is_user_selected,
          };
        })
        .sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999));

      setTags(merged);
    } catch (err) {
      console.error("Failed to fetch entity tags:", err);
      setError("Failed to load SmartTags. Please refresh.");
    } finally {
      setLoading(false);
    }
  }, [entityId, entityType]);

  useEffect(() => {
    fetchEntityTags();
  }, [fetchEntityTags]);

  const upsertEntityLink = useCallback(
    async (tagId: string, confidence = 1.0, isUserSelected = true) => {
      if (!entityId) return;
      const { table, column } = entityTableMap[entityType];

      await (supabase as any)
        .from(table)
        .upsert(
          {
            [column]: entityId,
            tag_id: tagId,
            confidence,
            is_user_selected: isUserSelected,
          } as any,
          { onConflict: `${column},tag_id` }
        );
    },
    [entityId, entityType]
  );

  const deleteEntityLink = useCallback(
    async (tagId: string) => {
      if (!entityId) return;
      const { table, column } = entityTableMap[entityType];

      await (supabase as any).from(table).delete().eq(column, entityId).eq("tag_id", tagId);
    },
    [entityId, entityType]
  );

  const generateTags = useCallback(
    async (text: string) => {
      if (!text || text.trim().length < 10) {
        setError("Please provide at least 10 characters of text");
        return [];
      }

      setLoading(true);
      setError(null);

      try {
        const { data, error: fnError } = await supabase.functions.invoke("generate-smart-tags", {
          body: {
            text,
            entityType,
            entityId,
            existingTags: tags.map((t) => t.name),
          },
        });

        if (fnError) throw fnError;

        if (data?.tags) {
          setSuggestedTags(data.tags);
          if (entityId) {
            // The edge function associates tags to the entity; refresh the persisted list.
            fetchEntityTags();
          }
          return data.tags as SmartTag[];
        }

        return [];
      } catch (err) {
        console.error("Failed to generate tags:", err);
        setError("Failed to generate tags. Please try again.");
        return [];
      } finally {
        setLoading(false);
      }
    },
    [entityId, entityType, tags, fetchEntityTags]
  );

  const addCustomTag = useCallback(
    async (tagName: string, categoryHint?: string) => {
      if (!tagName || tagName.trim().length < 2) {
        setError("Tag must be at least 2 characters");
        return null;
      }

      setLoading(true);
      setError(null);

      try {
        const { data, error: fnError } = await supabase.functions.invoke("normalize-tag", {
          body: { tagName, categoryHint },
        });

        if (fnError) throw fnError;

        if (data?.tag) {
          const newTag: SmartTag = {
            id: data.tag.id,
            name: data.tag.name,
            category: data.tag.category,
            confidence: 1.0,
            isNew: data.tag.isNew,
            isUserSelected: true,
          };

          await upsertEntityLink(newTag.id, 1.0, true);

          setTags((prev) => (prev.some((t) => t.id === newTag.id) ? prev : [...prev, newTag]));
          return newTag;
        }

        return null;
      } catch (err) {
        console.error("Failed to add tag:", err);
        setError("Failed to add tag. Please try again.");
        return null;
      } finally {
        setLoading(false);
      }
    },
    [upsertEntityLink]
  );

  const acceptTag = useCallback(
    async (tag: SmartTag) => {
      setTags((prev) => (prev.some((t) => t.id === tag.id) ? prev : [...prev, { ...tag, isUserSelected: true }]));
      setSuggestedTags((prev) => prev.filter((t) => t.id !== tag.id));

      try {
        await upsertEntityLink(tag.id, tag.confidence ?? 1.0, true);
      } catch (e) {
        console.error("Failed to persist tag selection:", e);
      }
    },
    [upsertEntityLink]
  );

  const removeTag = useCallback(
    async (tagId: string) => {
      setTags((prev) => prev.filter((t) => t.id !== tagId));

      try {
        await deleteEntityLink(tagId);
      } catch (e) {
        console.error("Failed to remove tag link:", e);
      }
    },
    [deleteEntityLink]
  );

  const saveTags = useCallback(async () => {
    // Persisted on each action; nothing else required.
    return true;
  }, []);

  const searchTags = useCallback(async (query: string): Promise<SmartTag[]> => {
    if (!query || query.length < 2) return [];

    try {
      const { data, error: searchError } = await supabase
        .from("smart_tags")
        .select("id, name, category_id")
        .ilike("name", `%${query}%`)
        .order("usage_count", { ascending: false })
        .limit(10);

      if (searchError) throw searchError;
      if (!data) return [];

      const tagData = data as unknown as Array<{ id: string; name: string; category_id: string | null }>;
      const categoryIds = [...new Set(tagData.map((t) => t.category_id).filter(Boolean))] as string[];
      let categoryMap: Record<string, string> = {};

      if (categoryIds.length > 0) {
        const { data: cats } = await supabase.from("smart_categories").select("id, name").in("id", categoryIds);
        if (cats) {
          const catsData = cats as unknown as Array<{ id: string; name: string }>;
          categoryMap = Object.fromEntries(catsData.map((c) => [c.id, c.name]));
        }
      }

      return tagData.map((tag) => ({
        id: tag.id,
        name: tag.name,
        category: tag.category_id ? categoryMap[tag.category_id] || "Uncategorized" : "Uncategorized",
        confidence: 1.0,
      }));
    } catch (err) {
      console.error("Failed to search tags:", err);
      return [];
    }
  }, []);

  return {
    tags,
    suggestedTags,
    categories,
    loading,
    error,
    setTags,
    fetchCategories,
    fetchEntityTags,
    generateTags,
    addCustomTag,
    acceptTag,
    removeTag,
    saveTags,
    searchTags,
    clearError: () => setError(null),
  };
}
