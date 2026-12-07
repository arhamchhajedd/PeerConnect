-- ============================================================================
-- Migration: 0002_onboarding_and_skills.sql
-- Purpose:   Support email+password signup followed by multi-step onboarding:
--              Step 1: Personal details (first_name, last_name, phone, address)
--              Step 2: College details (campus_name, department, year_of_study, student_id)
--              Step 3: Skills to teach & learn (public.user_skills)
--            Updates public.profiles, handle_new_user() trigger, and creates
--            public.user_skills with indexes and least-privilege RLS policies.
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Evolve public.profiles for step-by-step onboarding
ALTER TABLE public.profiles
  ALTER COLUMN full_name DROP NOT NULL,
  ALTER COLUMN campus_name DROP NOT NULL;

-- Drop old strict NOT NULL-era check constraints if present so NULL is valid before onboarding
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_full_name_check,
  DROP CONSTRAINT IF EXISTS profiles_campus_name_check;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS first_name text,
  ADD COLUMN IF NOT EXISTS last_name text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS address text,
  ADD COLUMN IF NOT EXISTS student_id text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS onboarding_completed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS onboarding_step smallint NOT NULL DEFAULT 1;

-- Add clean validation constraints (allowing NULL until respective onboarding step)
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_full_name_length_check,
  DROP CONSTRAINT IF EXISTS profiles_first_name_check,
  DROP CONSTRAINT IF EXISTS profiles_last_name_check,
  DROP CONSTRAINT IF EXISTS profiles_phone_check,
  DROP CONSTRAINT IF EXISTS profiles_address_check,
  DROP CONSTRAINT IF EXISTS profiles_campus_name_length_check,
  DROP CONSTRAINT IF EXISTS profiles_student_id_check,
  DROP CONSTRAINT IF EXISTS profiles_bio_check,
  DROP CONSTRAINT IF EXISTS profiles_onboarding_step_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_full_name_length_check
    CHECK (full_name IS NULL OR char_length(btrim(full_name)) BETWEEN 2 AND 100),
  ADD CONSTRAINT profiles_first_name_check
    CHECK (first_name IS NULL OR char_length(btrim(first_name)) BETWEEN 1 AND 50),
  ADD CONSTRAINT profiles_last_name_check
    CHECK (last_name IS NULL OR char_length(btrim(last_name)) BETWEEN 1 AND 50),
  ADD CONSTRAINT profiles_phone_check
    CHECK (phone IS NULL OR char_length(btrim(phone)) BETWEEN 7 AND 20),
  ADD CONSTRAINT profiles_address_check
    CHECK (address IS NULL OR char_length(btrim(address)) BETWEEN 5 AND 300),
  ADD CONSTRAINT profiles_campus_name_length_check
    CHECK (campus_name IS NULL OR char_length(btrim(campus_name)) BETWEEN 2 AND 120),
  ADD CONSTRAINT profiles_student_id_check
    CHECK (student_id IS NULL OR char_length(btrim(student_id)) BETWEEN 2 AND 50),
  ADD CONSTRAINT profiles_bio_check
    CHECK (bio IS NULL OR char_length(btrim(bio)) <= 500),
  ADD CONSTRAINT profiles_onboarding_step_check
    CHECK (onboarding_step BETWEEN 1 AND 3);

-- Index for quick filtering of onboarded campus peers
CREATE INDEX IF NOT EXISTS idx_profiles_onboarding_campus
  ON public.profiles (onboarding_completed, lower(campus_name))
  WHERE onboarding_completed = true;

-- 2. Update auth trigger so email+password signup creates a clean starter profile
--    without placeholder strings; onboarding fills in personal & college details.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_email text;
BEGIN
  v_email := lower(btrim(COALESCE(NEW.email, '')));

  IF char_length(v_email) >= 5 THEN
    INSERT INTO public.profiles (id, email, onboarding_completed, onboarding_step)
    VALUES (NEW.id, v_email, false, 1)
    ON CONFLICT (id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- 3. Create public.user_skills table for Onboarding Step 3 & Peer Matching
CREATE TABLE IF NOT EXISTS public.user_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  skill_name text NOT NULL CHECK (char_length(btrim(skill_name)) BETWEEN 2 AND 60),
  skill_type text NOT NULL CHECK (skill_type IN ('teach', 'learn')),
  proficiency text NOT NULL CHECK (proficiency IN ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.user_skills IS
  'Skills each student can teach or wants to learn on PeerConnect.';

-- Prevent duplicate skills of the same type (case-insensitive) per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_skills_unique_per_user
  ON public.user_skills (user_id, lower(btrim(skill_name)), skill_type);

-- Indexes for fast profile loading and complementary skill matching
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id
  ON public.user_skills (user_id);

CREATE INDEX IF NOT EXISTS idx_user_skills_matching_lookup
  ON public.user_skills (skill_type, lower(btrim(skill_name)));

-- Explicit Data API table privileges
REVOKE ALL ON TABLE public.user_skills FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_skills TO authenticated;

-- Enforce Row Level Security on public.user_skills
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_skills_select_own" ON public.user_skills;
CREATE POLICY "user_skills_select_own"
  ON public.user_skills
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "user_skills_insert_own" ON public.user_skills;
CREATE POLICY "user_skills_insert_own"
  ON public.user_skills
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "user_skills_update_own" ON public.user_skills;
CREATE POLICY "user_skills_update_own"
  ON public.user_skills
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "user_skills_delete_own" ON public.user_skills;
CREATE POLICY "user_skills_delete_own"
  ON public.user_skills
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);
