import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { getStoredUTMParams, lookupChannelId, persistUTMParams } from '@/hooks/useUTMTracking';

interface AnalyticsEvent {
  event_type: string;
  event_data?: Record<string, any>;
  session_id?: string;
  page_url?: string;
  role?: 'mentor' | 'mentee' | 'guest';
  channel_id?: string;
}

// CDP Event Types for FYM
export type CDPEventType = 
  | 'page_view'
  | 'signup_started'
  | 'signup_completed'
  | 'profile_completed'
  | 'application_submitted'
  | 'matched'
  | 'session_booked'
  | 'session_completed'
  | 'rating_submitted'
  | 'churned'
  | 'mentor_match'
  | 'swipe_action'
  | 'user_action'
  | 'circle_joined'
  | 'circle_payment'
  | 'feature_used';

// Get device type
const getDeviceType = (): string => {
  if (typeof window === 'undefined') return 'unknown';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
};

export const useAnalytics = () => {
  const { user } = useAuth();
  const [sessionId] = useState(() => crypto.randomUUID());
  const [userRole, setUserRole] = useState<'mentor' | 'mentee' | 'guest'>('guest');
  const channelIdRef = useRef<string | null>(null);
  const channelLookedUp = useRef(false);

  // Persist UTM params on mount
  useEffect(() => {
    persistUTMParams();
  }, []);

  // Lookup channel ID from stored UTM params
  useEffect(() => {
    const lookupChannel = async () => {
      if (channelLookedUp.current) return;
      channelLookedUp.current = true;
      
      const utmParams = getStoredUTMParams();
      if (utmParams) {
        const channelId = await lookupChannelId(utmParams);
        if (channelId) {
          channelIdRef.current = channelId;
        }
      }
    };
    
    lookupChannel();
  }, []);

  // Fetch user role on mount
  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setUserRole('guest');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('is_mentor')
        .eq('id', user.id)
        .single();

      setUserRole(profile?.is_mentor ? 'mentor' : 'mentee');
    };

    fetchUserRole();
  }, [user]);

  const trackEvent = useCallback(async (event: AnalyticsEvent) => {
    const utmParams = getStoredUTMParams();
    const deviceType = getDeviceType();

    try {
      const eventData = {
        user_id: user?.id || null,
        event_type: event.event_type,
        event_data: {
          ...event.event_data,
          ...(utmParams || {}),
        },
        session_id: event.session_id || sessionId,
        page_url: event.page_url || window.location.pathname,
        role: event.role || userRole,
        device_type: deviceType,
        referrer_url: document.referrer || null,
        channel_id: event.channel_id || channelIdRef.current || null,
      };

      await supabase.from('analytics_events').insert(eventData);
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  }, [user, sessionId, userRole]);

  const trackPageView = useCallback(async (page?: string) => {
    await trackEvent({
      event_type: 'page_view',
      event_data: { page: page || window.location.pathname },
      page_url: page || window.location.pathname,
    });
  }, [trackEvent]);

  const trackUserAction = useCallback(async (action: string, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'user_action',
      event_data: { action, ...data },
    });
  }, [trackEvent]);

  // CDP Event Tracking Methods
  const trackSignupStarted = useCallback(async (data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'signup_started',
      event_data: data,
    });
  }, [trackEvent]);

  const trackSignupCompleted = useCallback(async (data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'signup_completed',
      event_data: data,
    });
  }, [trackEvent]);

  const trackProfileCompleted = useCallback(async (profileType: 'mentor' | 'mentee', data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'profile_completed',
      event_data: { profile_type: profileType, ...data },
      role: profileType,
    });
  }, [trackEvent]);

  const trackMatched = useCallback(async (matchId: string, mentorId: string, menteeId: string, matchScore?: number) => {
    await trackEvent({
      event_type: 'matched',
      event_data: { match_id: matchId, mentor_id: mentorId, mentee_id: menteeId, match_score: matchScore },
    });
  }, [trackEvent]);

  const trackSessionBooked = useCallback(async (sessionId: string, mentorId: string, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'session_booked',
      event_data: { session_id: sessionId, mentor_id: mentorId, ...data },
    });
  }, [trackEvent]);

  const trackSessionCompleted = useCallback(async (sessionId: string, mentorId: string, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'session_completed',
      event_data: { session_id: sessionId, mentor_id: mentorId, ...data },
    });
  }, [trackEvent]);

  const trackRatingSubmitted = useCallback(async (sessionId: string, rating: number, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'rating_submitted',
      event_data: { session_id: sessionId, rating, ...data },
    });
  }, [trackEvent]);

  const trackMentorMatch = useCallback(async (mentorId: string, matchScore: number) => {
    await trackEvent({
      event_type: 'mentor_match',
      event_data: { mentor_id: mentorId, match_score: matchScore },
    });
  }, [trackEvent]);

  const trackSwipeAction = useCallback(async (mentorId: string, direction: 'left' | 'right') => {
    await trackEvent({
      event_type: 'swipe_action',
      event_data: { mentor_id: mentorId, direction },
    });
  }, [trackEvent]);

  const trackCircleJoined = useCallback(async (circleId: string, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'circle_joined',
      event_data: { circle_id: circleId, ...data },
    });
  }, [trackEvent]);

  const trackFeatureUsed = useCallback(async (featureName: string, data?: Record<string, any>) => {
    await trackEvent({
      event_type: 'feature_used',
      event_data: { feature: featureName, ...data },
    });
  }, [trackEvent]);

  return {
    // Core methods
    trackEvent,
    trackPageView,
    trackUserAction,
    // CDP methods
    trackSignupStarted,
    trackSignupCompleted,
    trackProfileCompleted,
    trackMatched,
    trackSessionBooked,
    trackSessionCompleted,
    trackRatingSubmitted,
    trackMentorMatch,
    trackSwipeAction,
    trackCircleJoined,
    trackFeatureUsed,
    // Session info
    sessionId,
    userRole,
  };
};
