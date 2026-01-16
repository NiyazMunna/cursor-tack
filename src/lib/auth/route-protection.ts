/**
 * ============================================================================
 * ROUTE PROTECTION HELPERS - CLIENT-SIDE
 * ============================================================================
 * 
 * ⚠️ WARNING: This is a POC implementation. DO NOT use in production!
 * 
 * Client-side route protection helpers for use in React components.
 * These complement the server-side middleware protection.
 */

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from './auth-store';
import { Role } from '@/types/database.types';

/**
 * Hook to protect a route based on role
 * Redirects to login or role home if unauthorized
 */
export function useRouteProtection(requiredRole: Role) {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();

  useEffect(() => {
    if (isLoading) return;

    // Redirect to login if not authenticated
    if (!user) {
      router.push('/login');
      return;
    }

    // Redirect to role home if wrong role
    if (user.role !== requiredRole) {
      router.push(`/${user.role}`);
      return;
    }
  }, [user, isLoading, requiredRole, router]);
}

/**
 * Hook to check if user has required role
 * Returns true if user has access, false otherwise
 */
export function useHasRole(requiredRole: Role): boolean {
  const { user } = useAuthStore();
  return user?.role === requiredRole;
}

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated(): boolean {
  const { user } = useAuthStore();
  return user !== null;
}

/**
 * Get redirect URL for unauthorized access
 */
export function getRedirectUrl(currentPath: string, userRole?: Role): string {
  if (!userRole) {
    return `/login?redirect=${encodeURIComponent(currentPath)}`;
  }
  return `/${userRole}`;
}
