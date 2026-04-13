import { supabase } from "@/integrations/supabase/client";

export type FeatureFlag =
  | 'events_directory'
  | 'council_roles'
  | 'circle_pro_purchase'
  | 'founding_membership'
  | 'circle_creation'
  | 'ghl_webhooks';

let flagCache: Record<string, boolean> = {};
let cacheTimestamp = 0;
const CACHE_TTL_MS = 60_000; // 1 minute

export async function loadFeatureFlags(): Promise<Record<string, boolean>> {
  const now = Date.now();
  if (now - cacheTimestamp < CACHE_TTL_MS && Object.keys(flagCache).length > 0) {
    return flagCache;
  }

  const { data, error } = await supabase
    .from('feature_flags')
    .select('flag_key, is_enabled');

  if (error) {
    console.error('Failed to load feature flags:', error);
    return flagCache;
  }

  const flags: Record<string, boolean> = {};
  for (const row of data || []) {
    flags[row.flag_key] = row.is_enabled;
  }
  flagCache = flags;
  cacheTimestamp = now;
  return flags;
}

export async function isFeatureEnabled(flag: FeatureFlag): Promise<boolean> {
  const flags = await loadFeatureFlags();
  return flags[flag] ?? false;
}

export function getCachedFlag(flag: FeatureFlag): boolean {
  return flagCache[flag] ?? false;
}
