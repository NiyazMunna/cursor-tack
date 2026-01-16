/**
 * Database Query Functions
 * 
 * Centralized database operations using Supabase client.
 * All queries go through these functions for consistency.
 */

import { supabase } from '@/lib/supabase/client';
import type { Clinic, Doctor, Patient, Appointment, AppointmentStatus, AppointmentType, DoctorClinicMap, DayOfWeek } from '@/types/database.types';

// Clinics
export async function getClinics() {
  const { data, error } = await supabase
    .from('clinics')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return data as Clinic[];
}

export async function getClinicById(id: string) {
  const { data, error } = await supabase
    .from('clinics')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Clinic;
}

export async function createClinic(clinic: Omit<Clinic, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('clinics')
    .insert(clinic)
    .select()
    .single();
  
  if (error) throw error;
  return data as Clinic;
}

export async function updateClinic(id: string, updates: Partial<Clinic>) {
  const { data, error } = await supabase
    .from('clinics')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as Clinic;
}

export async function deleteClinic(id: string) {
  const { error } = await supabase
    .from('clinics')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// Doctors
export async function getDoctors(clinicId?: string) {
  let query = supabase
    .from('doctors')
    .select('*, clinic:clinics(*)')
    .order('name');
  
  if (clinicId) {
    query = query.eq('clinic_id', clinicId);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data as Doctor[];
}

export async function getDoctorById(id: string) {
  const { data, error } = await supabase
    .from('doctors')
    .select('*, clinic:clinics(*)')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Doctor;
}

/**
 * Get doctor by user ID (for linking user account to doctor record)
 */
export async function getDoctorByUserId(userId: string): Promise<Doctor | null> {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw error;
  }
  
  return data as Doctor | null;
}

/**
 * Get doctor by email (fallback for POC)
 */
export async function getDoctorByEmail(email: string): Promise<Doctor | null> {
  const { data, error } = await supabase
    .from('doctors')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error && error.code !== 'PGRST116') {
    throw error;
  }
  
  return data as Doctor | null;
}

export async function createDoctor(doctor: Omit<Doctor, 'id' | 'created_at' | 'updated_at' | 'clinic'>) {
  const { data, error } = await supabase
    .from('doctors')
    .insert(doctor)
    .select('*, clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as Doctor;
}

export async function updateDoctor(id: string, updates: Partial<Doctor>) {
  const { data, error } = await supabase
    .from('doctors')
    .update(updates)
    .eq('id', id)
    .select('*, clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as Doctor;
}

export async function deleteDoctor(id: string) {
  const { error } = await supabase
    .from('doctors')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// Patients
export async function getPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('name');
  
  if (error) throw error;
  return data as Patient[];
}

export async function getPatientById(id: string) {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Patient;
}

export async function createPatient(patient: Omit<Patient, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('patients')
    .insert(patient)
    .select()
    .single();
  
  if (error) throw error;
  return data as Patient;
}

export async function findOrCreatePatient(phone: string, name: string) {
  // Try to find existing patient
  const { data: existing } = await supabase
    .from('patients')
    .select('*')
    .eq('phone', phone)
    .single();
  
  if (existing) {
    return existing as Patient;
  }
  
  // Create new patient
  return createPatient({ name, phone, email: null, date_of_birth: null });
}

// Appointments
export async function getAppointments(filters?: {
  doctorId?: string;
  patientId?: string;
  clinicId?: string;
  status?: AppointmentStatus;
  date?: string;
}) {
  let query = supabase
    .from('appointments')
    .select('*, doctor:doctors(*, clinic:clinics(*)), patient:patients(*), clinic:clinics(*)')
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true });
  
  if (filters?.doctorId) {
    query = query.eq('doctor_id', filters.doctorId);
  }
  if (filters?.patientId) {
    query = query.eq('patient_id', filters.patientId);
  }
  if (filters?.clinicId) {
    query = query.eq('clinic_id', filters.clinicId);
  }
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.date) {
    query = query.eq('appointment_date', filters.date);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data as Appointment[];
}

export async function getAppointmentById(id: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*, doctor:doctors(*, clinic:clinics(*)), patient:patients(*), clinic:clinics(*)')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as Appointment;
}

export async function createAppointment(appointment: Omit<Appointment, 'id' | 'created_at' | 'updated_at' | 'doctor' | 'patient' | 'clinic'>) {
  const { data, error } = await supabase
    .from('appointments')
    .insert(appointment)
    .select('*, doctor:doctors(*, clinic:clinics(*)), patient:patients(*), clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as Appointment;
}

export async function updateAppointment(id: string, updates: Partial<Appointment>) {
  const { data, error } = await supabase
    .from('appointments')
    .update(updates)
    .eq('id', id)
    .select('*, doctor:doctors(*, clinic:clinics(*)), patient:patients(*), clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as Appointment;
}

// Queue Management
export async function getQueueForDoctor(doctorId: string, date: string) {
  const { data, error } = await supabase
    .from('appointments')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('appointment_date', date)
    .in('status', ['pending', 'confirmed'])
    .order('token_number', { ascending: true, nullsLast: true })
    .order('created_at', { ascending: true });
  
  if (error) throw error;
  return data as Appointment[];
}

export async function assignTokenNumber(appointmentId: string, tokenNumber: number) {
  return updateAppointment(appointmentId, {
    status: 'confirmed',
    token_number: tokenNumber,
  });
}

export async function completeAppointment(appointmentId: string) {
  return updateAppointment(appointmentId, {
    status: 'completed',
  });
}

export async function getNextTokenNumber(doctorId: string, date: string): Promise<number> {
  const { data, error } = await supabase
    .from('appointments')
    .select('token_number')
    .eq('doctor_id', doctorId)
    .eq('appointment_date', date)
    .in('status', ['pending', 'confirmed'])
    .not('token_number', 'is', null)
    .order('token_number', { ascending: false })
    .limit(1)
    .single();
  
  if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
    throw error;
  }
  
  return data?.token_number ? data.token_number + 1 : 1;
}

// Doctor-Clinic Mapping
export async function getDoctorClinicMaps(filters?: {
  doctorId?: string;
  clinicId?: string;
}) {
  let query = supabase
    .from('doctor_clinic_map')
    .select('*, doctor:doctors(*), clinic:clinics(*)')
    .order('created_at', { ascending: false });
  
  if (filters?.doctorId) {
    query = query.eq('doctor_id', filters.doctorId);
  }
  if (filters?.clinicId) {
    query = query.eq('clinic_id', filters.clinicId);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data as DoctorClinicMap[];
}

export async function getDoctorClinicMapById(id: string) {
  const { data, error } = await supabase
    .from('doctor_clinic_map')
    .select('*, doctor:doctors(*), clinic:clinics(*)')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data as DoctorClinicMap;
}

export async function createDoctorClinicMap(
  map: Omit<DoctorClinicMap, 'id' | 'created_at' | 'updated_at' | 'doctor' | 'clinic'>
) {
  const { data, error } = await supabase
    .from('doctor_clinic_map')
    .insert(map)
    .select('*, doctor:doctors(*), clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as DoctorClinicMap;
}

export async function updateDoctorClinicMap(id: string, updates: Partial<DoctorClinicMap>) {
  const { data, error } = await supabase
    .from('doctor_clinic_map')
    .update(updates)
    .eq('id', id)
    .select('*, doctor:doctors(*), clinic:clinics(*)')
    .single();
  
  if (error) throw error;
  return data as DoctorClinicMap;
}

export async function deleteDoctorClinicMap(id: string) {
  const { error } = await supabase
    .from('doctor_clinic_map')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}
