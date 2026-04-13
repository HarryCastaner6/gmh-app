import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

// IP geolocation helper (client-safe). Some providers block browser requests via CORS,
// so we try a couple of public endpoints and gracefully fall back to null.
const getLocationData = async (ip: string) => {
  const providers: Array<() => Promise<any>> = [
    // Provider 1: ipwho.is (generally CORS-friendly)
    async () => {
      const r = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`);
      if (!r.ok) throw new Error(`ipwho.is failed: ${r.status}`);
      const data = await r.json();
      if (!data?.success) throw new Error('ipwho.is response not successful');
      return {
        country: data.country,
        region: data.region,
        city: data.city,
        timezone: data.timezone?.id,
        isp: data.connection?.isp,
      };
    },

    // Provider 2: ipapi.co (may fail CORS on some domains/adblockers)
    async () => {
      const r = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`);
      if (!r.ok) throw new Error(`ipapi.co failed: ${r.status}`);
      const data = await r.json();
      return {
        country: data.country_name,
        region: data.region,
        city: data.city,
        timezone: data.timezone,
        isp: data.org,
      };
    },
  ];

  for (const provider of providers) {
    try {
      const mapped = await provider();
      if (mapped?.country || mapped?.city || mapped?.region) return mapped;
    } catch (error) {
      console.warn('IP location lookup failed, trying next provider:', error);
    }
  }

  return null;
};

// Get client's IP address using a free service
const getClientIP = async (): Promise<string | null> => {
  try {
    // Using ipify.org which is free and reliable
    const response = await fetch('https://api.ipify.org?format=json');
    if (response.ok) {
      const data = await response.json();
      return data.ip;
    }
  } catch (error) {
    console.error('Error fetching IP:', error);
  }
  return null;
};

export const useIPTracking = () => {
  
  const trackVisit = async (userId?: string, isLogin = false) => {
    try {
      const ip = await getClientIP();
      if (!ip) return;

      const locationData = await getLocationData(ip);
      const userAgent = navigator.userAgent;
      const pageUrl = window.location.href;
      const sessionId = `session_${Date.now()}_${Math.random()}`;

      const trackingData: any = {
        ip_address: ip,
        location_data: locationData,
        user_agent: userAgent,
        page_url: pageUrl,
        session_id: sessionId,
        visit_time: new Date().toISOString()
      };

      if (userId) {
        trackingData.user_id = userId;
        if (isLogin) {
          trackingData.login_time = new Date().toISOString();
        }
      }

      const { error } = await supabase
        .from('ip_tracking')
        .insert([trackingData]);

      if (error) {
        console.error('Error tracking IP:', error);
      }
    } catch (error) {
      console.error('Error in trackVisit:', error);
    }
  };

  const trackLogin = async (userId: string) => {
    await trackVisit(userId, true);
  };

  const trackPageVisit = async (userId?: string) => {
    await trackVisit(userId, false);
  };

  // Auto-track page visits
  useEffect(() => {
    trackPageVisit();
  }, []);

  return {
    trackLogin,
    trackPageVisit,
    trackVisit
  };
};