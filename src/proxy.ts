import { NextResponse, type NextRequest } from "next/server";

// Route protection runs at the request layer. This is Next.js 16's renamed
// middleware convention: the file is `proxy.ts` and the function is `proxy`.
//
// Important: the cookie is only a UI gate. It is not signed or verified here,
// so anyone could edit it in the browser. Real authorization always happens
// on the backend, which checks the Bearer token and the user's role on every
// request. The dashboard layouts also check the role from the auth store.

const ROLE_HOME: Record<string, string> = {
  CUSTOMER: "/dashboard/customer",
  TECHNICIAN: "/dashboard/technician",
  ADMIN: "/dashboard/admin",
};

function isRole(value: string | undefined): value is "CUSTOMER" | "TECHNICIAN" | "ADMIN" {
  return value === "CUSTOMER" || value === "TECHNICIAN" || value === "ADMIN";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get("fixitnow_token")?.value;
  const roleCookie = request.cookies.get("fixitnow_role")?.value;
  const role = isRole(roleCookie) ? roleCookie : null;

  // Already signed in? Skip the login/register screens.
  if (pathname.startsWith("/auth/")) {
    if (token && role) {
      return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
    }
    return NextResponse.next();
  }

  // Everything below is a dashboard route.
  if (!token || !role) {
    const loginUrl = new URL("/auth/login", request.url);
    // Remember where the user wanted to go (only the path, never a full URL).
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  // /dashboard has no screen of its own; send the user to their role home.
  if (pathname === "/dashboard" || pathname === "/dashboard/") {
    return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
  }

  // /dashboard/customer/* only for customers, and so on.
  const sectionMatch = /^\/dashboard\/(customer|technician|admin)(\/|$)/.exec(pathname);
  if (sectionMatch) {
    const requiredRole = sectionMatch[1].toUpperCase();
    if (requiredRole !== role) {
      return NextResponse.redirect(new URL(ROLE_HOME[role], request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/auth/:path*"],
};
