-- ============================================================================
-- Migration: 0008_profile_avatars.sql
-- Purpose:   Add avatar_url column to public.profiles and create the public
--            Supabase Storage bucket ("avatars") with 5 MB limit, strict
--            image MIME allowlist, and owner-only write RLS policies.
-- Safe to run on top of 0001-0007 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Add avatar_url to public.profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS avatar_url text;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_avatar_url_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_avatar_url_check
    CHECK (avatar_url IS NULL OR char_length(btrim(avatar_url)) BETWEEN 10 AND 500);

-- 2. Create public avatars bucket (5 MB max, JPG/PNG/WebP only)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 3. Storage RLS policies (SELECT for all, INSERT/UPDATE/DELETE strictly own folder)
DROP POLICY IF EXISTS "avatars_select_public" ON storage.objects;
CREATE POLICY "avatars_select_public"
  ON storage.objects
  FOR SELECT
  TO authenticated, anon
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "avatars_insert_own" ON storage.objects;
CREATE POLICY "avatars_insert_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "avatars_update_own" ON storage.objects;
CREATE POLICY "avatars_update_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "avatars_delete_own" ON storage.objects;
CREATE POLICY "avatars_delete_own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
