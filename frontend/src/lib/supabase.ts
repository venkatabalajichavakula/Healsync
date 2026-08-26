import { createClient } from '@supabase/supabase-js';

// Live Supabase project credentials as robust fallbacks to bypass any build HMR/caching constraints
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jtkfiwbyeovchuospclt.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_RSUj882YT9dLDEGk8AVPPA_LFFpv5Xu';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
