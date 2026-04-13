import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface NewsPost {
  id: string;
  title: string;
  slug: string;
  date: string;
  type: string;
  summary: string | null;
  body: string;
  tags: string[];
  featured_image: string | null;
  author_id: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export const useNewsPosts = (includeUnpublished = false) => {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, [includeUnpublished]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('news_posts')
        .select('*')
        .order('date', { ascending: false });

      if (!includeUnpublished) {
        query = query.eq('is_published', true);
      }

      const { data, error } = await query;

      if (error) throw error;
      setPosts(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { posts, loading, error, refetch: fetchPosts };
};

export const useNewsPost = (slug: string) => {
  const [post, setPost] = useState<NewsPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (slug) {
      fetchPost();
    }
  }, [slug]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('news_posts')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      setPost(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { post, loading, error };
};
