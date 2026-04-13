import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// GMH uses its own Supabase project — configure these in your .env file
// VITE_SUPABASE_URL=https://your-gmh-project.supabase.co
// VITE_SUPABASE_ANON_KEY=your-anon-key
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://placeholder-gmh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-key";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
