import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { getCurrentUser, getListingsByOwner } from '@/lib/store';

interface UserProfile {
  id: string;
  full_name?: string;
  email?: string;
  avatar_url?: string;
  account_type: 'finder' | 'mentor';
  is_mentor: boolean;
  mentor_verification_status?: string;
  membership_type?: string;
  is_founding_member?: boolean;
  is_partner?: boolean;
  is_admin?: boolean;
  has_completed_onboarding?: boolean;
  handle?: string;
  has_website_access?: boolean;
  bio?: string;
  phone?: string;
  city?: string;
  gender?: string;
  company?: string;
  mentor_avatar_url?: string;
  mentor_rating?: number;
  job_title?: string;
}

export function useUserProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const localUser = getCurrentUser();
      if (localUser) {
        const isPro = localUser.role === 'pro';
        const listings = getListingsByOwner(localUser.id);
        setProfile({
          id: localUser.id,
          full_name: localUser.full_name,
          email: localUser.email,
          account_type: isPro ? 'mentor' : 'finder',
          is_mentor: isPro,
          mentor_verification_status: isPro ? 'approved' : undefined,
          has_completed_onboarding: true,
          company: localUser.business_name,
          is_admin: false,
          is_partner: false,
          is_founding_member: false,
          has_website_access: isPro,
          bio: isPro ? `${localUser.business_name} — ${localUser.service_type} services` : undefined,
          job_title: localUser.service_type,
          mentor_rating: listings.length > 0 ? listings[0].rating : undefined,
        });
      }
    } else {
      setProfile(null);
    }
    setLoading(false);
  }, [user]);

  return { profile, loading, refetch: () => {} };
}
