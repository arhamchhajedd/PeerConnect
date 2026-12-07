-- ============================================================================
-- Migration: 0007_peer_feed_scope_and_self_guard.sql
-- Purpose:   Add p_scope ('campus' | 'all') to public.list_campus_peers so
--            students can toggle between strict same-campus peers and all
--            onboarded students (with same-campus peers ranked first), while
--            strictly excluding the signed-in user (p.id <> auth.uid()).
-- Safe to run on top of 0005 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

DROP FUNCTION IF EXISTS public.list_campus_peers(text, text, integer, integer);
DROP FUNCTION IF EXISTS public.list_campus_peers(text, text, integer, integer, text);

CREATE OR REPLACE FUNCTION public.list_campus_peers(
  p_skill_type text,
  p_category text DEFAULT NULL,
  p_limit integer DEFAULT 10,
  p_offset integer DEFAULT 0,
  p_scope text DEFAULT 'all'
)
RETURNS TABLE (
  user_id uuid,
  display_name text,
  campus_name text,
  department text,
  year_of_study smallint,
  bio text,
  has_id_card boolean,
  skill_type text,
  skills jsonb,
  latest_skill_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_caller_campus text;
  v_safe_limit integer := LEAST(GREATEST(COALESCE(p_limit, 10), 1), 25);
  v_safe_offset integer := GREATEST(COALESCE(p_offset, 0), 0);
  v_safe_scope text := CASE WHEN p_scope = 'campus' THEN 'campus' ELSE 'all' END;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF p_skill_type NOT IN ('teach', 'learn') THEN
    RAISE EXCEPTION 'Invalid skill type';
  END IF;

  SELECT lower(btrim(p.campus_name))
  INTO v_caller_campus
  FROM public.profiles AS p
  WHERE p.id = v_caller_id;

  IF v_safe_scope = 'campus' AND (v_caller_campus IS NULL OR char_length(v_caller_campus) < 2) THEN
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
    p.bio,
    (p.id_card_photo_path IS NOT NULL) AS has_id_card,
    p_skill_type AS skill_type,
    jsonb_agg(
      jsonb_build_object(
        'id', us.id,
        'skill_name', us.skill_name,
        'category', us.category,
        'proficiency', us.proficiency
      )
      ORDER BY us.created_at DESC, us.id DESC
    ) AS skills,
    MAX(us.created_at) AS latest_skill_at
  FROM public.profiles AS p
  INNER JOIN public.user_skills AS us
    ON us.user_id = p.id
  WHERE p.onboarding_completed = true
    AND p.id <> v_caller_id
    AND us.skill_type = p_skill_type
    AND (
      v_safe_scope = 'all'
      OR lower(btrim(COALESCE(p.campus_name, ''))) = v_caller_campus
    )
    AND (
      p_category IS NULL
      OR p_category = ''
      OR p_category = 'All'
      OR us.category = p_category
    )
  GROUP BY
    p.id,
    p.full_name,
    p.first_name,
    p.last_name,
    p.campus_name,
    p.department,
    p.year_of_study,
    p.bio,
    p.id_card_photo_path
  ORDER BY
    CASE
      WHEN v_caller_campus IS NOT NULL
        AND lower(btrim(COALESCE(p.campus_name, ''))) = v_caller_campus
      THEN 0
      ELSE 1
    END ASC,
    MAX(us.created_at) DESC,
    p.id DESC
  LIMIT v_safe_limit
  OFFSET v_safe_offset;
END;
$$;

REVOKE ALL ON FUNCTION public.list_campus_peers(text, text, integer, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_campus_peers(text, text, integer, integer, text) TO authenticated;
