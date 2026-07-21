import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const adminPassword = process.env.ADMIN_PASSWORD || "";
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build" || process.env.CI === "1";

if (!adminPassword && !isBuildPhase) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("CRITICAL SECURITY ERROR: ADMIN_PASSWORD environment variable is not defined!");
  } else {
    console.warn("WARNING: ADMIN_PASSWORD is not defined. Admin functions will not work. Please configure ADMIN_PASSWORD in your .env.local file.");
  }
}

// Export initialized public client or null
export const supabase = 
  supabaseUrl && supabaseAnonKey 
    ? createClient(supabaseUrl, supabaseAnonKey) 
    : null;

// Export initialized admin client with custom GUC verification headers
export const supabaseAdmin = 
  supabaseUrl && supabaseAnonKey 
    ? createClient(supabaseUrl, supabaseAnonKey, {
        global: {
          headers: {
            "x-admin-password": adminPassword,
          },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      })
    : null;

/**
 * Check if Supabase connection is fully configured in the environment.
 */
export function isSupabaseConfigured(): boolean {
  return !!supabase;
}
