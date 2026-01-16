# Route Protection Documentation

## Overview

The QUE SYSTEM implements role-based route protection at two levels:
1. **Server-side**: Next.js middleware (runs before page loads)
2. **Client-side**: React hooks (additional protection in components)

## Server-Side Protection (Middleware)

### How It Works

The middleware (`src/middleware.ts`) runs on every request and:
1. Checks if route is public → allows access
2. Validates session from cookies → redirects to login if not authenticated
3. Checks user role → redirects to role home if unauthorized
4. Allows access if all checks pass

### Protected Routes

- `/admin` → Requires `admin` role
- `/doctor` → Requires `doctor` role
- `/patient` → Requires `patient` role
- `/login` → Public (no auth required)
- `/` → Public (redirects based on auth status)

### Example Redirects

#### Unauthenticated User
```
User visits: /admin
Middleware: No session found
Redirect: /login?redirect=/admin
```

#### Wrong Role
```
User (patient) visits: /admin
Middleware: User has 'patient' role, requires 'admin'
Redirect: /patient
```

#### Correct Role
```
User (admin) visits: /admin
Middleware: User has 'admin' role, access granted
Result: Page loads normally
```

## Client-Side Protection (Hooks)

### useRouteProtection Hook

Protects a route component by redirecting unauthorized users.

```typescript
import { useRouteProtection } from '@/lib/auth/route-protection';

export default function AdminPage() {
  // Redirects to login or role home if unauthorized
  useRouteProtection('admin');
  
  return <div>Admin Content</div>;
}
```

### useHasRole Hook

Checks if user has a specific role (doesn't redirect).

```typescript
import { useHasRole } from '@/lib/auth/route-protection';

export default function SomePage() {
  const isAdmin = useHasRole('admin');
  
  return (
    <div>
      {isAdmin && <AdminOnlyContent />}
      <PublicContent />
    </div>
  );
}
```

### useIsAuthenticated Hook

Checks if user is authenticated.

```typescript
import { useIsAuthenticated } from '@/lib/auth/route-protection';

export default function SomePage() {
  const isAuth = useIsAuthenticated();
  
  return <div>{isAuth ? 'Logged in' : 'Not logged in'}</div>;
}
```

## Implementation Examples

### Example 1: Protected Admin Page

```typescript
'use client';

import { useRouteProtection } from '@/lib/auth/route-protection';
import { Layout } from '@/components/shared/Layout';

export default function AdminPage() {
  // Protect route - redirects if not admin
  useRouteProtection('admin');
  
  return (
    <Layout title="Admin Dashboard">
      <h1>Admin Only Content</h1>
    </Layout>
  );
}
```

### Example 2: Conditional Rendering Based on Role

```typescript
'use client';

import { useHasRole } from '@/lib/auth/route-protection';

export default function Dashboard() {
  const isAdmin = useHasRole('admin');
  const isDoctor = useHasRole('doctor');
  const isPatient = useHasRole('patient');
  
  return (
    <div>
      {isAdmin && <AdminPanel />}
      {isDoctor && <DoctorPanel />}
      {isPatient && <PatientPanel />}
    </div>
  );
}
```

### Example 3: Manual Redirect

```typescript
'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/auth/auth-store';
import { getRedirectUrl } from '@/lib/auth/route-protection';

export default function SomePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  
  const handleUnauthorizedAction = () => {
    const redirectUrl = getRedirectUrl('/some-protected-page', user?.role);
    router.push(redirectUrl);
  };
  
  return <button onClick={handleUnauthorizedAction}>Action</button>;
}
```

## Helper Functions

### Server-Side (Middleware)

Located in `src/lib/auth/middleware-auth.ts`:

- `isPublicRoute(pathname)` - Check if route is public
- `isAuthenticated(request)` - Check if user is authenticated
- `getUserRole(request)` - Get user role from request
- `getRequiredRoleForRoute(pathname)` - Get required role for route
- `getUnauthorizedRedirect(request, pathname)` - Get login redirect URL
- `getRoleRedirect(request, role)` - Get role home URL

### Client-Side

Located in `src/lib/auth/route-protection.ts`:

- `useRouteProtection(role)` - Hook to protect route
- `useHasRole(role)` - Hook to check role
- `useIsAuthenticated()` - Hook to check authentication
- `getRedirectUrl(path, role)` - Get redirect URL

## Flow Diagram

```
Request → Middleware
    ↓
Is Public Route?
    ├─ Yes → Allow Access
    └─ No → Check Authentication
            ├─ Not Authenticated → Redirect to /login?redirect=...
            └─ Authenticated → Check Role
                              ├─ Wrong Role → Redirect to /{userRole}
                              └─ Correct Role → Allow Access
```

## Security Notes

### Current Implementation (POC)
- ✅ Server-side middleware protection
- ✅ Client-side hook protection
- ✅ Session validation
- ✅ Role-based redirects
- ⚠️ Cookie-based sessions (not httpOnly)
- ⚠️ No CSRF protection
- ⚠️ No rate limiting

### Production Requirements
- [ ] Use httpOnly cookies for sessions
- [ ] Add CSRF tokens
- [ ] Implement rate limiting
- [ ] Add audit logging
- [ ] Use secure session storage
- [ ] Add session refresh mechanism

## Testing

### Test Cases

1. **Unauthenticated Access**
   - Visit `/admin` → Should redirect to `/login?redirect=/admin`
   - Visit `/doctor` → Should redirect to `/login?redirect=/doctor`

2. **Wrong Role Access**
   - Login as patient → Visit `/admin` → Should redirect to `/patient`
   - Login as admin → Visit `/patient` → Should redirect to `/admin`

3. **Correct Role Access**
   - Login as admin → Visit `/admin` → Should load page
   - Login as doctor → Visit `/doctor` → Should load page

4. **Public Routes**
   - Visit `/login` → Should load (no redirect)
   - Visit `/` → Should redirect based on auth status
