// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

import {
  DEFAULT_LOGIN_REDIRECT,
  apiAuthPrefix,
  authRoutes,
  publicRoutes,
  protectedRoutes,
  privateRoutes,
} from "@/routes";

// Middleware
export async function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const pathname = nextUrl.pathname;
  const callbackUrl = encodeURIComponent(nextUrl.pathname + nextUrl.search);


  // 1  Check if route is API auth (allow)
  if (nextUrl.pathname.startsWith(apiAuthPrefix)) return NextResponse.next();

  // 2️ Get JWT token from NextAuth
  const token = await getToken({ req, secret: process.env.AUTH_SECRET });
  const isLoggedIn = !!token;
  const url = req.nextUrl.clone();
  // Route matching helpers
  const matchRoute = (routes: Record<string, { path: string }>, path: string) =>
    Object.values(routes).some(
      (route) => path === route.path || path.startsWith(`${route.path}/`)
    );

  const isPrivate = matchRoute(privateRoutes, pathname);
  const isAuthPage = matchRoute(authRoutes, pathname);
  const isPublic = matchRoute(publicRoutes, pathname);
  const isUnauthorizedPage = pathname.startsWith('/unauthorized');
  const isRoot = pathname === '/';

  const isKnownRoute = isPrivate || isPublic || isAuthPage || isUnauthorizedPage || isRoot;

  // Redirect unknown routes
  if (!isKnownRoute) {
    return NextResponse.redirect(
      new URL(`/unauthorized?message=please_register`, req.url)
    );
  }

  // Root path redirect
  if (isRoot) {
    url.pathname = token ? DEFAULT_LOGIN_REDIRECT : authRoutes.login.path;
    return NextResponse.redirect(url);
  }

  // 3️ If refresh token expired → force logout
  if (isLoggedIn && token?.refreshTokenExpires === 0) {
    if (!pathname.startsWith("/auth/login")) {
      return NextResponse.redirect(new URL(`/auth/login`, nextUrl));
    }
    return NextResponse.next();
  }

  // 4 Redirect logged-in users away from auth pages
  if (isAuthPage && isLoggedIn) {
    return NextResponse.redirect(new URL(DEFAULT_LOGIN_REDIRECT, nextUrl));
  }

  // 5 Redirect unauthenticated users from protected pages
  if (!isLoggedIn && isPrivate) {
    return NextResponse.redirect(
      new URL(`/auth/login?callbackUrl=${callbackUrl}`, nextUrl)
    );
  }

  // 6 Permission check for protected routes
  if (isLoggedIn && Object.keys(protectedRoutes).length > 0) {

    const userPermissions = (token?.permissions as string[]) || [];
    console.log("User token:", token.accessTokenExpires);

    for (const [routePrefix, requiredPermissions] of Object.entries(
      protectedRoutes
    )) {
      if (nextUrl.pathname.startsWith(routePrefix)) {
        const hasPermission = requiredPermissions.every((p) =>
          userPermissions.includes(p)
        );

        if (!hasPermission) {
          return NextResponse.redirect(new URL("/403", nextUrl));
        }
      }
    }
  }

  // 7 All checks passed → continue
  return NextResponse.next();
}

// 8 Apply middleware to all pages except API and static files
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
