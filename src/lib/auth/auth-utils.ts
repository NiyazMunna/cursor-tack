/**
 * ============================================================================
 * AUTH UTILITIES - POC ONLY
 * ============================================================================
 * 
 * ⚠️ WARNING: These utilities are for POC only. DO NOT use in production!
 * 
 * Helper functions for authentication and user management.
 */

import { Role } from '@/types/database.types';
import { User } from '@/types/auth.types';
import { supabase } from '@/lib/supabase/client';

/**
 * Determine user role from phone number prefix
 * POC ONLY: Simple prefix-based role assignment
 * 
 * Rules:
 * - Phone starts with 999 → Admin
 * - Phone starts with 888 → Doctor
 * - Others → Patient
 */
export function getRoleFromPhone(phone: string): Role {
  const cleanPhone = phone.replace(/\D/g, '');
  
  if (cleanPhone.startsWith('999')) {
    return 'admin';
  } else if (cleanPhone.startsWith('888')) {
    return 'doctor';
  } else {
    return 'patient';
  }
}

/**
 * Get role description for display
 */
export function getRoleDescription(role: Role): string {
  switch (role) {
    case 'admin':
      return 'Admin (phone starts with 999)';
    case 'doctor':
      return 'Doctor (phone starts with 888)';
    case 'patient':
      return 'Patient (other phone numbers)';
    default:
      return 'Unknown';
  }
}

/**
 * Format phone number for display
 */
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
}

/**
 * Validate phone number format (basic validation for POC)
 */
export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned.length >= 10;
}

/**
 * Fetch user from Supabase by phone
 * POC ONLY: Returns user if exists, null otherwise
 */
export async function fetchUserByPhone(phone: string): Promise<User | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('phone', phone)
      .single();
    
    if (error || !data) {
      return null;
    }
    
    return {
      id: data.id,
      role: data.role as Role,
      email: data.email,
      name: data.name,
      phone: data.phone || phone,
    };
  } catch (error) {
    console.error('[POC] Error fetching user:', error);
    return null;
  }
}

/**
 * Create user in Supabase
 * POC ONLY: Creates user with basic info
 */
export async function createUserInSupabase(
  phone: string,
  role: Role,
  name?: string,
  email?: string
): Promise<User | null> {
  try {
    const userData = {
      phone,
      role,
      name: name || `${role} User`,
      email: email || `${phone.replace(/\D/g, '')}@poc.local`,
    };
    
    const { data, error } = await supabase
      .from('users')
      .insert(userData)
      .select()
      .single();
    
    if (error || !data) {
      console.error('[POC] Error creating user:', error);
      return null;
    }
    
    return {
      id: data.id,
      role: data.role as Role,
      email: data.email,
      name: data.name,
      phone: data.phone || phone,
    };
  } catch (error) {
    console.error('[POC] Error in createUserInSupabase:', error);
    return null;
  }
}
