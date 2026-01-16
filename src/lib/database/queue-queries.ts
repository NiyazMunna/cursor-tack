/**
 * Queue and Token Query Functions
 * 
 * Functions for managing queues and tokens using the queue-schema.sql structure.
 */

import { supabase } from '@/lib/supabase/client';
import type { DayOfWeek } from '@/types/database.types';

export interface Token {
  id: string;
  queue_id: string;
  doctor_id: string;
  clinic_id: string;
  token_number: number;
  patient_name: string;
  patient_age: number | null;
  problem: string | null;
  phone: string | null;
  email: string | null;
  status: 'waiting' | 'serving' | 'completed' | 'skipped';
  appointment_type: 'walk_in' | 'online' | 'appointment';
  called_at: string | null;
  served_at: string | null;
  completed_at: string | null;
  skipped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Queue {
  id: string;
  doctor_id: string;
  clinic_id: string;
  queue_date: string;
  current_token_number: number;
  total_tokens: number;
  status: 'active' | 'paused' | 'closed';
  started_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Get or create queue for doctor on a specific date
 */
export async function getOrCreateQueue(doctorId: string, clinicId: string, date: string): Promise<Queue> {
  // Try to get existing queue
  const { data: existing } = await supabase
    .from('queues')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('queue_date', date)
    .single();

  if (existing) {
    return existing as Queue;
  }

  // Create new queue
  const { data, error } = await supabase
    .from('queues')
    .insert({
      doctor_id: doctorId,
      clinic_id: clinicId,
      queue_date: date,
      status: 'active',
      started_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data as Queue;
}

/**
 * Get today's queue for a doctor
 */
export async function getTodayQueue(doctorId: string): Promise<Queue | null> {
  const today = new Date().toISOString().split('T')[0];

  const { data, error } = await supabase
    .from('queues')
    .select('*')
    .eq('doctor_id', doctorId)
    .eq('queue_date', today)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  return data as Queue | null;
}

/**
 * Get tokens for a queue
 */
export async function getQueueTokens(queueId: string, filters?: {
  status?: Token['status'][];
}): Promise<Token[]> {
  let query = supabase
    .from('tokens')
    .select('*')
    .eq('queue_id', queueId)
    .order('token_number', { ascending: true });

  if (filters?.status && filters.status.length > 0) {
    query = query.in('status', filters.status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data as Token[];
}

/**
 * Get today's tokens for a doctor
 */
export async function getTodayTokens(doctorId: string): Promise<Token[]> {
  const today = new Date().toISOString().split('T')[0];

  // Get today's queue
  const queue = await getTodayQueue(doctorId);
  if (!queue) {
    return [];
  }

  return getQueueTokens(queue.id);
}

/**
 * Get next waiting token
 */
export async function getNextWaitingToken(queueId: string): Promise<Token | null> {
  const { data, error } = await supabase
    .from('tokens')
    .select('*')
    .eq('queue_id', queueId)
    .eq('status', 'waiting')
    .order('token_number', { ascending: true })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  return data as Token | null;
}

/**
 * Call next token (change status to 'serving')
 */
export async function callNextToken(tokenId: string): Promise<Token> {
  const { data, error } = await supabase
    .from('tokens')
    .update({
      status: 'serving',
      called_at: new Date().toISOString(),
      served_at: new Date().toISOString(),
    })
    .eq('id', tokenId)
    .select()
    .single();

  if (error) throw error;
  return data as Token;
}

/**
 * Skip token
 */
export async function skipToken(tokenId: string): Promise<Token> {
  const { data, error } = await supabase
    .from('tokens')
    .update({
      status: 'skipped',
      skipped_at: new Date().toISOString(),
    })
    .eq('id', tokenId)
    .select()
    .single();

  if (error) throw error;
  return data as Token;
}

/**
 * Mark token as completed
 */
export async function completeToken(tokenId: string): Promise<Token> {
  const { data, error } = await supabase
    .from('tokens')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
    })
    .eq('id', tokenId)
    .select()
    .single();

  if (error) throw error;
  return data as Token;
}

/**
 * Create a new token
 */
export async function createToken(token: {
  queue_id: string;
  doctor_id: string;
  clinic_id: string;
  token_number: number;
  patient_name: string;
  patient_age?: number | null;
  problem?: string | null;
  phone?: string | null;
  email?: string | null;
  appointment_type?: 'walk_in' | 'online' | 'appointment';
}): Promise<Token> {
  const { data, error } = await supabase
    .from('tokens')
    .insert({
      ...token,
      status: 'waiting',
      appointment_type: token.appointment_type || 'walk_in',
    })
    .select()
    .single();

  if (error) throw error;

  // Update queue total_tokens count
  const { data: queueData } = await supabase
    .from('queues')
    .select('total_tokens')
    .eq('id', token.queue_id)
    .single();

  if (queueData) {
    await supabase
      .from('queues')
      .update({ total_tokens: (queueData.total_tokens || 0) + 1 })
      .eq('id', token.queue_id);
  }

  return data as Token;
}

/**
 * Get next token number for a queue
 */
export async function getNextTokenNumber(queueId: string): Promise<number> {
  const { data, error } = await supabase
    .from('tokens')
    .select('token_number')
    .eq('queue_id', queueId)
    .order('token_number', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  return data?.token_number ? data.token_number + 1 : 1;
}

/**
 * ID of the patient to check for double booking
 */
export async function hasActiveToken(queueId: string, patientPhone: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('tokens')
    .select('id')
    .eq('queue_id', queueId)
    .eq('phone', patientPhone)
    .in('status', ['waiting', 'serving'])
    .single();

  if (error && error.code !== 'PGRST116') {
    throw error;
  }

  return !!data;
}

/**
 * Book a token for a patient
 */
export async function bookToken(params: {
  doctorId: string;
  clinicId: string;
  patientName: string;
  patientAge: number;
  problem: string;
  phone: string;
  email?: string; // Optional
}): Promise<Token> {
  const today = new Date().toISOString().split('T')[0];

  // 1. Get or create the queue for today
  const queue = await getOrCreateQueue(params.doctorId, params.clinicId, today);

  // 2. Check for double booking (using phone number as identifier for now)
  const isDoubleBooked = await hasActiveToken(queue.id, params.phone);
  if (isDoubleBooked) {
    throw new Error('You already have an active token for this doctor today.');
  }

  // 3. Get next token number (Concurrency Safe via RPC)
  let nextToken: number;
  try {
    const { data, error } = await supabase.rpc('generate_token_number', {
      p_queue_id: queue.id
    });

    if (error) throw error;
    nextToken = data as number;
  } catch (err) {
    // Fallback if RPC not found (e.g. schema not updated yet)
    console.error('RPC generate_token_number failed, falling back to insecure method:', err);
    nextToken = await getNextTokenNumber(queue.id);
  }

  // 4. Create the token
  return createToken({
    queue_id: queue.id,
    doctor_id: params.doctorId,
    clinic_id: params.clinicId,
    token_number: nextToken,
    patient_name: params.patientName,
    patient_age: params.patientAge,
    problem: params.problem,
    phone: params.phone,
    email: params.email,
    appointment_type: 'walk_in', // Changed default to generic
  });

}
