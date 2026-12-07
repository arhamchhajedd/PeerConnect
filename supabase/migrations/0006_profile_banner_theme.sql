-- ============================================================================
-- Migration: 0006_profile_banner_theme.sql
-- Purpose:   Persist each student's chosen light pastel gradient banner theme
--            on public.profiles.
-- Safe to run on top of 0001-0005 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS banner_theme text;

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_banner_theme_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_banner_theme_check
    CHECK (
      banner_theme IS NULL
      OR banner_theme IN ('sky', 'pink', 'peach', 'mint', 'lavender')
    );
