import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { serverEnv } from "@/config/env";

/**
 * Supabase client for Server Components, Server Actions, and Route Handlers.
 * Uses the publishable key (sb_publishable_...) -- safe for server-side rendering.
 * Must be called inside a request context -- reads cookies dynamically.
 */
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();

  return createServerClient(
    serverEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Ignored in Server Components (read-only context).
            // The middleware handles session cookie refresh.
          }
        },
      },
    }
  );
}

/**
 * Supabase admin client using the secret key (sb_secret_...).
 * SECURITY REVIEW NEEDED: bypasses RLS -- only use for trusted server-side operations.
 * Never return raw admin-client data to client components unfiltered.
 * Never call this from a Client Component or expose the key in any response.
 */
export function createSupabaseAdminClient() {
  // Dynamic import avoids accidentally bundling the secret key client-side
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { createClient } = require("@supabase/supabase-js");
  return createClient(
    serverEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SECRET_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}
