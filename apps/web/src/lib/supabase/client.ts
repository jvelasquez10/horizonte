"use client";

import { createBrowserClient } from "@supabase/ssr";
import { clientEnv } from "@/config/env";

/**
 * Supabase client for Client Components.
 * Uses the publishable key (sb_publishable_...) -- safe to expose in the browser.
 * @supabase/ssr handles the singleton internally -- safe to call multiple times.
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}
