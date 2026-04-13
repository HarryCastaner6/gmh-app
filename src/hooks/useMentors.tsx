import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface Mentor {
  id: string;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  mentor_rating: number;
  total_mentees: number;
  verified_at?: string;
  mentor_verification_status: string;
  is_partner?: boolean;
  verification_data?: {
    expertise_areas?: string[];
    company?: string;
    job_title?: string;
    years_of_experience?: number;
    mentorship_approach?: string;
  };
}

interface UseMentorsOptions {
  searchQuery?: string;
  availability?: string;
  expertise?: string[];
  priceRange?: string;
}

export function useMentors(options: UseMentorsOptions = {}) {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetchRequestIdRef = useRef(0);

  useEffect(() => {
    fetchMentors();
  }, [options.searchQuery, options.availability, options.expertise, options.priceRange]);

  const fetchMentors = async () => {
    const requestId = ++fetchRequestIdRef.current;

    try {
      setLoading(true);
      setError(null);

      // Base query for verified mentors only
      const query = supabase
        .from('profiles')
        .select('*')
        .eq('is_mentor', true)
        .eq('mentor_verification_status', 'approved');

      const { data: profilesData, error: profilesError } = await query
        .order('mentor_rating', { ascending: false })
        .limit(100);

      if (requestId !== fetchRequestIdRef.current) {
        return;
      }

      if (profilesError) {
        throw profilesError;
      }

      if (!profilesData || profilesData.length === 0) {
        setMentors([]);
        return;
      }

      // Fetch verification data for each mentor + fallback avatar from founders table
      const mentorsWithVerification = await Promise.all(
        profilesData.map(async (profile) => {
          const { data: verificationData } = await supabase
            .from('mentor_verification_requests')
            .select('expertise_areas, company, job_title, years_of_experience, mentorship_approach')
            .eq('user_id', profile.id)
            .eq('status', 'approved')
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle();

          // Prioritize mentor_avatar_url for directory display, fall back to avatar_url
          const avatarUrl = profile.mentor_avatar_url || profile.avatar_url;

          return {
            ...profile,
            avatar_url: avatarUrl,
            verification_data: verificationData || {
              expertise_areas: [],
              company: undefined,
              job_title: undefined,
              years_of_experience: undefined,
              mentorship_approach: undefined,
            },
          };
        })
      );

      if (requestId !== fetchRequestIdRef.current) {
        return;
      }

      // Apply client-side filters
      let filteredMentors = mentorsWithVerification;

      // Apply search filter - search across name, bio, expertise areas, company, job title
      if (options.searchQuery) {
        const term = options.searchQuery.toLowerCase();
        filteredMentors = filteredMentors.filter((mentor) => {
          if (mentor.full_name?.toLowerCase().includes(term)) return true;
          if (mentor.bio?.toLowerCase().includes(term)) return true;
          if (mentor.verification_data?.company?.toLowerCase().includes(term)) return true;
          if (mentor.verification_data?.job_title?.toLowerCase().includes(term)) return true;
          if (mentor.verification_data?.mentorship_approach?.toLowerCase().includes(term)) return true;
          if (mentor.verification_data?.expertise_areas?.some((area) => area.toLowerCase().includes(term))) return true;

          return false;
        });
      }

      // Filter by expertise if provided
      if (options.expertise && options.expertise.length > 0) {
        filteredMentors = filteredMentors.filter((mentor) =>
          mentor.verification_data?.expertise_areas?.some((area) =>
            options.expertise!.some((exp) =>
              area.toLowerCase().includes(exp.toLowerCase()) ||
              exp.toLowerCase().includes(area.toLowerCase())
            )
          )
        );
      }

      setMentors(filteredMentors);
    } catch (err) {
      if (requestId !== fetchRequestIdRef.current) {
        return;
      }

      setError(err instanceof Error ? err.message : 'Failed to load mentors');
      console.error('Error fetching mentors:', err);
    } finally {
      if (requestId === fetchRequestIdRef.current) {
        setLoading(false);
      }
    }
  };

  return { mentors, loading, error, refetch: fetchMentors };
}
