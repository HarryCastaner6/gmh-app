import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface MatchScore {
  mentor_id: string;
  overall_score: number;
  personality_score: number;
  communication_score: number;
  learning_score: number;
  expertise_score: number;
  availability_score: number;
  dei_score: number;
  soft_skills_score: number;
  score_factors: any;
  mentor_profile?: any;
}

interface EnhancedMentor {
  id: string;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  mentor_rating: number;
  total_mentees: number;
  verification_data?: {
    expertise_areas?: string[];
    company?: string;
    job_title?: string;
    years_of_experience?: number;
  };
  match_score?: MatchScore;
}

interface UseEnhancedMatchingOptions {
  limit?: number;
  algorithmVersion?: 'v1_basic' | 'v2_enhanced' | 'v3_experimental';
}

export function useEnhancedMatching(options: UseEnhancedMatchingOptions = {}) {
  const [mentors, setMentors] = useState<EnhancedMentor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const { limit = 20, algorithmVersion = 'v2_enhanced' } = options;

  useEffect(() => {
    if (user) {
      fetchEnhancedMatches();
    }
  }, [user, algorithmVersion]);

  const fetchEnhancedMatches = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      // First, ensure we have match scores calculated
      await calculateMatchScores();

      // First get match scores
      const { data: matchScores, error: scoresError } = await supabase
        .from('mentor_match_scores')
        .select('*')
        .eq('user_id', user.id)
        .eq('algorithm_version', algorithmVersion)
        .order('overall_score', { ascending: false })
        .limit(limit);

      if (scoresError) throw scoresError;

      if (!matchScores || matchScores.length === 0) {
        setMentors([]);
        return;
      }

      // Get mentor profiles
      const mentorIds = matchScores.map(score => score.mentor_id);
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, bio, avatar_url, mentor_rating, total_mentees')
        .in('id', mentorIds);

      if (profilesError) throw profilesError;

      // Get verification data for each mentor
      const { data: verificationData } = await supabase
        .from('mentor_verification_requests')
        .select('user_id, expertise_areas, company, job_title, years_of_experience')
        .in('user_id', mentorIds)
        .eq('status', 'approved');

      // Combine the data
      const enhancedMentors: EnhancedMentor[] = matchScores
        .filter(score => profiles?.find(p => p.id === score.mentor_id)) // Only include profiles that exist
        .map(score => {
          const profile = profiles?.find(p => p.id === score.mentor_id);
          const verification = verificationData?.find(v => v.user_id === score.mentor_id);
          
          return {
            id: score.mentor_id,
            full_name: profile?.full_name || '',
            bio: profile?.bio,
            avatar_url: profile?.avatar_url,
            mentor_rating: profile?.mentor_rating || 0,
            total_mentees: profile?.total_mentees || 0,
            verification_data: verification ? {
              expertise_areas: verification.expertise_areas,
              company: verification.company,
              job_title: verification.job_title,
              years_of_experience: verification.years_of_experience,
            } : undefined,
            match_score: {
              mentor_id: score.mentor_id,
              overall_score: score.overall_score,
              personality_score: score.personality_score,
              communication_score: score.communication_score,
              learning_score: score.learning_score,
              expertise_score: score.expertise_score,
              availability_score: score.availability_score,
              dei_score: score.dei_score,
              soft_skills_score: score.soft_skills_score,
              score_factors: score.score_factors,
            }
          };
        });

      setMentors(enhancedMentors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load enhanced matches');
      console.error('Error fetching enhanced matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateMatchScores = async () => {
    if (!user) return;

    try {
      // Call the match calculation edge function
      const { error } = await supabase.functions.invoke('calculate-match-scores', {
        body: { 
          user_id: user.id,
          algorithm_version: algorithmVersion
        }
      });

      if (error) {
        console.error('Error calculating match scores:', error);
        // Don't throw here, as we can still show basic mentor info
      }
    } catch (error) {
      console.error('Error calling match calculation function:', error);
      // Don't throw here, continue with existing data
    }
  };

  const recordSwipeFeedback = async (mentorId: string, direction: 'left' | 'right') => {
    if (!user) return;

    try {
      const matchScore = mentors.find(m => m.id === mentorId)?.match_score;
      
      await supabase.from('match_feedback').insert({
        user_id: user.id,
        mentor_id: mentorId,
        match_score_id: matchScore ? matchScore.mentor_id : null, // This should be the actual ID
        feedback_type: 'swipe',
        feedback_value: direction === 'right' ? 1 : 0,
      });
    } catch (error) {
      console.error('Error recording swipe feedback:', error);
    }
  };

  return {
    mentors,
    loading,
    error,
    refetch: fetchEnhancedMatches,
    recordSwipeFeedback,
  };
}