import { Role } from './database.types';

/**
 * Mock Authentication Types
 * 
 * In production, this would integrate with a real auth provider.
 * For POC, we use localStorage-based mock sessions.
 */

export interface User {
  id: string;
  role: Role;
  email: string;
  name: string;
  phone?: string;
  // Role-specific IDs
  clinic_id?: string; // For admin
  doctor_id?: string; // For doctor
  patient_id?: string; // For patient
}

export interface AuthSession {
  user: User;
  expiresAt: number;
}

/**
 * POC ONLY: Mock OTP Request
 * Role is determined automatically from phone number prefix
 */
export interface MockOTPRequest {
  phone: string;
}

/**
 * POC ONLY: Mock OTP Verification
 * Role is determined automatically from phone number prefix
 */
export interface MockOTPVerify {
  phone: string;
  otp: string;
}
