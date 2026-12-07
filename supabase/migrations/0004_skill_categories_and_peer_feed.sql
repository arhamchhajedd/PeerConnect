-- ============================================================================
-- Migration: 0004_skill_categories_and_peer_feed.sql
-- Purpose:   Add skill categories to public.user_skills, backfill existing
--            rows, add matching indexes, and create a secure, campus-scoped
--            RPC (public.list_campus_peers) for infinite-scroll discovery
--            without exposing private PII (phone, address, DOB, ID card path).
-- Safe to run on top of 0001, 0002, and 0003 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Add category column to public.user_skills
ALTER TABLE public.user_skills
  ADD COLUMN IF NOT EXISTS category text NOT NULL DEFAULT 'Other';

ALTER TABLE public.user_skills
  DROP CONSTRAINT IF EXISTS user_skills_category_check;

ALTER TABLE public.user_skills
  ADD CONSTRAINT user_skills_category_check
    CHECK (
      category IN (
        'Coding',
        'Maths',
        'English',
        'Science',
        'Design',
        'Communication',
        'Business',
        'Languages',
        'Other'
      )
    );

-- 2. Backfill existing skills into clean categories
UPDATE public.user_skills
SET category = CASE
  WHEN lower(skill_name) ~ '(python|javascript|typescript|react|next|node|java|c\+\+|coding|programming|sql|web|app|data structure|algorithm|git|rust|go|html|css)' THEN 'Coding'
  WHEN lower(skill_name) ~ '(math|calculus|algebra|geometry|statistic|probability|trigonometry|discrete)' THEN 'Maths'
  WHEN lower(skill_name) ~ '(english|writing|essay|grammar|literature|reading|ielts|toefl)' THEN 'English'
  WHEN lower(skill_name) ~ '(physics|chemistry|biology|science|electronics|mechanics|thermodynamics)' THEN 'Science'
  WHEN lower(skill_name) ~ '(design|figma|ui|ux|photoshop|illustrator|video|editing|art|drawing)' THEN 'Design'
  WHEN lower(skill_name) ~ '(speaking|presentation|debate|interview|communication|leadership)' THEN 'Communication'
  WHEN lower(skill_name) ~ '(finance|accounting|marketing|economics|excel|business|management)' THEN 'Business'
  WHEN lower(skill_name) ~ '(hindi|spanish|french|german|japanese|korean|marathi|tamil|language)' THEN 'Languages'
  ELSE 'Other'
END
WHERE category = 'Other';

-- 3. Composite index for fast categorized infinite-scroll queries
CREATE INDEX IF NOT EXISTS idx_user_skills_type_category_created
  ON public.user_skills (skill_type, category, created_at DESC);

-- 4. Secure campus-scoped peer discovery RPC
--    Returns ONLY non-PII profile fields for onboarded students on the
--    caller's own campus, excluding the caller themselves.
CREATE OR REPLACE FUNCTION public.list_campus_peers(
  p_skill_type text,
  p_category text DEFAULT NULL,
  p_limit integer DEFAULT 10,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  skill_id uuid,
  user_id uuid,
  display_name text,
  campus_name text,
  department text,
  year_of_study smallint,
  bio text,
  has_id_card boolean,
  skill_name text,
  category text,
  skill_type text,
  proficiency text,
  created_at timestamptz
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

  IF v_caller_campus IS NULL OR char_length(v_caller_campus) < 2 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    us.id AS skill_id,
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
    us.skill_name,
    us.category,
    us.skill_type,
    us.proficiency,
    us.created_at
  FROM public.user_skills AS us
  INNER JOIN public.profiles AS p
    ON p.id = us.user_id
  WHERE p.onboarding_completed = true
    AND p.id <> v_caller_id
    AND lower(btrim(p.campus_name)) = v_caller_campus
    AND us.skill_type = p_skill_type
    AND (
      p_category IS NULL
      OR p_category = ''
      OR p_category = 'All'
      OR us.category = p_category
    )
  ORDER BY us.created_at DESC, us.id DESC
  LIMIT v_safe_limit
  OFFSET v_safe_offset;
END;
$$;

REVOKE ALL ON FUNCTION public.list_campus_peers(text, text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_campus_peers(text, text, integer, integer) TO authenticated;
