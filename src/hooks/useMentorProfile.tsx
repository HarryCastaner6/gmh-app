import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { getDemoMentorData, DemoMentorData } from '@/utils/createDemoMentor';

interface MentorProfile {
  id: string;
  full_name: string;
  email: string;
  bio?: string;
  country?: string;
  city?: string;
  state?: string;
  avatar_url?: string;
  mentor_avatar_url?: string;
  mentor_rating: number;
  total_mentees: number;
  verified_at?: string;
  mentor_verification_status: string;
  is_mentor: boolean;
  created_at: string;
  approved_website_url?: string;
  has_website_access?: boolean;
  is_partner?: boolean;
  availability_status?: string;
  time_zone?: string;
  response_time?: string;
  identity_verified?: boolean;
  identity_verified_at?: string;
  identity_verification_method?: string;
}

interface MentorProfileData extends MentorProfile {
  verification_data?: {
    expertise_areas?: string[];
    company?: string;
    job_title?: string;
    years_of_experience?: number;
    mentorship_approach?: string;
    availability?: string;
    linkedin_url?: string;
    instagram_url?: string;
    facebook_url?: string;
    twitter_url?: string;
    why_mentor?: string;
    achievements?: string;
    certifications?: string;
    // New ethical profile fields
    intention_statement?: string;
    working_agreement?: string[];
    style_tags?: string[];
    hold_space_text?: string;
    fit_best_for?: string[];
    fit_not_ideal_for?: string[];
    first_session_expectations?: string[];
    formats_available?: string[];
    time_zone?: string;
    response_time?: string;
    messaging_between_sessions?: boolean;
    communication_window?: string;
    mentored_count?: number;
    banner_image?: string;
    avatar_display_size?: number;
    professional_experience?: string;
  };
}

