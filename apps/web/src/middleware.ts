import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/** Paths that never require authentication */
const PUBLIC_PATHS = [
  "/",
  "/auth/login",
  "/auth/register",
  "/auth/magic-link",
  "/auth/callback",
  "/privacy",
  "/api/webhooks",
];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  // @supabase/ssr requires this cookie-bridging pattern so RSC can read auth state.
  // Using getUser() (not getSession()) because getSession() does not verify the JWT
  // server-side, which would be insecure in an edge/middleware context.
  // The publishable key (sb_publishable_...) is used here -- it is safe for middleware.
  const supabase = createServerClient(
    process.env["NEXT_PUBLIC_SUPABASE_URL"]!,
    process.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // 1. Allow public paths unconditionally
  const isPublicPath = PUBLIC_PATHS.some((p) => pathname.startsWith(p));
  if (isPublicPath) {
    return response;
  }

  // 2. Redirect unauthenticated users to login
  if (authError ?? !user) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 3. Module-access is checked inside protected layouts (server components + Prisma).
  //    Middleware only validates the session to stay fast (< 50ms target).
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
