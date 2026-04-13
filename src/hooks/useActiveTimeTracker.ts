import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const SYNC_INTERVAL_MS = 5 * 60 * 1000; // Sync every 5 minutes
const IDLE_TIMEOUT_MS = 2 * 60 * 1000;  // 2 min without activity = idle
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const;

/**
 * Tracks active time on the platform and syncs to DB.
 * 1 hour of active time = 1 World Impact Point (WIP).
 */
export function useActiveTimeTracker() {
  const { user } = useAuth();
  const activeSecondsRef = useRef(0);
  const lastActivityRef = useRef(Date.now());
  const isActiveRef = useRef(true);
  const tabVisibleRef = useRef(!document.hidden);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const syncToServer = useCallback(async () => {
    if (!user) return;

    const seconds = activeSecondsRef.current;
    if (seconds < 30) return; // Don't sync less than 30s

    const minutes = Math.floor(seconds / 60);
    if (minutes <= 0) return;

    // Deduct synced seconds
    activeSecondsRef.current = seconds - minutes * 60;

    try {
      await supabase.rpc('record_active_time', { p_minutes: minutes } as any);
    } catch (err) {
      // Restore on failure so we don't lose time
      activeSecondsRef.current += minutes * 60;
      console.error('Failed to sync active time:', err);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const onActivity = () => {
      lastActivityRef.current = Date.now();
      if (tabVisibleRef.current) {
        isActiveRef.current = true;
      }
    };

    // Pause when tab is hidden, allow resume when visible
    const onVisibilityChange = () => {
      if (document.hidden) {
        tabVisibleRef.current = false;
        isActiveRef.current = false;
      } else {
        tabVisibleRef.current = true;
        // Don't auto-resume; require a fresh activity event
      }
    };

    // Extra safeguard for window focus/blur
    const onBlur = () => {
      tabVisibleRef.current = false;
      isActiveRef.current = false;
    };
    const onFocus = () => {
      tabVisibleRef.current = true;
    };

    // Count active seconds every second
    tickIntervalRef.current = setInterval(() => {
      const idle = Date.now() - lastActivityRef.current > IDLE_TIMEOUT_MS;
      if (idle) {
        isActiveRef.current = false;
      }
      if (isActiveRef.current && tabVisibleRef.current) {
        activeSecondsRef.current += 1;
      }
    }, 1000);

    // Sync to server periodically
    syncIntervalRef.current = setInterval(syncToServer, SYNC_INTERVAL_MS);

    // Listen for user activity
    ACTIVITY_EVENTS.forEach((evt) => window.addEventListener(evt, onActivity, { passive: true }));
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);

    // Sync on page unload
    const onBeforeUnload = () => {
      const seconds = activeSecondsRef.current;
      const minutes = Math.floor(seconds / 60);
      if (minutes > 0 && user) {
        // Use sendBeacon for reliability on page close
        const url = `https://uykemckvzljosmkvcmvd.supabase.co/rest/v1/rpc/record_active_time`;
        const body = JSON.stringify({ p_minutes: minutes });
        navigator.sendBeacon(
          url + `?apikey=${encodeURIComponent('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV5a2VtY2t2emxqb3Nta3ZjbXZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQxNTQzNjEsImV4cCI6MjA2OTczMDM2MX0.V8gSuw3nq9pZr5uHPfLZQ6sO-QcD9fqZKZ9M2cl8a7E')}`,
          new Blob([body], { type: 'application/json' })
        );
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      ACTIVITY_EVENTS.forEach((evt) => window.removeEventListener(evt, onActivity));
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('beforeunload', onBeforeUnload);
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
      // Final sync on unmount
      syncToServer();
    };
  }, [user, syncToServer]);
}
