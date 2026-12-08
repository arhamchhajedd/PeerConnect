/**
 * Browser Supabase client factory for Client Components.
 */

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

import { getSupabasePublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Creates a Supabase client for use in Client Components (`"use client"`).
 * Uses only the public URL and publishable key; RLS enforces all data access.
 */
export function createClient(): SupabaseClient<Database> {
  const { url, publishableKey } = getSupabasePublicEnv();
  return createBrowserClient<Database>(url, publishableKey);
}
