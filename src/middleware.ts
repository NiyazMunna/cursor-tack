/**
 * ============================================================================
 * NEXT.JS MIDDLEWARE - ROLE-BASED ROUTE PROTECTION
 * ============================================================================
 * 
 * ⚠️ WARNING: This is a POC implementation. DO NOT use in production!
 * 
 * Protects routes based on user roles:
 * - /admin → admin only
 * - /doctor → doctor only
 * - /patient → patient only
 * - /login → public
 * 
 * Flow:
 * 1. Check if route is public → allow access
 * 2. Check if user is authenticated → redirect to login if not
 * 3. Check if user has required role → redirect to role home if not
 * 4. Allow access if all checks pass
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  isPublicRoute,
  isAuthenticated,
  getUserRole,
  getRequiredRoleForRoute,
  getUnauthorizedRedirect,
  getRoleRedirect,
} from '@/lib/auth/middleware-auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Step 1: Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Step 2: Check authentication
  if (!isAuthenticated(request)) {
    // Redirect to login with redirect parameter
    const loginUrl = getUnauthorizedRedirect(request, pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Step 3: Check role-based access
  const requiredRole = getRequiredRoleForRoute(pathname);
  
  if (requiredRole) {
    const userRole = getUserRole(request);
    
    // If user doesn't have required role, redirect to their role home
    if (userRole !== requiredRole) {
      const redirectUrl = userRole ? getRoleRedirect(request, userRole) : '/login';
      return NextResponse.redirect(new URL(redirectUrl, request.url));
    }
  }

  // Step 4: Allow access
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)).*)',
  ],
};
