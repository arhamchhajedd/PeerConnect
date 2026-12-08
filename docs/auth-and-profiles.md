# Authentication & Profiles Setup

## 1. Apply the Initial Database Migration

Copy and paste the contents of `supabase/migrations/0001_initial_profiles.sql` into **Supabase Dashboard → SQL Editor** and run it.

This migration creates:

- `public.profiles` linked 1-to-1 with `auth.users(id)` (`ON DELETE CASCADE`)
- `idx_profiles_campus_lower` index for case-insensitive campus matching
- `set_profiles_updated_at` trigger to maintain `updated_at`
- `on_auth_user_created` trigger (`handle_new_user`) to automatically create a profile row on signup (with direct RPC execution revoked from `PUBLIC`, `anon`, and `authenticated`)
- Least-privilege RLS policies (`profiles_select_own`, `profiles_insert_own`, `profiles_update_own`)

## 2. Configure Supabase Auth URLs

In **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (update to your production domain when deployed)
- **Additional Redirect URLs:** `http://localhost:3000/auth/callback`

## 3. Auth Flow Summary

- **Sign Up (`/signup`):** Server Action `signUpAction` validates input on the server, optionally enforces `ALLOWED_CAMPUS_DOMAINS`, and calls `supabase.auth.signUp()`.
- **Email Verification (`/auth/callback`):** Exchanges the PKCE `code` for a session cookie and redirects safely to `/dashboard`.
- **Log In (`/login`):** Server Action `signInAction` validates input and signs in via `supabase.auth.signInWithPassword()`.
- **Route Protection (`proxy.ts` + `lib/supabase/proxy.ts`):** Uses `supabase.auth.getClaims()` to guard `/dashboard` and redirect authenticated users away from `/login` and `/signup`.
- **Dashboard (`/dashboard`):** Verifies the user via `supabase.auth.getUser()`, fetches their real row from `public.profiles`, and provides a working `signOutAction`.
