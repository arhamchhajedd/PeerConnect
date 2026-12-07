-- ============================================================================
-- Migration: 0003_structured_address_dob_and_id_card.sql
-- Purpose:   Add structured address fields (street_address, city, state,
--            postal_code), date_of_birth, and college ID card photo path
--            to public.profiles, plus a private Supabase Storage bucket
--            ("student-id-cards") with strict owner-only RLS policies.
-- Safe to run on top of 0001 and 0002, and safely re-runnable (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Add new columns to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS date_of_birth date,
  ADD COLUMN IF NOT EXISTS street_address text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS postal_code text,
  ADD COLUMN IF NOT EXISTS id_card_photo_path text;

-- 2. Idempotent validation constraints
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_date_of_birth_check,
  DROP CONSTRAINT IF EXISTS profiles_street_address_check,
  DROP CONSTRAINT IF EXISTS profiles_city_check,
  DROP CONSTRAINT IF EXISTS profiles_state_check,
  DROP CONSTRAINT IF EXISTS profiles_postal_code_check,
  DROP CONSTRAINT IF EXISTS profiles_id_card_photo_path_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_date_of_birth_check
    CHECK (
      date_of_birth IS NULL
      OR (
        date_of_birth >= DATE '1920-01-01'
        AND date_of_birth <= (CURRENT_DATE - INTERVAL '13 years')::date
      )
    ),
  ADD CONSTRAINT profiles_street_address_check
    CHECK (street_address IS NULL OR char_length(btrim(street_address)) BETWEEN 3 AND 160),
  ADD CONSTRAINT profiles_city_check
    CHECK (city IS NULL OR char_length(btrim(city)) BETWEEN 2 AND 80),
  ADD CONSTRAINT profiles_state_check
    CHECK (state IS NULL OR char_length(btrim(state)) BETWEEN 2 AND 80),
  ADD CONSTRAINT profiles_postal_code_check
    CHECK (postal_code IS NULL OR char_length(btrim(postal_code)) BETWEEN 3 AND 20),
  ADD CONSTRAINT profiles_id_card_photo_path_check
    CHECK (id_card_photo_path IS NULL OR char_length(btrim(id_card_photo_path)) BETWEEN 5 AND 300);

COMMENT ON COLUMN public.profiles.id_card_photo_path IS
  'Private storage object path inside the student-id-cards bucket (format: <user_id>/id-card.<ext>).';

-- 3. Create private Supabase Storage bucket for student ID card photos
--    public = false ensures ID cards are NEVER publicly accessible via URL.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'student-id-cards',
  'student-id-cards',
  false,
  5242880, -- 5 MB max
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 4. Owner-only Storage RLS policies (INSERT + SELECT + UPDATE + DELETE for upsert support)
DROP POLICY IF EXISTS "student_id_cards_select_own" ON storage.objects;
CREATE POLICY "student_id_cards_select_own"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'student-id-cards'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "student_id_cards_insert_own" ON storage.objects;
CREATE POLICY "student_id_cards_insert_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'student-id-cards'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "student_id_cards_update_own" ON storage.objects;
CREATE POLICY "student_id_cards_update_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'student-id-cards'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'student-id-cards'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "student_id_cards_delete_own" ON storage.objects;
CREATE POLICY "student_id_cards_delete_own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'student-id-cards'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
