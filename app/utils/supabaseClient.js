import { createClient } from "@supabase/supabase-js";

let supabaseInstance = null;

/**
 * Returns a cached, single instance of the Supabase client for browser-side contexts.
 * This explicitly prevents the "Multiple GoTrueClient instances detected" warning.
 */
export const getSupabaseClient = () => {
  // Always safely look up existing browser contexts
  if (typeof window === "undefined") {
    return createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }

  // Create the instance exactly once if it doesn't exist yet
  if (!supabaseInstance) {
    supabaseInstance = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      }
    );
  }

  return supabaseInstance;
};