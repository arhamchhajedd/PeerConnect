-- ============================================================================
-- Migration: 0012_student_public_profile_rpc.sql
-- Purpose:   Create a secure RPC (public.get_student_public_profile) so
--            authenticated students can view another onboarded student's
--            campus profile (banner, avatar, bio, skills, completed swaps)
--            WITHOUT exposing any private PII (phone, email, DOB, address,
--            student_id, or ID card photo path).
-- Safe to run on top of 0001-0011 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

DROP FUNCTION IF EXISTS public.get_student_public_profile(uuid);

CREATE OR REPLACE FUNCTION public.get_student_public_profile(p_user_id uuid)
RETURNS TABLE (
  user_id uuid,
  display_name text,
  campus_name text,
  department text,
  year_of_study smallint,
  city text,
  bio text,
  avatar_url text,
  banner_theme text,
  has_id_card boolean,
  completed_swaps_count integer,
  teach_skills jsonb,
  learn_skills jsonb,
  joined_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    p.id AS user_id,
    COALESCE(
      NULLIF(btrim(p.full_name), ''),
      NULLIF(btrim(concat_ws(' ', p.first_name, p.last_name)), ''),
      'Campus Student'
    ) AS display_name,
    p.campus_name,
    p.department,
    p.year_of_study,
    p.city,
    p.bio,
    p.avatar_url,
    p.banner_theme,
    (p.id_card_photo_path IS NOT NULL) AS has_id_card,
    (
      SELECT COUNT(*)::integer
      FROM public.swap_requests AS sr
      WHERE (sr.requester_id = p.id OR sr.recipient_id = p.id)
        AND sr.status = 'completed'
    ) AS completed_swaps_count,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', us.id,
            'skill_name', us.skill_name,
            'category', us.category,
            'proficiency', us.proficiency
          )
          ORDER BY us.created_at ASC
        )
        FROM public.user_skills AS us
        WHERE us.user_id = p.id
          AND us.skill_type = 'teach'
      ),
      '[]'::jsonb
    ) AS teach_skills,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', us.id,
            'skill_name', us.skill_name,
            'category', us.category,
            'proficiency', us.proficiency
          )
          ORDER BY us.created_at ASC
        )
        FROM public.user_skills AS us
        WHERE us.user_id = p.id
          AND us.skill_type = 'learn'
      ),
      '[]'::jsonb
    ) AS learn_skills,
    p.created_at AS joined_at
  FROM public.profiles AS p
  WHERE p.id = p_user_id
    AND p.onboarding_completed = true
  LIMIT 1;
END;
$$;

REVOKE ALL ON FUNCTION public.get_student_public_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_student_public_profile(uuid) TO authenticated;
