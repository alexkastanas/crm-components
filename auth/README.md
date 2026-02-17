# CRM Auth Components

Reusable authentication components for CRM applications.

## Features

- Supabase authentication integration
- Login and Registration pages
- Session management hooks
- Route protection middleware
- Password reset flow

## Installation

```bash
npm install @supabase/ssr @supabase/supabase-js
```

## Usage

### 1. Wrap your app with AuthProvider

In your `app/layout.tsx` or `app/providers.tsx`:

```tsx
import { AuthProvider } from '@crm-components/auth'

export function Providers({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
```

### 2. Add middleware for route protection

Create `src/middleware.ts`:

```ts
import { createMiddleware } from '@crm-components/auth/middleware'

export const middleware = createMiddleware()

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}
```

### 3. Use auth hooks in your components

```tsx
import { useAuth } from '@crm-components/auth'

function MyComponent() {
  const { user, signOut } = useAuth()
  
  return (
    <div>
      <p>Welcome, {user?.email}</p>
      <button onClick={signOut}>Sign out</button>
    </div>
  )
}
```

## Components

### AuthProvider
Context provider that manages authentication state.

### LoginPage
Ready-to-use login page with:
- Email/password form
- Password visibility toggle
- "Remember me" checkbox
- Social login buttons (Google, GitHub)
- Redirect support

### RegisterPage
Registration page with:
- Full name, email, password fields
- Password confirmation
- Terms of service checkbox
- Email confirmation handling
- Social signup options

## Hooks

### useAuth()
Returns authentication context:
- `user` - Current user or null
- `session` - Current session or null
- `loading` - Loading state
- `signIn(email, password)` - Sign in
- `signUp(email, password, fullName)` - Sign up
- `signOut()` - Sign out
- `resetPassword(email)` - Send password reset email
- `updatePassword(newPassword)` - Update password

### useRequireAuth(redirectTo)
Redirects to login if not authenticated.

### useOptionalAuth()
Returns user if authenticated (no redirect).

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## Styling

Components use Tailwind CSS with the Stitch design system:
- Primary color: `#22D3EE` (teal)
- Sidebar background: `#1E293B` (dark)
- Font: System sans-serif

Override styles using Tailwind utility classes or CSS variables.
