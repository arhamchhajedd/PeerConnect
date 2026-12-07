-- ============================================================================
-- Migration: 0013_swap_reviews_and_ratings.sql
-- Purpose:   Create public.swap_reviews (1-5 star rating + short review),
--            atomic complete_swap_and_review RPC, and enrich
--            get_student_public_profile & list_my_swaps with real average
--            ratings, review counts, and review lists.
-- Safe to run on top of 0001-0012 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Create public.swap_reviews table
CREATE TABLE IF NOT EXISTS public.swap_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swap_id uuid NOT NULL REFERENCES public.swap_requests(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reviewee_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text text CHECK (review_text IS NULL OR char_length(btrim(review_text)) <= 300),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT swap_reviews_no_self_review CHECK (reviewer_id <> reviewee_id),
  CONSTRAINT swap_reviews_unique_per_swap_reviewer UNIQUE (swap_id, reviewer_id)
);

COMMENT ON TABLE public.swap_reviews IS
  'Post-swap 1-5 star ratings and short reviews left by matched campus peers.';

CREATE INDEX IF NOT EXISTS idx_swap_reviews_reviewee_created
  ON public.swap_reviews (reviewee_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_swap_reviews_swap_id
  ON public.swap_reviews (swap_id);

-- 2. Explicit Data API privileges & RLS
REVOKE ALL ON TABLE public.swap_reviews FROM anon;
GRANT SELECT, INSERT ON TABLE public.swap_reviews TO authenticated;

ALTER TABLE public.swap_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "swap_reviews_select_authenticated" ON public.swap_reviews;
CREATE POLICY "swap_reviews_select_authenticated"
  ON public.swap_reviews
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "swap_reviews_insert_participant" ON public.swap_reviews;
CREATE POLICY "swap_reviews_insert_participant"
  ON public.swap_reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = reviewer_id
    AND EXISTS (
      SELECT 1
      FROM public.swap_requests AS sr
      WHERE sr.id = swap_reviews.swap_id
        AND sr.status = 'completed'
        AND (
          (sr.requester_id = (SELECT auth.uid()) AND sr.recipient_id = reviewee_id)
          OR (sr.recipient_id = (SELECT auth.uid()) AND sr.requester_id = reviewee_id)
        )
    )
  );

