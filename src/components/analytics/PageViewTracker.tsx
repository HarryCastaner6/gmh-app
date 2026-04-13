import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useUTMTracking } from '@/hooks/useUTMTracking';

/**
 * PageViewTracker - Automatically tracks page views across the platform
 * Place this component once at the app root level (inside Router)
 */
export const PageViewTracker = () => {
  const location = useLocation();
  const { trackPageView } = useAnalytics();
  const { getUTMParams } = useUTMTracking();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    // Avoid duplicate tracking for same path
    if (lastTrackedPath.current === location.pathname) return;
    lastTrackedPath.current = location.pathname;
    
    // Get UTM params for attribution
    const utmParams = getUTMParams();
    
    // Track page view with context
    trackPageView(location.pathname);
    
    // Log for debugging
    if (process.env.NODE_ENV === 'development') {
      console.log('[FYM Analytics] Page view:', location.pathname, utmParams ? `(attributed: ${utmParams.utm_source})` : '');
    }
  }, [location.pathname, trackPageView, getUTMParams]);

  return null;
};
