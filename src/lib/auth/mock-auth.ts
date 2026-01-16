/**
 * ============================================================================
 * MOCK OTP AUTHENTICATION SYSTEM - POC ONLY
 * ============================================================================
 * 
 * ⚠️ WARNING: This is a POC implementation. DO NOT use in production!
 * 
 * Features:
 * - Generates 6-digit OTP and displays in UI (no real SMS)
 * - Validates OTP in frontend
 * - Creates/fetches user from Supabase users table
 * - Role determined by phone number prefix:
 *   - 999 → Admin
 *   - 888 → Doctor
 *   - Others → Patient
 * - Stores session in localStorage
 * 
 * Production Upgrade Path:
 * - Replace with real OTP service (Twilio, AWS SNS, etc.)
 * - Move validation to server-side
 * - Use secure session management (cookies, JWT)
 * - Add rate limiting and security measures
 */

import { Role } from '@/types/database.types';
import { User, AuthSession, MockOTPRequest, MockOTPVerify } from '@/types/auth.types';
import { supabase } from '@/lib/supabase/client';

const SESSION_KEY = 'que_system_session';
const OTP_STORAGE_KEY = 'que_system_otp_requests';

/**
 * Determine user role based on phone number prefix
 * POC ONLY: Simple prefix-based role assignment
 */
function determineRoleFromPhone(phone: string): Role {
  // Remove any non-digit characters for checking
  const cleanPhone = phone.replace(/\D/g, '');
  
  // POC ONLY: Role based on phone prefix
  if (cleanPhone.startsWith('999')) {
    return 'admin';
  } else if (cleanPhone.startsWith('888')) {
    return 'doctor';
  } else {
    return 'patient';
  }
}

/**
 * Generate random 6-digit OTP
 * POC ONLY: For production, use cryptographically secure random
 */
export function generateOTP(): string {
  // POC ONLY: Generate random 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  return otp;
}

/**
 * Request OTP - generates OTP and stores in localStorage
 * POC ONLY: OTP is shown in UI, not sent via SMS
 */
export function requestOTP(data: { phone: string }): { 
  success: boolean; 
  message: string; 
  otp?: string;
  role?: Role;
} {
  try {
    // Determine role from phone number
    const role = determineRoleFromPhone(data.phone);
    
    const requests = getOTPRequests();
    const otp = generateOTP();
    
    // Store OTP request with expiration (10 minutes)
    requests[data.phone] = {
      otp,
      role,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    };
    
    localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(requests));
    
    // POC ONLY: Return OTP to display in UI (not sent via SMS)
    return {
      success: true,
      message: `OTP generated for ${data.phone}`,
      otp, // POC ONLY: Return OTP to show in UI
      role, // Return determined role
    };
  } catch (error) {
    return {
      success: false,
      message: 'Failed to generate OTP',
    };
  }
}

/**
 * Verify OTP and create/fetch user from Supabase
 * POC ONLY: Frontend validation, creates user if doesn't exist
 */
export async function verifyOTP(data: MockOTPVerify): Promise<{ 
  success: boolean; 
  user?: User; 
  message: string;
}> {
  try {
    const requests = getOTPRequests();
    const request = requests[data.phone];
    
    if (!request) {
      return { success: false, message: 'OTP not requested. Please request OTP first.' };
    }
    
    if (request.expiresAt < Date.now()) {
      delete requests[data.phone];
      localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(requests));
      return { success: false, message: 'OTP expired. Please request a new OTP.' };
    }
    
    if (request.otp !== data.otp) {
      return { success: false, message: 'Invalid OTP. Please check and try again.' };
    }
    
    // Determine role from phone (should match stored role)
    const role = determineRoleFromPhone(data.phone);
    
    // POC ONLY: Create or fetch user from Supabase users table
    let user = await findOrCreateUserInSupabase(data.phone, role);
    
    if (!user) {
      return { success: false, message: 'Failed to create/fetch user. Please try again.' };
    }
    
    // Create session
    const session: AuthSession = {
      user,
      expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    };
    
    // POC ONLY: Store session in localStorage (client-side)
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    
    // POC ONLY: Also set cookie for middleware access (server-side)
    // Note: In production, use httpOnly cookies set by server
    if (typeof document !== 'undefined') {
      const expires = new Date(session.expiresAt).toUTCString();
      document.cookie = `que_session=${JSON.stringify(session)}; expires=${expires}; path=/; SameSite=Lax`;
    }
    
    // Clean up OTP request
    delete requests[data.phone];
    localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(requests));
    
    return { success: true, user, message: 'Login successful' };
  } catch (error) {
    console.error('[POC] OTP verification error:', error);
    return { success: false, message: 'Verification failed. Please try again.' };
  }
}

/**
 * Find or create user in Supabase users table
 * POC ONLY: Creates user if doesn't exist
 */
async function findOrCreateUserInSupabase(phone: string, role: Role): Promise<User | null> {
  try {
    // Try to find existing user by phone
    const { data: existingUser, error: fetchError } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .single();
    
    if (existingUser && !fetchError) {
      // User exists, return it
      return {
        id: existingUser.id,
        role: existingUser.role as Role,
        email: existingUser.email,
        name: existingUser.name,
        phone: existingUser.phone || phone,
      };
    }
    
    // User doesn't exist, create new user
    // POC ONLY: Generate email from phone if not provided
    const email = `${phone.replace(/\D/g, '')}@poc.local`;
    const name = role === 'admin' ? 'Admin User' : 
                role === 'doctor' ? 'Doctor User' : 
                'Patient User';
    
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert({
        phone,
        email,
        name,
        role,
      })
      .select()
      .single();
    
    if (createError || !newUser) {
      console.error('[POC] Failed to create user:', createError);
      // POC ONLY: Fallback to local user if Supabase fails
      return {
        id: `local-${Date.now()}`,
        role,
        email,
        name,
        phone,
      };
    }
    
    return {
      id: newUser.id,
      role: newUser.role as Role,
      email: newUser.email,
      name: newUser.name,
      phone: newUser.phone || phone,
    };
  } catch (error) {
    console.error('[POC] Error in findOrCreateUserInSupabase:', error);
    // POC ONLY: Fallback to local user
    return {
      id: `local-${Date.now()}`,
      role,
      email: `${phone.replace(/\D/g, '')}@poc.local`,
      name: `${role} User`,
      phone,
    };
  }
}

/**
 * Get current session
 */
export function getSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;
    
    const session: AuthSession = JSON.parse(sessionStr);
    
    if (session.expiresAt < Date.now()) {
      logout();
      return null;
    }
    
    return session;
  } catch {
    return null;
  }
}

/**
 * Get current user
 */
export function getCurrentUser(): User | null {
  const session = getSession();
  return session?.user || null;
}

/**
 * Logout
 */
export function logout(): void {
  if (typeof window === 'undefined') return;
  
  // Remove from localStorage
  localStorage.removeItem(SESSION_KEY);
  
  // Remove cookie
  if (typeof document !== 'undefined') {
    document.cookie = 'que_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  }
}

/**
 * Check if user has role
 */
export function hasRole(role: Role): boolean {
  const user = getCurrentUser();
  return user?.role === role;
}

/**
 * Helper functions
 */
function getOTPRequests(): Record<string, { otp: string; role: Role; expiresAt: number }> {
  if (typeof window === 'undefined') return {};
  
  try {
    const data = localStorage.getItem(OTP_STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}
