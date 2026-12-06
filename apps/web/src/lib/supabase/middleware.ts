import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/bookings",
  "/account",
  "/support",
  "/admin",
  "/book",
  "/technician",
];

function notFoundRewrite(request: NextRequest) {
  return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
}

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;
  const host = (request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "")
    .split(":")[0]
    .toLowerCase();
  const adminHost = process.env.NEXT_PUBLIC_ADMIN_HOST?.trim().toLowerCase();
  const isAdminSubdomain = Boolean(adminHost && host === adminHost);

  // When a dedicated admin subdomain is configured, strictly separate hosts:
  // 1. User domain must return 404 for all /admin* routes (including /admin/login).
  if (adminHost && !isAdminSubdomain && (pathname === "/admin" || pathname.startsWith("/admin/"))) {
    return notFoundRewrite(request);
  }

  // 2. Admin subdomain only exposes /admin* and /auth/* routes.
  if (isAdminSubdomain) {
    if (pathname === "/") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    if (pathname === "/login") {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    if (!pathname.startsWith("/admin") && !pathname.startsWith("/auth")) {
      return notFoundRewrite(request);
    }
  }

  // Do not protect the dedicated admin login page
  const isProtected =
    PROTECTED_PREFIXES.some((prefix) => pathname.startsWith(prefix)) &&
    pathname !== "/admin/login";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    if (isProtected) {
      const isTryingAdmin = pathname.startsWith("/admin");
      if (isTryingAdmin && !isAdminSubdomain) {
        return notFoundRewrite(request);
      }
      const redirectUrl = new URL(isTryingAdmin ? "/admin/login" : "/login", request.url);
      redirectUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const isTryingAdmin = pathname.startsWith("/admin");
    if (isTryingAdmin && !isAdminSubdomain) {
      return notFoundRewrite(request);
    }
    const redirectUrl = new URL(isTryingAdmin ? "/admin/login" : "/login", request.url);
    if (!isTryingAdmin || pathname !== "/admin") {
      redirectUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}
