import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Testimonial {
  id: string;
  title: string | null;
  text: string;
  author_name: string;
  rating: number;
  is_featured: boolean;
  created_at: string;
}

export function useMentorTestimonials(mentorId: string | undefined) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!mentorId) {
      setLoading(false);
      return;
    }

    const fetchTestimonials = async () => {
      const { data, error } = await supabase
        .from('mentor_testimonials')
        .select('id, title, text, author_name, rating, is_featured, created_at')
        .eq('mentor_id', mentorId)
        .eq('is_approved', true)
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) {
        setTestimonials(data);
      }
      setLoading(false);
    };

    fetchTestimonials();
  }, [mentorId]);

  return { testimonials, loading };
}