export function useMentorProfile(username: string) {
  const [profile, setProfile] = useState<MentorProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (username) {
      fetchMentorProfile();
    }
  }, [username]);

  const fetchMentorProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check if this is a demo/showcase profile
      if (username === 'showcase-mentor' || username === 'sarah-chen') {
        const demoData = getDemoMentorData();
        setProfile(demoData);
        return;
      }

      // Convert username to searchable name format for name-based lookups
      const searchName = username.replace(/-/g, ' ');
      
      // Check if username is a UUID (mentor ID lookup)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(username);
      // Check if username looks like a handle (e.g. u_287591cb8c45)
      const isHandle = /^u_[a-z0-9]+$/i.test(username);
      
      let profileData = null;
      let profileError = null;

      if (isUUID) {
        // Direct ID lookup
        const result = await supabase
          .from('profiles')
          .select('*, approved_website_url, availability_status, identity_verified, identity_verified_at, identity_verification_method')
          .eq('id', username)
          .eq('is_mentor', true)
          .maybeSingle();
        
        profileData = result.data;
        profileError = result.error;
      } else if (isHandle) {
        // Handle-based lookup
        const result = await supabase
          .from('profiles')
          .select('*, approved_website_url, availability_status, identity_verified, identity_verified_at, identity_verification_method')
          .eq('handle', username)
          .maybeSingle();
        
        profileData = result.data;
        profileError = result.error;
      } else {
        // First try handle lookup (custom handles like "harry-c")
        const handleResult = await supabase
          .from('profiles')
          .select('*, approved_website_url, availability_status, identity_verified, identity_verified_at, identity_verification_method')
          .eq('handle', username)
          .maybeSingle();
        
        if (handleResult.data) {
          profileData = handleResult.data;
          profileError = handleResult.error;
        } else {
          // Try name match - fetch all matches and pick the best one
          const result = await supabase
            .from('profiles')
            .select('*, approved_website_url, availability_status, identity_verified, identity_verified_at, identity_verification_method')
            .ilike('full_name', searchName)
            .or('is_mentor.eq.true,is_partner.eq.true')
            .limit(10);
          
          profileError = result.error;
          
          if (result.data && result.data.length > 0) {
            // Pick the profile with the most complete data
            profileData = result.data.reduce((best: any, current: any) => {
              const score = (p: any) => {
                let s = 0;
                if (p.bio) s += 3;
                if (p.avatar_url) s += 2;
                if (p.mentor_avatar_url) s += 2;
                if (p.is_mentor) s += 2;
                if (p.is_partner) s += 1;
                if (p.email) s += 1;
                return s;
              };
              return score(current) > score(best) ? current : best;
            }, result.data[0]);
          } else {
            profileData = null;
          }

          // If not found, try fuzzy match by removing middle initials/periods
          if (!profileData && !profileError) {
            const fuzzyName = searchName.replace(/\s+\w\.\s*/g, ' ').replace(/\s+/g, ' ').trim();
            if (fuzzyName !== searchName) {
              const fuzzyResult = await supabase
                .from('profiles')
                .select('*, approved_website_url, availability_status, identity_verified, identity_verified_at, identity_verification_method')
                .ilike('full_name', fuzzyName)
                .or('is_mentor.eq.true,is_partner.eq.true')
                .limit(10);
              
              profileError = fuzzyResult.error;
              
              if (fuzzyResult.data && fuzzyResult.data.length > 0) {
                profileData = fuzzyResult.data.reduce((best: any, current: any) => {
                  const score = (p: any) => {
                    let s = 0;
                    if (p.bio) s += 3;
                    if (p.avatar_url) s += 2;
                    if (p.mentor_avatar_url) s += 2;
                    if (p.is_mentor) s += 2;
                    if (p.is_partner) s += 1;
                    return s;
                  };
                  return score(current) > score(best) ? current : best;
                }, fuzzyResult.data[0]);
              }
            }
          }
        }
      }

      if (profileError) {
        console.error('Profile query error:', profileError);
      }

      if (!profileData) {
        // If not found in profiles, try founders table
        const { data: founderData, error: founderError } = await supabase
          .from('founders')
          .select('*')
          .ilike('name', searchName)
          .maybeSingle();

        if (founderError) {
          console.error('Founder query error:', founderError);
        }

        if (!founderData) {
          // Profile not found - throw error instead of returning random profile
          throw new Error('Profile not found');
        } else {
          // Convert founder data to profile format
          setProfile({
            id: founderData.id,
            full_name: founderData.name,
            email: founderData.user_id ? '' : 'contact@getmyselfhelp.com', // Default email for founders
            bio: founderData.full_bio || founderData.background,
            avatar_url: founderData.image_url,
            mentor_rating: 5.0, // Default high rating for founders
            total_mentees: 0, // Founders don't have mentees count
            verified_at: founderData.created_at,
            mentor_verification_status: 'approved',
            is_mentor: false, // Mark as founder, not mentor
            created_at: founderData.created_at,
            is_partner: true,
            availability_status: 'available', // Default for founders
            verification_data: {
              expertise_areas: founderData.skills || [],
              company: 'Get Myself Help',
              job_title: founderData.title,
              years_of_experience: 10, // Default for founders
              mentorship_approach: founderData.quote || '',
              availability: 'Flexible',
              linkedin_url: founderData.linkedin_url,
              instagram_url: founderData.instagram_url,
              facebook_url: founderData.facebook_url,
              twitter_url: founderData.twitter_url,
              why_mentor: founderData.background || '',
              achievements: founderData.achievements?.join(', ') || '',
              certifications: ''
            }
          });
        }
      } else {
        // Get additional verification data for regular mentors (include pending to show their entered info)
        let { data: verificationData } = await supabase
          .from('mentor_verification_requests')
          .select('expertise_areas, company, job_title, years_of_experience, mentorship_approach, availability, linkedin_url, why_mentor, achievements, certifications, intention_statement, working_agreement, style_tags, hold_space_text, fit_best_for, fit_not_ideal_for, first_session_expectations, formats_available, time_zone, response_time, messaging_between_sessions, communication_window, mentored_count, banner_image, professional_experience, avatar_display_size, video_intro_url')
          .eq('user_id', profileData.id)
          .in('status', ['approved', 'pending', 'draft'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        // If no verification data found, check other profiles with the same name
        if (!verificationData && profileData.full_name) {
          const { data: altProfiles } = await supabase
            .from('profiles')
            .select('id')
            .ilike('full_name', profileData.full_name)
            .neq('id', profileData.id)
            .limit(5);
          
          if (altProfiles && altProfiles.length > 0) {
            const altIds = altProfiles.map((p: any) => p.id);
            const { data: altVerification } = await supabase
              .from('mentor_verification_requests')
              .select('expertise_areas, company, job_title, years_of_experience, mentorship_approach, availability, linkedin_url, why_mentor, achievements, certifications, intention_statement, working_agreement, style_tags, hold_space_text, fit_best_for, fit_not_ideal_for, first_session_expectations, formats_available, time_zone, response_time, messaging_between_sessions, communication_window, mentored_count, banner_image, professional_experience, avatar_display_size, video_intro_url')
              .in('user_id', altIds)
              .in('status', ['approved', 'pending', 'draft'])
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();
            
            if (altVerification) {
              verificationData = altVerification;
            }

            // Also check if alt profile has a better avatar/banner
            if (!profileData.avatar_url) {
              const { data: altWithAvatar } = await supabase
                .from('profiles')
                .select('avatar_url, mentor_avatar_url')
                .ilike('full_name', profileData.full_name)
                .neq('id', profileData.id)
                .not('avatar_url', 'is', null)
                .limit(1)
                .maybeSingle();
              
              if (altWithAvatar) {
                profileData.avatar_url = altWithAvatar.mentor_avatar_url || altWithAvatar.avatar_url;
              }
            }
          }
        }

        // Use the profile's own avatar - no fallback to founders table
        let avatarUrl = profileData.mentor_avatar_url || profileData.avatar_url;

        setProfile({
          ...profileData,
          avatar_url: avatarUrl,
          verification_data: verificationData || {}
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load profile');
      console.error('Error fetching profile:', err);
    } finally {
      setLoading(false);
    }
  };

  return { profile, loading, error, refetch: fetchMentorProfile };
}