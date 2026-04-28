import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = () =>
  new TextEncoder().encode(
    process.env.JWT_SECRET || "zwm-fallback-secret-minimum-32-chars!!"
  );

const ROLE_HOME: Record<string, string> = {
  donor: "/donor-dashboard",
  collector: "/collector-dashboard",
  driver: "/driver-dashboard",
};

// Routes that require a specific role
const ROLE_ROUTES: Record<string, string> = {
  "/donor-dashboard": "donor",
  "/collector-dashboard": "collector",
  "/driver-dashboard": "driver",
};

const PROTECTED = ["/dashboard", "/donor-dashboard", "/collector-dashboard", "/driver-dashboard"];
const AUTH_ONLY = ["/auth"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("auth_token")?.value;

  let user: { userId: string; role: string } | null = null;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET());
      user = payload as { userId: string; role: string };
    } catch {
      // Invalid/expired token — clear cookie and treat as unauthenticated
      const res = NextResponse.redirect(new URL("/auth", req.url));
      res.cookies.delete("auth_token");
      return res;
    }
  }

  // Authenticated users visiting /auth → send to their dashboard
  if (AUTH_ONLY.some((r) => pathname.startsWith(r)) && user) {
    return NextResponse.redirect(
      new URL(ROLE_HOME[user.role] || "/dashboard", req.url)
    );
  }

  // Protected routes require authentication
  const isProtected = PROTECTED.some((r) => pathname.startsWith(r));
  if (isProtected) {
    if (!user) {
      const loginUrl = new URL("/auth", req.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check role-specific access
    const matchedRoute = Object.keys(ROLE_ROUTES).find((r) =>
      pathname.startsWith(r)
    );
    if (matchedRoute && ROLE_ROUTES[matchedRoute] !== user.role) {
      // Wrong role → redirect to their own dashboard
      return NextResponse.redirect(
        new URL(ROLE_HOME[user.role] || "/dashboard", req.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/donor-dashboard/:path*",
    "/collector-dashboard/:path*",
    "/driver-dashboard/:path*",
    "/auth/:path*",
  ],
};
