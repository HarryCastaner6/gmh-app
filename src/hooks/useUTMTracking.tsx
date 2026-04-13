import { useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

const UTM_STORAGE_KEY = 'fym_utm_params';
const UTM_EXPIRY_DAYS = 30;

interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  referrer?: string;
  landing_page?: string;
  timestamp?: string;
}

// Store UTM params in localStorage with expiry
export const persistUTMParams = (): UTMParams | null => {
  if (typeof window === 'undefined') return null;
  
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  const utmMedium = params.get('utm_medium');
  const utmCampaign = params.get('utm_campaign');
  const utmTerm = params.get('utm_term');
  const utmContent = params.get('utm_content');
  
  // Only persist if we have at least one UTM param
  if (utmSource || utmMedium || utmCampaign) {
    const utmData: UTMParams = {
      utm_source: utmSource || undefined,
      utm_medium: utmMedium || undefined,
      utm_campaign: utmCampaign || undefined,
      utm_term: utmTerm || undefined,
      utm_content: utmContent || undefined,
      referrer: document.referrer || undefined,
      landing_page: window.location.pathname,
      timestamp: new Date().toISOString(),
    };
    
    localStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utmData));
    return utmData;
  }
  
  return null;
};

// Get stored UTM params (with expiry check)
export const getStoredUTMParams = (): UTMParams | null => {
  if (typeof window === 'undefined') return null;
  
  try {
    const stored = localStorage.getItem(UTM_STORAGE_KEY);
    if (!stored) return null;
    
    const data: UTMParams = JSON.parse(stored);
    
    // Check expiry
    if (data.timestamp) {
      const storedDate = new Date(data.timestamp);
      const now = new Date();
      const diffDays = (now.getTime() - storedDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (diffDays > UTM_EXPIRY_DAYS) {
        localStorage.removeItem(UTM_STORAGE_KEY);
        return null;
      }
    }
    
    return data;
  } catch {
    return null;
  }
};

// Clear UTM params (e.g., after conversion)
export const clearUTMParams = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(UTM_STORAGE_KEY);
  }
};

// Lookup channel_id from channels table based on UTM params
export const lookupChannelId = async (utmParams: UTMParams): Promise<string | null> => {
  if (!utmParams.utm_source) return null;
  
  try {
    const { data, error } = await supabase
      .from('channels')
      .select('id')
      .eq('utm_source', utmParams.utm_source)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();
    
    if (error || !data) return null;
    return data.id;
  } catch {
    return null;
  }
};

// Hook to auto-persist UTM params on page load
export const useUTMTracking = () => {
  useEffect(() => {
    // Persist UTM params if present in URL
    const newParams = persistUTMParams();
    
    if (newParams) {
      console.log('[FYM Analytics] UTM params captured:', newParams);
    }
  }, []);
  
  const getUTMParams = useCallback((): UTMParams | null => {
    // First check URL for fresh params
    const params = new URLSearchParams(window.location.search);
    if (params.get('utm_source')) {
      return persistUTMParams();
    }
    // Fall back to stored params
    return getStoredUTMParams();
  }, []);
  
  const getChannelId = useCallback(async (): Promise<string | null> => {
    const utmParams = getUTMParams();
    if (!utmParams) return null;
    return lookupChannelId(utmParams);
  }, [getUTMParams]);
  
  return {
    getUTMParams,
    getChannelId,
    clearUTMParams,
  };
};
