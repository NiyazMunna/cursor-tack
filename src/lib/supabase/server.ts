/**
 * Supabase Client for Server Components and Server Actions
 * 
 * This client is used in:
 * - React Server Components
 * - Server Actions
 * - API Routes
 * - Middleware
 * 
 * It uses server-side environment variables and is safe for server-side code.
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
 * Create a Supabase client for use in Server Components and Server Actions
 * 
 * Note: This client does NOT use Supabase Auth. We use mock authentication.
 * The client is configured to not persist sessions or auto-refresh tokens.
 * 
 * In production, you might want to create separate clients with different
 * service role keys for admin operations.
 */
export function createServerSupabase() {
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

/**
 * Get a Supabase client instance for server-side usage
 * 
 * This is a convenience function that creates a new client instance.
 * For better performance, you might want to cache the client instance
 * or use a singleton pattern in production.
 */
export async function getServerSupabase() {
  return createServerSupabase();
}
