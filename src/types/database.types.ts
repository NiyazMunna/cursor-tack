/**
 * Database Types for QUE SYSTEM
 * 
 * These types represent the Supabase database schema.
 * In production, these would be generated from Supabase CLI.
 */

export type Role = 'admin' | 'doctor' | 'patient';

export interface Clinic {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  clinic_id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  clinic?: Clinic;
}

export interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type AppointmentType = 'walk_in' | 'online';

export interface Appointment {
  id: string;
  doctor_id: string;
  patient_id: string;
  clinic_id: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  type: AppointmentType;
  token_number: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  doctor?: Doctor;
  patient?: Patient;
  clinic?: Clinic;
}

export interface Queue {
  doctor_id: string;
  clinic_id: string;
  current_token: number;
  total_pending: number;
  last_updated: string;
  doctor?: Doctor;
  clinic?: Clinic;
}

export type DayOfWeek = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface DoctorClinicMap {
  id: string;
  doctor_id: string;
  clinic_id: string;
  is_primary: boolean;
  consultation_fee: number | null;
  available_days: DayOfWeek[] | null;
  start_time: string | null;
  end_time: string | null;
  created_at: string;
  updated_at: string;
  doctor?: Doctor;
  clinic?: Clinic;
}
