/**
 * Supabase Client for Client Components
 * 
 * This client is used in React Client Components (components with 'use client').
 * It uses the browser's environment variables and is safe to use in client-side code.
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    'Supabase credentials not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.'
  );
}

/**
 * Create a Supabase client for use in Client Components
 * 
 * Note: This client does NOT use Supabase Auth. We use mock authentication.
 * The client is configured to not persist sessions or auto-refresh tokens.
 */
export function createClientSupabase() {
  return createClient(
    supabaseUrl || 'https://placeholder.supabase.co',
    supabaseAnonKey || 'placeholder-key',
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }
  );
}

// Export a singleton instance for convenience
export const supabase = createClientSupabase();