-- 3. Atomic RPC: complete_swap_and_review
--    Marks an 'accepted' swap as 'completed' AND submits the caller's 1-5 star
--    review. Also lets the second participant submit their review if the first
--    participant already marked the swap 'completed'.
CREATE OR REPLACE FUNCTION public.complete_swap_and_review(
  p_swap_id uuid,
  p_rating smallint,
  p_review_text text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_req record;
  v_reviewee_id uuid;
  v_clean_review text := NULLIF(btrim(COALESCE(p_review_text, '')), '');
  v_review_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED: Please log in.';
  END IF;

  IF p_rating IS NULL OR p_rating < 1 OR p_rating > 5 THEN
    RAISE EXCEPTION 'INVALID_RATING: Please select a rating between 1 and 5 stars.';
  END IF;

  IF v_clean_review IS NOT NULL AND char_length(v_clean_review) > 300 THEN
    RAISE EXCEPTION 'INVALID_REVIEW: Review must be 300 characters or fewer.';
  END IF;

  SELECT *
  INTO v_req
  FROM public.swap_requests AS sr
  WHERE sr.id = p_swap_id
    AND (sr.requester_id = v_user_id OR sr.recipient_id = v_user_id);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: Swap not found.';
  END IF;

  IF v_req.status NOT IN ('accepted', 'completed') THEN
    RAISE EXCEPTION 'INVALID_STATE: Only accepted or completed swaps can be reviewed.';
  END IF;

  v_reviewee_id := CASE
    WHEN v_req.requester_id = v_user_id THEN v_req.recipient_id
    ELSE v_req.requester_id
  END;

  IF EXISTS (
    SELECT 1
    FROM public.swap_reviews AS r
    WHERE r.swap_id = p_swap_id
      AND r.reviewer_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'ALREADY_REVIEWED: You have already rated this swap.';
  END IF;

  IF v_req.status = 'accepted' THEN
    UPDATE public.swap_requests
    SET status = 'completed'
    WHERE id = p_swap_id;
  END IF;

  INSERT INTO public.swap_reviews (
    swap_id,
    reviewer_id,
    reviewee_id,
    rating,
    review_text
  )
  VALUES (
    p_swap_id,
    v_user_id,
    v_reviewee_id,
    p_rating,
    v_clean_review
  )
  RETURNING id INTO v_review_id;

  RETURN v_review_id;
END;
$$;

REVOKE ALL ON FUNCTION public.complete_swap_and_review(uuid, smallint, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.complete_swap_and_review(uuid, smallint, text) TO authenticated;

-- 4. Enrich list_my_swaps with has_reviewed boolean
DROP FUNCTION IF EXISTS public.list_my_swaps();

CREATE OR REPLACE FUNCTION public.list_my_swaps()
RETURNS TABLE (
  id uuid,
  requester_id uuid,
  recipient_id uuid,
  offered_skill text,
  requested_skill text,
  cover_letter text,
  status text,
  created_at timestamptz,
  responded_at timestamptz,
  peer_id uuid,
  peer_name text,
  peer_campus text,
  peer_department text,
  peer_year smallint,
  peer_avatar_url text,
  peer_has_id_card boolean,
  has_reviewed boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED: Please log in.';
  END IF;

  RETURN QUERY
  SELECT
    sr.id,
    sr.requester_id,
    sr.recipient_id,
    sr.offered_skill,
    sr.requested_skill,
    sr.cover_letter,
    sr.status,
    sr.created_at,
    sr.responded_at,
    p.id AS peer_id,
    COALESCE(
      NULLIF(btrim(p.full_name), ''),
      NULLIF(btrim(concat_ws(' ', p.first_name, p.last_name)), ''),
      'Campus Student'
    ) AS peer_name,
    p.campus_name AS peer_campus,
    p.department AS peer_department,
    p.year_of_study AS peer_year,
    p.avatar_url AS peer_avatar_url,
    (p.id_card_photo_path IS NOT NULL) AS peer_has_id_card,
    EXISTS (
      SELECT 1
      FROM public.swap_reviews AS r
      WHERE r.swap_id = sr.id
        AND r.reviewer_id = v_user_id
    ) AS has_reviewed
  FROM public.swap_requests AS sr
  INNER JOIN public.profiles AS p
    ON p.id = CASE
      WHEN sr.requester_id = v_user_id THEN sr.recipient_id
      ELSE sr.requester_id
    END
  WHERE sr.requester_id = v_user_id
     OR sr.recipient_id = v_user_id
  ORDER BY sr.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.list_my_swaps() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_my_swaps() TO authenticated;

-- 5. Enrich get_student_public_profile with average_rating, reviews_count, and reviews jsonb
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
  average_rating numeric,
  reviews_count integer,
  reviews jsonb,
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
    (
      SELECT ROUND(AVG(r.rating)::numeric, 1)
      FROM public.swap_reviews AS r
      WHERE r.reviewee_id = p.id
    ) AS average_rating,
    (
      SELECT COUNT(*)::integer
      FROM public.swap_reviews AS r
      WHERE r.reviewee_id = p.id
    ) AS reviews_count,
    COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', r.id,
            'rating', r.rating,
            'review_text', r.review_text,
            'created_at', r.created_at,
            'reviewer_id', rp.id,
            'reviewer_name', COALESCE(
              NULLIF(btrim(rp.full_name), ''),
              NULLIF(btrim(concat_ws(' ', rp.first_name, rp.last_name)), ''),
              'Campus Student'
            ),
            'reviewer_avatar_url', rp.avatar_url,
            'offered_skill', sr.offered_skill,
            'requested_skill', sr.requested_skill
          )
          ORDER BY r.created_at DESC
        )
        FROM public.swap_reviews AS r
        INNER JOIN public.profiles AS rp ON rp.id = r.reviewer_id
        INNER JOIN public.swap_requests AS sr ON sr.id = r.swap_id
        WHERE r.reviewee_id = p.id
      ),
      '[]'::jsonb
    ) AS reviews,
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
