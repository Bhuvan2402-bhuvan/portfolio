import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Exclude public auth endpoints (login, logout) from checks
  if (
    pathname === "/admin/login" ||
    pathname === "/api/admin/login" ||
    pathname === "/api/admin/logout"
  ) {
    return NextResponse.next();
  }

  // 2. Intercept and verify admin dashboard and admin API routes
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const token = request.cookies.get("admin_token")?.value;
    const isValid = await verifyToken(token);

    if (!isValid) {
      // Return 401 Unauthorized for API routes
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { success: false, error: "Unauthorized access" },
          { status: 401 }
        );
      }
      
      // Redirect page access to the login screen
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    // 3. Credential Translation:
    // If the token is valid, we rewrite the cookie header to 'admin_token=authenticated'
    // so that we don't have to rewrite validation logic in all 16 existing API route files.
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("cookie", "admin_token=authenticated");

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
