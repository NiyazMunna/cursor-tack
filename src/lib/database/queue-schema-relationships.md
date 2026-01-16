# Queue System Schema - Relationships & Design

## Entity Relationship Diagram

```
users (1) ──< (0..1) doctors
                │
                │
                v
         doctor_clinic_map (many-to-many)
                │
                ├──> clinics
                │
                v
              queues (1 per doctor per day)
                │
                v
              tokens (many per queue)
```

## Table Relationships

### 1. Users → Doctors (Optional One-to-One)
- **Relationship**: A doctor can optionally be linked to a user account
- **Foreign Key**: `doctors.user_id` → `users.id`
- **Cardinality**: 0..1 (a doctor may or may not have a user account)
- **On Delete**: SET NULL (if user is deleted, doctor remains)

### 2. Doctors ↔ Clinics (Many-to-Many)
- **Relationship**: A doctor can work at multiple clinics, a clinic can have multiple doctors
- **Junction Table**: `doctor_clinic_map`
- **Foreign Keys**: 
  - `doctor_clinic_map.doctor_id` → `doctors.id`
  - `doctor_clinic_map.clinic_id` → `clinics.id`
- **Cardinality**: Many-to-Many
- **On Delete**: CASCADE (if doctor/clinic deleted, mapping is deleted)
- **Unique Constraint**: One doctor-clinic combination is unique

### 3. Doctors → Queues (One-to-Many)
- **Relationship**: One doctor can have multiple queues (one per day)
- **Foreign Key**: `queues.doctor_id` → `doctors.id`
- **Cardinality**: 1..* (a doctor has at least one queue per day they work)
- **On Delete**: CASCADE
- **Unique Constraint**: One queue per doctor per day (`UNIQUE(doctor_id, queue_date)`)

### 4. Clinics → Queues (One-to-Many)
- **Relationship**: One clinic can have multiple queues (one per doctor per day)
- **Foreign Key**: `queues.clinic_id` → `clinics.id`
- **Cardinality**: 1..*
- **On Delete**: CASCADE

### 5. Queues → Tokens (One-to-Many)
- **Relationship**: One queue can have many tokens
- **Foreign Key**: `tokens.queue_id` → `queues.id`
- **Cardinality**: 0..* (a queue can have zero or more tokens)
- **On Delete**: CASCADE
- **Unique Constraint**: One token number per queue (`UNIQUE(queue_id, token_number)`)

### 6. Doctors → Tokens (One-to-Many)
- **Relationship**: One doctor can have many tokens across different queues
- **Foreign Key**: `tokens.doctor_id` → `doctors.id`
- **Cardinality**: 1..*
- **On Delete**: CASCADE

### 7. Clinics → Tokens (One-to-Many)
- **Relationship**: One clinic can have many tokens
- **Foreign Key**: `tokens.clinic_id` → `clinics.id`
- **Cardinality**: 1..*
- **On Delete**: CASCADE

## Key Design Decisions

### 1. One Queue Per Doctor Per Day
- **Implementation**: `UNIQUE(doctor_id, queue_date)` constraint on `queues` table
- **Rationale**: Simplifies queue management, ensures clean daily reset
- **Function**: `get_or_create_queue()` automatically handles queue creation

### 2. Token Numbering
- **Implementation**: Sequential integers starting from 1, reset daily
- **Storage**: `tokens.token_number` + `queues.current_token_number`
- **Function**: `get_next_token_number()` atomically increments and returns next number
- **Unique Constraint**: `UNIQUE(queue_id, token_number)` ensures no duplicates

### 3. Token Status Flow
```
waiting → serving → completed
   │                    │
   └────────────────────┴──→ skipped
```

- **Statuses**: `waiting`, `serving`, `completed`, `skipped`
- **Timestamps**: Automatically set via `update_token_status()` function
  - `called_at`: When status changes to 'serving'
  - `served_at`: When service actually starts
  - `completed_at`: When status is 'completed'
  - `skipped_at`: When status is 'skipped'

