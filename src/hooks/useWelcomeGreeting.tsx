import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useUserProfile } from '@/hooks/useUserProfile';

interface WelcomeGreeting {
  greeting: string;
  isFirstLogin: boolean;
  loading: boolean;
}

export function useWelcomeGreeting(): WelcomeGreeting {
  const { user } = useAuth();
  const { profile, refetch } = useUserProfile();
  const [isFirstLogin, setIsFirstLogin] = useState(false);
  const [hasMarkedAsLoggedIn, setHasMarkedAsLoggedIn] = useState(false);

  useEffect(() => {
    const markAsLoggedIn = async () => {
      if (!user || !profile || hasMarkedAsLoggedIn) return;

      // Check if this is the first login
      const hasLoggedInBefore = (profile as any).has_logged_in_before === true;
      
      if (!hasLoggedInBefore) {
        setIsFirstLogin(true);
        
        // Update the database to mark as logged in before
        const { error } = await supabase
          .from('profiles')
          .update({ has_logged_in_before: true })
          .eq('id', user.id);

        if (!error) {
          setHasMarkedAsLoggedIn(true);
          // Refetch profile to update local state
          refetch();
        }
      } else {
        setIsFirstLogin(false);
      }
    };

    markAsLoggedIn();
  }, [user, profile, hasMarkedAsLoggedIn, refetch]);

  // Build greeting based on first login status
  const firstName = profile?.full_name?.split(' ')[0] || '';
  
  let greeting: string;
  if (isFirstLogin) {
    greeting = firstName ? `Welcome, ${firstName}` : 'Welcome';
  } else {
    greeting = firstName ? `Welcome back, ${firstName}` : 'Welcome back';
  }

  return {
    greeting,
    isFirstLogin,
    loading: !profile
  };
}
