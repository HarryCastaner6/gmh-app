import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Founder {
  id: string;
  name: string;
  title: string;
  quote: string | null;
  full_bio: string | null;
  image_url: string | null;
  background: string | null;
  expertise: string | null;
  display_order: number | null;
  is_active: boolean;
  achievements: string[] | null;
  skills: string[] | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  user_id: string | null;
}

interface UseFoundersOptions {
  searchQuery?: string;
}

export const useFounders = (options: UseFoundersOptions = {}) => {
  const [founders, setFounders] = useState<Founder[]>([]);
  const [allFounders, setAllFounders] = useState<Founder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFounders = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('founders')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      setAllFounders(data || []);
    } catch (err) {
      console.error('Error fetching founders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch founders');
    } finally {
      setLoading(false);
    }
  };

  // Apply client-side search filtering
  useEffect(() => {
    if (!options.searchQuery) {
      setFounders(allFounders);
      return;
    }

    const term = options.searchQuery.toLowerCase();
    const filtered = allFounders.filter(founder => {
      // Search in name
      if (founder.name?.toLowerCase().includes(term)) return true;
      // Search in title
      if (founder.title?.toLowerCase().includes(term)) return true;
      // Search in expertise
      if (founder.expertise?.toLowerCase().includes(term)) return true;
      // Search in background
      if (founder.background?.toLowerCase().includes(term)) return true;
      // Search in full bio
      if (founder.full_bio?.toLowerCase().includes(term)) return true;
      // Search in skills (tags)
      if (founder.skills?.some(skill => skill.toLowerCase().includes(term))) return true;
      // Search in achievements
      if (founder.achievements?.some(achievement => achievement.toLowerCase().includes(term))) return true;
      
      return false;
    });

    setFounders(filtered);
  }, [options.searchQuery, allFounders]);

  useEffect(() => {
    fetchFounders();
  }, []);

  return {
    founders,
    loading,
    error,
    refetch: fetchFounders,
  };
};