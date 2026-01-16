/**
 * ============================================================================
 * MIDDLEWARE AUTHENTICATION HELPERS - POC ONLY
 * ============================================================================
 * 
 * ⚠️ WARNING: This is a POC implementation. DO NOT use in production!
 * 
 * Helper functions for Next.js middleware to validate sessions server-side.
 * Since middleware runs on the server, we use cookies instead of localStorage.
 */

import { NextRequest } from 'next/server';
import { Role } from '@/types/database.types';
import { User, AuthSession } from '@/types/auth.types';

const SESSION_COOKIE_NAME = 'que_session';

/**
 * Get session from request cookies
 * POC ONLY: Reads session from cookie (set by client-side auth)
 */
export function getSessionFromRequest(request: NextRequest): AuthSession | null {
  try {
    const sessionCookie = request.cookies.get(SESSION_COOKIE_NAME);
    
    if (!sessionCookie || !sessionCookie.value) {
      return null;
    }
    
    const session: AuthSession = JSON.parse(sessionCookie.value);
    
    // Check expiration
    if (session.expiresAt < Date.now()) {
      return null;
    }
    
    return session;
  } catch (error) {
    console.error('[POC] Error reading session from cookie:', error);
    return null;
  }
}

/**
 * Get current user from request
 */
export function getUserFromRequest(request: NextRequest): User | null {
  const session = getSessionFromRequest(request);
  return session?.user || null;
}

/**
 * Check if user has required role
 */
export function hasRequiredRole(request: NextRequest, requiredRole: Role): boolean {
  const user = getUserFromRequest(request);
  return user?.role === requiredRole;
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(request: NextRequest): boolean {
  return getSessionFromRequest(request) !== null;
}

/**
 * Get user role from request
 */
export function getUserRole(request: NextRequest): Role | null {
  const user = getUserFromRequest(request);
  return user?.role || null;
}

/**
 * Check if route is public (no auth required)
 */
export function isPublicRoute(pathname: string): boolean {
  const publicRoutes = ['/login', '/'];
  return publicRoutes.some((route) => pathname === route || pathname.startsWith(route));
}

/**
 * Check if route requires specific role
 */
export function getRequiredRoleForRoute(pathname: string): Role | null {
  if (pathname.startsWith('/admin')) {
    return 'admin';
  }
  if (pathname.startsWith('/doctor')) {
    return 'doctor';
  }
  if (pathname.startsWith('/patient')) {
    return 'patient';
  }
  return null;
}

/**
 * Get redirect URL for unauthorized access
 */
export function getUnauthorizedRedirect(request: NextRequest, pathname: string): string {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('redirect', pathname);
  return loginUrl.toString();
}

/**
 * Get redirect URL for role-based access
 */
export function getRoleRedirect(request: NextRequest, role: Role): string {
  return new URL(`/${role}`, request.url).toString();
}
