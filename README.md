# QUE SYSTEM - Clinic Queue Management

A POC (Proof of Concept) Clinic Queue Management Web App built with Next.js 16+, TypeScript, Tailwind CSS, Supabase, and mock OTP authentication.

## Folder Structure

```
Cursor/
├── .git/                    # Git repository files
├── .next/                   # Next.js build output (generated)
├── node_modules/            # Dependencies (generated)
├── src/                     # Source code directory
│   ├── app/                 # App Router directory
│   │   ├── layout.tsx       # Root layout component
│   │   ├── page.tsx         # Home page component
│   │   └── globals.css      # Global styles with Tailwind directives
│   └── components/          # Reusable React components (empty for now)
├── .eslintrc.json          # ESLint configuration
├── .gitignore              # Git ignore rules
├── next.config.ts          # Next.js configuration
├── next-env.d.ts           # Next.js TypeScript declarations (generated)
├── package.json            # Project dependencies and scripts
├── package-lock.json       # Dependency lock file
├── postcss.config.js       # PostCSS configuration for Tailwind
├── tailwind.config.ts      # Tailwind CSS configuration
└── tsconfig.json           # TypeScript configuration
```

## Key Files Explained

### Configuration Files

#### `package.json`
- Defines project dependencies and scripts
- **Dependencies**: Next.js 16+, React 18.3.1
- **Dev Dependencies**: TypeScript, Tailwind CSS, ESLint, PostCSS, Autoprefixer
- **Scripts**:
  - `npm run dev` - Start development server
  - `npm run build` - Build for production
  - `npm run start` - Start production server
  - `npm run lint` - Run ESLint

#### `tsconfig.json`
- TypeScript compiler configuration
- Enables strict type checking
- Configures path aliases (`@/*` maps to `./src/*`)
- Includes Next.js TypeScript plugin

#### `next.config.ts`
- Next.js framework configuration
- Currently contains default settings
- Can be extended with custom webpack config, redirects, rewrites, etc.

#### `tailwind.config.ts`
- Tailwind CSS configuration
- Defines content paths for Tailwind to scan
- Extends default theme with custom colors
- Uses CSS variables for theming

#### `postcss.config.js`
- PostCSS configuration
- Processes Tailwind CSS and applies Autoprefixer
- Required for Tailwind to work with Next.js

#### `.eslintrc.json`
- ESLint configuration
- Extends Next.js recommended rules (`next/core-web-vitals`)
- Enforces code quality and best practices

### Source Files

#### `src/app/layout.tsx`
- **Root Layout Component**: Wraps all pages in the application
- Defines the HTML structure (`<html>`, `<body>`)
- Contains metadata configuration (title, description)
- Imports global CSS styles
- Required in App Router - all pages use this layout

#### `src/app/page.tsx`
- **Home Page Component**: The main landing page (`/`)
- Server Component by default (can be async)
- Uses Tailwind CSS classes for styling
- Can be edited to customize the homepage

#### `src/app/globals.css`
- **Global Stylesheet**: Contains global CSS rules
- Includes Tailwind directives (`@tailwind base/components/utilities`)
- Defines CSS custom properties for theming
- Supports dark mode via media queries

#### `src/components/`
- Directory for reusable React components
- Currently empty - add your components here
- Components can be Server Components or Client Components (with `'use client'`)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Supabase account (for database)

### Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up Supabase**:
   - Create a new Supabase project at [supabase.com](https://supabase.com)
   - Run the SQL schema from `src/lib/database/schema.sql` in your Supabase SQL editor
   - Copy your project URL and anon key

3. **Configure environment variables**:
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` and add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

### Login (POC Mode)

The app uses mock OTP authentication for POC:
- **OTP Code**: Always use `123456`
- **Phone Numbers**: Use any phone number (e.g., `+1234567890`)
- **Roles**: Select Admin, Doctor, or Patient

### Mock Users (for testing)

You can use these phone numbers with role selection:
- Admin: `+1234567890` (admin@clinic.com)
- Doctor: `+1234567891` (doctor@clinic.com)
- Patient: `+1234567892` (patient@example.com)

## Project Features

### Core Stack
- ✅ **Next.js 16+** - Latest Next.js with App Router
- ✅ **TypeScript** - Type-safe development
- ✅ **Tailwind CSS** - Utility-first CSS framework
- ✅ **ESLint** - Code linting and quality checks
- ✅ **Supabase** - PostgreSQL database with real-time capabilities
- ✅ **Zustand** - Lightweight state management

### Features
- ✅ **Mock OTP Authentication** - Frontend-only auth for POC
- ✅ **Role-Based Access Control** - Admin, Doctor, Patient roles
- ✅ **Clinic & Doctor Management** - Admin CRUD operations
- ✅ **Token-Based Queue System** - Sequential token numbers per doctor
- ✅ **Online Booking** - Patients can book appointments
- ✅ **Walk-in QR Codes** - Generate QR codes for walk-in patients
- ✅ **Real-time Queue Updates** - Live updates via Supabase subscriptions

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation, design decisions, and upgrade paths.

## Key Files

- `src/lib/auth/mock-auth.ts` - Mock OTP authentication system
- `src/lib/database/queries.ts` - Database query functions
- `src/lib/database/schema.sql` - Database schema
- `src/middleware.ts` - Route protection middleware
- `src/types/` - TypeScript type definitions

## Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Project Structure
- `src/app/` - Next.js App Router pages
- `src/components/` - React components
- `src/lib/` - Utility functions and configurations
- `src/types/` - TypeScript type definitions

## Production Upgrade Path

This is a POC. For production, consider:
1. Replace mock auth with real OTP service (Twilio, AWS SNS)
2. Add input validation and error handling
3. Configure Supabase RLS policies
4. Add rate limiting and security measures
5. Implement proper logging and monitoring

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed upgrade recommendations.
