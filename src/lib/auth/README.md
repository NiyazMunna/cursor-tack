# Mock OTP Authentication - POC Implementation

## ⚠️ WARNING: POC ONLY - NOT FOR PRODUCTION

This authentication system is designed for Proof of Concept (POC) purposes only. It is **NOT secure** and should **NOT** be used in production without significant modifications.

## Features

### 1. OTP Generation
- Generates random 6-digit OTP
- **POC ONLY**: OTP is displayed on screen (not sent via SMS)
- OTP expires after 10 minutes

### 2. Role Assignment
Role is automatically determined from phone number prefix:
- **Phone starts with `999`** → Admin role
- **Phone starts with `888`** → Doctor role
- **Other numbers** → Patient role

### 3. User Management
- Creates or fetches user from Supabase `users` table
- If user doesn't exist, creates new user automatically
- Falls back to local user if Supabase is unavailable

### 4. Session Management
- Stores session in `localStorage`
- Session expires after 24 hours
- No server-side validation (POC only)

## Flow

1. **Enter Phone Number**
   - User enters phone number
   - Role is determined automatically

2. **Generate OTP**
   - 6-digit OTP is generated
   - OTP is displayed on screen (POC only)
   - OTP stored in localStorage with expiration

3. **Verify OTP**
   - User enters OTP
   - OTP is validated in frontend
   - User is created/fetched from Supabase
   - Session is created and stored

4. **Login Complete**
   - User is redirected to role-specific dashboard
   - Session persists in localStorage

## Files

- `mock-auth.ts` - Core authentication logic
- `auth-store.ts` - Zustand store for auth state
- `auth-utils.ts` - Helper utilities

## Usage Example

```typescript
// Request OTP
const result = requestOTP({ phone: '9991234567' });
// Returns: { success: true, otp: '123456', role: 'admin' }

// Verify OTP
const verifyResult = await verifyOTP({ 
  phone: '9991234567', 
  otp: '123456' 
});
// Returns: { success: true, user: {...}, message: 'Login successful' }
```

## Production Upgrade Checklist

- [ ] Replace OTP generation with secure random generator
- [ ] Integrate real SMS service (Twilio, AWS SNS, etc.)
- [ ] Move OTP validation to server-side
- [ ] Implement rate limiting
- [ ] Add CSRF protection
- [ ] Use secure session management (cookies, JWT)
- [ ] Add proper error handling and logging
- [ ] Implement password reset flow
- [ ] Add two-factor authentication
- [ ] Implement account lockout after failed attempts

## Security Notes

**Current Implementation (POC):**
- ❌ OTP visible in UI
- ❌ Frontend-only validation
- ❌ No rate limiting
- ❌ No CSRF protection
- ❌ localStorage sessions (XSS vulnerable)
- ❌ Simple phone prefix role assignment

**Production Requirements:**
- ✅ Server-side OTP generation and validation
- ✅ Real SMS/email delivery
- ✅ Rate limiting and brute force protection
- ✅ Secure session management
- ✅ Proper role-based access control
- ✅ Audit logging
