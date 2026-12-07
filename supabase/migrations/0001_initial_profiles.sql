-- ============================================================================
-- Migration: 0001_initial_profiles.sql
-- Purpose:   Create public.profiles table linked 1-to-1 with auth.users,
--            indexes, updated_at trigger, automatic profile creation trigger,
--            and least-privilege Row Level Security (RLS) policies.
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 100),
  email text NOT NULL UNIQUE CHECK (char_length(btrim(email)) BETWEEN 5 AND 254),
  campus_name text NOT NULL CHECK (char_length(btrim(campus_name)) BETWEEN 2 AND 120),
  department text CHECK (department IS NULL OR char_length(btrim(department)) BETWEEN 2 AND 100),
  year_of_study smallint CHECK (year_of_study IS NULL OR year_of_study BETWEEN 1 AND 6),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS
  'Campus student profiles linked 1-to-1 with auth.users.';

-- Index for case-insensitive campus-scoped matching queries
CREATE INDEX IF NOT EXISTS idx_profiles_campus_lower
  ON public.profiles (lower(campus_name));

-- Explicit table privileges for Supabase Data API
REVOKE ALL ON TABLE public.profiles FROM anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

-- Enforce Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Least-privilege RLS policies scoped to the authenticated owner
CREATE POLICY "profiles_select_own"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_insert_own"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);

CREATE POLICY "profiles_update_own"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Automatically maintain updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Automatically provision a profile row when a new auth user signs up.
-- SECURITY DEFINER is required to run from auth.users trigger; direct RPC
-- execution is revoked from PUBLIC, anon, and authenticated.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
  v_campus_name text;
  v_email text;
BEGIN
  v_email := lower(btrim(COALESCE(NEW.email, '')));
  v_full_name := left(btrim(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), 100);
  v_campus_name := left(btrim(COALESCE(NEW.raw_user_meta_data ->> 'campus_name', '')), 120);

  IF char_length(v_full_name) < 2 THEN
    v_full_name := 'Student';
  END IF;

  IF char_length(v_campus_name) < 2 THEN
    v_campus_name := 'Campus Member';
  END IF;

  IF char_length(v_email) >= 5 THEN
    INSERT INTO public.profiles (id, full_name, email, campus_name)
    VALUES (NEW.id, v_full_name, v_email, v_campus_name)
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
