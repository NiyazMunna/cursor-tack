# QUE SYSTEM - Architecture Documentation

## Overview

QUE SYSTEM is a POC (Proof of Concept) Clinic Queue Management Web App built with Next.js 16+, TypeScript, Tailwind CSS, and Supabase (database only).

## Tech Stack Decisions

### Next.js 16+ with App Router
- **Why**: Modern React framework with excellent developer experience
- **App Router**: Provides better performance, layouts, and server components
- **Upgrade Path**: Already using latest patterns, easy to maintain

### TypeScript
- **Why**: Type safety reduces bugs and improves developer experience
- **Implementation**: Strict mode enabled, comprehensive type definitions
- **Upgrade Path**: Types are centralized in `src/types/` for easy maintenance

### Tailwind CSS
- **Why**: Utility-first CSS for rapid UI development
- **Implementation**: Configured with custom theme variables
- **Upgrade Path**: Easy to extend with custom components

### Supabase (Database Only)
- **Why**: PostgreSQL database with real-time capabilities, no vendor lock-in
- **No Auth**: Using mock OTP system for POC (see upgrade path below)
- **Upgrade Path**: Can easily switch to Supabase Auth or other providers

### Zustand
- **Why**: Lightweight state management for auth state
- **Alternative**: Could use React Context, but Zustand is simpler
- **Upgrade Path**: Easy to migrate to Redux or other solutions if needed

## Architecture Patterns

### Folder Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── admin/             # Admin role pages
│   ├── doctor/            # Doctor role pages
│   ├── patient/           # Patient role pages
│   ├── login/             # Authentication page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page (redirects)
├── components/
│   ├── providers/         # React context providers
│   └── shared/            # Reusable UI components
├── lib/
│   ├── auth/              # Authentication logic
│   ├── database/          # Database queries and schema
│   └── supabase/          # Supabase client configuration
├── types/                 # TypeScript type definitions
└── middleware.ts          # Next.js middleware for route protection
```

### Key Design Decisions

#### 1. Mock OTP Authentication
- **Current**: Frontend-only mock system using localStorage
- **OTP**: Always returns `123456` for POC
- **Sessions**: Stored in localStorage with expiration
- **Upgrade Path**:
  - Replace `src/lib/auth/mock-auth.ts` with real OTP service (Twilio, AWS SNS)
  - Move sessions to server-side (Next.js API routes + cookies)
  - Add proper token refresh mechanism

#### 2. Role-Based Access Control (RBAC)
- **Implementation**: Middleware + route structure
- **Roles**: Admin, Doctor, Patient (defined in types)
- **Protection**: Middleware checks session and redirects unauthorized users
- **Upgrade Path**: Add fine-grained permissions, role hierarchies

#### 3. Database Schema
- **Tables**: clinics, doctors, patients, appointments
- **Queue Management**: Token numbers assigned per doctor per day
- **Real-time**: Supabase subscriptions for live queue updates
- **Upgrade Path**: Add indexes, RLS policies, database triggers

#### 4. Queue System
- **Token Assignment**: Sequential numbers per doctor per day
- **Status Flow**: pending → confirmed (with token) → completed
- **Types**: walk_in (QR code) vs online (booking)
- **Upgrade Path**: Add priority queues, estimated wait times, notifications

#### 5. Real-time Updates
- **Implementation**: Supabase real-time subscriptions
- **Channels**: Separate channels per doctor/patient
- **Upgrade Path**: Add WebSocket fallback, optimistic updates

## Feature Breakdown

### Admin Features
- **Clinic Management**: CRUD operations for clinics
- **Doctor Management**: CRUD operations for doctors
- **Access**: `/admin` route, admin role required

### Doctor Features
- **Queue View**: See all appointments for selected date
- **Token Assignment**: Assign sequential token numbers
- **Status Management**: Mark appointments as completed
- **Real-time Updates**: Live queue updates via Supabase
- **Access**: `/doctor` route, doctor role required

### Patient Features
- **Online Booking**: Book appointments in advance
- **Walk-in QR**: Generate QR code for walk-in appointments
- **Queue Status**: View current position in queue
- **Real-time Updates**: Live status updates
- **Access**: `/patient` route, patient role required

## Database Schema

See `src/lib/database/schema.sql` for complete SQL schema.

### Key Tables

1. **clinics**: Clinic information
2. **doctors**: Doctor profiles linked to clinics
3. **patients**: Patient profiles
4. **appointments**: Queue/appointment management
   - `token_number`: Sequential queue number
   - `status`: pending → confirmed → completed
   - `type`: walk_in or online

## Security Considerations (POC)

### Current State
- Mock authentication (not secure)
- No input validation
- No rate limiting
- RLS policies allow all (see schema.sql)

### Production Upgrade Checklist
- [ ] Replace mock auth with real OTP service
- [ ] Add input validation (Zod, Yup)
- [ ] Implement rate limiting
- [ ] Configure proper RLS policies in Supabase
- [ ] Add CSRF protection
- [ ] Implement proper error handling
- [ ] Add logging and monitoring
- [ ] Set up environment variable management

## Performance Optimizations

### Current
- Client-side data fetching
- No caching strategy
- No pagination

### Recommended Upgrades
- [ ] Add React Query for caching
- [ ] Implement server-side rendering where appropriate
- [ ] Add pagination for large lists
- [ ] Optimize images (Next.js Image component)
- [ ] Add database indexes (see schema.sql comments)

## Testing Strategy (Future)

- **Unit Tests**: Jest + React Testing Library
- **Integration Tests**: Test database operations
- **E2E Tests**: Playwright or Cypress
- **Type Safety**: TypeScript strict mode (already enabled)

## Deployment Considerations

### Environment Variables
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key

### Build Process
```bash
npm run build  # Creates optimized production build
npm run start  # Starts production server
```

### Recommended Hosting
- **Vercel**: Optimal for Next.js (recommended)
- **Netlify**: Good alternative
- **Self-hosted**: Docker container with Node.js

## Upgrade Path Summary

### Phase 1: Production Readiness
1. Replace mock auth with real OTP service
2. Add input validation
3. Configure RLS policies
4. Add error handling and logging

### Phase 2: Enhanced Features
1. Email/SMS notifications
2. Estimated wait times
3. Priority queues
4. Analytics dashboard

### Phase 3: Scale
1. Add caching layer (Redis)
2. Implement pagination
3. Add search functionality
4. Mobile app (React Native)

## Code Quality

### Current Standards
- TypeScript strict mode
- ESLint with Next.js config
- Consistent component structure
- Centralized database queries

### Recommended Additions
- [ ] Prettier for code formatting
- [ ] Husky for pre-commit hooks
- [ ] Conventional commits
- [ ] Code review process
