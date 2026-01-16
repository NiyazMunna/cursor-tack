-- FINAL POC SCHEMA
-- Run this in Supabase SQL Editor to reset/setup the database for the demo.
-- Steps:
-- 1. Go to SQL Editor
-- 2. Paste this content
-- 3. Run (this will DROP existing tables and recreate them)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- CLEANUP (Drop existing tables to start fresh)
-- ============================================================================
DROP TABLE IF EXISTS tokens CASCADE;
DROP TABLE IF EXISTS queues CASCADE;
DROP TABLE IF EXISTS doctor_clinic_map CASCADE;
DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS patients CASCADE;
DROP TABLE IF EXISTS doctors CASCADE;
DROP TABLE IF EXISTS clinics CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================================================
-- 1. USERS & CLINICS
-- ============================================================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20) UNIQUE,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'doctor', 'patient', 'staff')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE clinics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. DOCTORS (Hybrid Schema)
-- ============================================================================
-- Includes clinic_id for backward compatibility with existing queries
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL, -- Kept for simple queries
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  specialization VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. DOCTOR-CLINIC ASSIGNMENTS (Advanced Schema)
-- ============================================================================
CREATE TABLE doctor_clinic_map (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT false,
  consultation_fee DECIMAL(10, 2),
  available_days VARCHAR(50)[],
  start_time TIME,
  end_time TIME,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(doctor_id, clinic_id)
);

-- ============================================================================
-- 4. SMART QUEUE SYSTEM
-- ============================================================================
CREATE TABLE queues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  queue_date DATE NOT NULL,
  current_token_number INTEGER DEFAULT 0,
  total_tokens INTEGER DEFAULT 0,
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
  started_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(doctor_id, queue_date)
);

CREATE TABLE tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  queue_id UUID NOT NULL REFERENCES queues(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  clinic_id UUID NOT NULL REFERENCES clinics(id) ON DELETE CASCADE,
  token_number INTEGER NOT NULL,
  patient_name VARCHAR(255) NOT NULL,
  patient_age INTEGER,
  problem TEXT,
  phone VARCHAR(20),
  email VARCHAR(255),
  status VARCHAR(20) NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'serving', 'completed', 'skipped')),
  appointment_type VARCHAR(20) DEFAULT 'walk_in' CHECK (appointment_type IN ('walk_in', 'online', 'appointment')),
  call_count INTEGER DEFAULT 0,
  called_at TIMESTAMPTZ,
  served_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  skipped_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(queue_id, token_number)
);

-- ============================================================================
-- 5. PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX idx_doctors_clinic ON doctors(clinic_id);
CREATE INDEX idx_queues_date_doctor ON queues(queue_date, doctor_id);
CREATE INDEX idx_tokens_queue ON tokens(queue_id);
CREATE INDEX idx_tokens_phone ON tokens(phone);

-- ============================================================================
-- 6. KEY FUNCTIONS (Concurrency Safety)
-- ============================================================================

-- A. Auto-update timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_clinics_modtime BEFORE UPDATE ON clinics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_doctors_modtime BEFORE UPDATE ON doctors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_queues_modtime BEFORE UPDATE ON queues FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tokens_modtime BEFORE UPDATE ON tokens FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- B. Safe Token Generation (Prevents Race Conditions)
-- Use this via rpc() call instead of MAX(token_number) + 1
CREATE OR REPLACE FUNCTION generate_token_number(p_queue_id UUID)
RETURNS INTEGER AS $$
DECLARE
  v_next_token INTEGER;
BEGIN
  -- Lock the queue row to prevent concurrent updates
  -- Increment total_tokens and get the new value
  UPDATE queues
  SET total_tokens = total_tokens + 1,
      updated_at = NOW()
  WHERE id = p_queue_id
  RETURNING total_tokens INTO v_next_token;
  
  RETURN v_next_token;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 7. RLS POLICIES (Basic / POC)
-- ============================================================================
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_clinic_map ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;

-- POC Policy: Public Read/Write
-- WARNING: Unsafe for production. Allows anyone with anon key to modify data.
CREATE POLICY "Public Access Clinics" ON clinics FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Doctors" ON doctors FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Maps" ON doctor_clinic_map FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Queues" ON queues FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Tokens" ON tokens FOR ALL USING (true) WITH CHECK (true);
