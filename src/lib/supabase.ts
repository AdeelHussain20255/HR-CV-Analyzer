import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper for server-side auth (SSR)
export const createClientSSR = () => {
  // In a real implementation with @supabase/ssr, you'd use createServerClient here
  return createClient(supabaseUrl, supabaseAnonKey);
};
