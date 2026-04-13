import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string;
  is_default: boolean;
  created_at: string;
}

export const useNewsCategories = () => {
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('news_categories')
        .select('*')
        .order('is_default', { ascending: false })
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const addCategory = async (name: string, color?: string) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
    
    const { data, error } = await supabase
      .from('news_categories')
      .insert({ name, slug, color: color || '#6366f1' })
      .select()
      .single();

    if (error) throw error;
    
    setCategories(prev => [...prev, data]);
    return data;
  };

  const deleteCategory = async (id: string) => {
    const { error } = await supabase
      .from('news_categories')
      .delete()
      .eq('id', id)
      .eq('is_default', false); // Can't delete defaults

    if (error) throw error;
    setCategories(prev => prev.filter(c => c.id !== id));
  };

  return { categories, loading, error, refetch: fetchCategories, addCategory, deleteCategory };
};