### 4. Daily Reset
- **Implementation**: `reset_daily_queues()` function
- **Behavior**: Closes all active queues from previous days
- **Scheduling**: Can be called via cron job or scheduled task
- **Manual Reset**: Can also be triggered manually

### 5. Patient Information
- **Storage**: Directly in `tokens` table (denormalized for performance)
- **Fields**: `patient_name`, `patient_age`, `problem`, `phone`, `email`
- **Rationale**: Quick access without joins, suitable for queue display

## Indexes Strategy

### Primary Indexes
- All tables have UUID primary keys with default indexes

### Foreign Key Indexes
- All foreign keys are indexed for join performance
- Composite indexes for common query patterns

### Query Optimization Indexes
- `queues(doctor_id, queue_date)`: Fast queue lookup
- `tokens(queue_id, status)`: Filter active tokens
- `tokens(queue_id, token_number)`: Order tokens in queue
- `queues(queue_date, status)`: Find today's active queues

## Common Queries

### Get Today's Queue for a Doctor
```sql
SELECT * FROM queues
WHERE doctor_id = $1
  AND queue_date = CURRENT_DATE
  AND status = 'active';
```

### Get All Waiting Tokens for a Queue
```sql
SELECT * FROM tokens
WHERE queue_id = $1
  AND status = 'waiting'
ORDER BY token_number ASC;
```

### Get Next Token to Serve
```sql
SELECT * FROM tokens
WHERE queue_id = $1
  AND status = 'waiting'
ORDER BY token_number ASC
LIMIT 1;
```

### Get Queue Statistics
```sql
SELECT 
  COUNT(*) FILTER (WHERE status = 'waiting') AS waiting,
  COUNT(*) FILTER (WHERE status = 'serving') AS serving,
  COUNT(*) FILTER (WHERE status = 'completed') AS completed,
  COUNT(*) FILTER (WHERE status = 'skipped') AS skipped
FROM tokens
WHERE queue_id = $1;
```

## Views

### `active_queues_summary`
- Shows current queue status for all active doctors
- Includes counts by status
- Useful for dashboard displays

### `current_queue_tokens`
- Shows all active tokens for today
- Ordered by token number
- Includes doctor and clinic information

## Functions

### `get_or_create_queue(doctor_id, clinic_id, queue_date)`
- Ensures one queue per doctor per day
- Returns existing queue or creates new one
- Use when starting a new queue

### `get_next_token_number(queue_id)`
- Atomically gets and increments token number
- Updates queue counters
- Use when creating a new token

### `update_token_status(token_id, status)`
- Updates token status with appropriate timestamps
- Handles all status transitions
- Use when moving tokens through queue

### `reset_daily_queues()`
- Closes all queues from previous days
- Can be scheduled to run daily
- Returns count of closed queues

## Migration Notes

### From Existing Schema
If migrating from the existing `appointments`-based schema:
1. Create new tables alongside existing ones
2. Migrate data from `appointments` to `tokens`
3. Map `appointments.doctor_id` → `tokens.doctor_id`
4. Create queues for existing appointment dates
5. Update application code to use new schema

### Data Migration Script
```sql
-- Example migration from appointments to tokens
INSERT INTO queues (doctor_id, clinic_id, queue_date, status, started_at)
SELECT DISTINCT 
  doctor_id,
  clinic_id,
  appointment_date,
  'active',
  created_at
FROM appointments
WHERE appointment_date >= CURRENT_DATE;

INSERT INTO tokens (
  queue_id, doctor_id, clinic_id, token_number,
  patient_name, patient_age, problem, phone, status
)
SELECT 
  q.id,
  a.doctor_id,
  a.clinic_id,
  ROW_NUMBER() OVER (PARTITION BY a.doctor_id, a.appointment_date ORDER BY a.created_at),
  p.name,
  EXTRACT(YEAR FROM AGE(p.date_of_birth))::INTEGER,
  a.notes,
  p.phone,
  CASE 
    WHEN a.status = 'completed' THEN 'completed'
    WHEN a.status = 'confirmed' THEN 'waiting'
    ELSE 'waiting'
  END
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN queues q ON q.doctor_id = a.doctor_id AND q.queue_date = a.appointment_date;
```
