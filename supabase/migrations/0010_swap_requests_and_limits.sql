-- ============================================================================
-- Migration: 0010_swap_requests_and_limits.sql
-- Purpose:   Create public.swap_requests table with cover_letter support,
--            strict anti-spam & fairness limits (5/day, 5 pending outgoing,
--            5 active swaps, 1 active/pending per pair, 24h decline cooldown),
--            participant-only RLS policies, and atomic RPC helpers.
-- Safe to run on top of 0001-0009 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Create public.swap_requests table
CREATE TABLE IF NOT EXISTS public.swap_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  offered_skill text NOT NULL CHECK (char_length(btrim(offered_skill)) BETWEEN 2 AND 60),
  requested_skill text NOT NULL CHECK (char_length(btrim(requested_skill)) BETWEEN 2 AND 60),
  cover_letter text CHECK (cover_letter IS NULL OR char_length(btrim(cover_letter)) <= 600),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled', 'completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CONSTRAINT swap_requests_no_self_swap CHECK (requester_id <> recipient_id)
);

COMMENT ON TABLE public.swap_requests IS
  'Peer-to-peer skill swap requests with cover letters and anti-spam limits.';

-- 2. Indexes & Uniqueness Constraints
-- At most 1 pending or accepted swap between any pair of students at a time
CREATE UNIQUE INDEX IF NOT EXISTS idx_swap_requests_unique_active_pair
  ON public.swap_requests (
    LEAST(requester_id, recipient_id),
    GREATEST(requester_id, recipient_id)
  )
  WHERE status IN ('pending', 'accepted');

CREATE INDEX IF NOT EXISTS idx_swap_requests_requester_created
  ON public.swap_requests (requester_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_swap_requests_recipient_status
  ON public.swap_requests (recipient_id, status, created_at DESC);

-- Maintain updated_at automatically
DROP TRIGGER IF EXISTS set_swap_requests_updated_at ON public.swap_requests;
CREATE TRIGGER set_swap_requests_updated_at
  BEFORE UPDATE ON public.swap_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 3. Explicit privileges & strict participant-only RLS
REVOKE ALL ON TABLE public.swap_requests FROM anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.swap_requests TO authenticated;

ALTER TABLE public.swap_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "swap_requests_select_participant" ON public.swap_requests;
CREATE POLICY "swap_requests_select_participant"
  ON public.swap_requests
  FOR SELECT
  TO authenticated
  USING (
    (SELECT auth.uid()) = requester_id
    OR (SELECT auth.uid()) = recipient_id
  );

DROP POLICY IF EXISTS "swap_requests_insert_requester" ON public.swap_requests;
CREATE POLICY "swap_requests_insert_requester"
  ON public.swap_requests
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = requester_id);

DROP POLICY IF EXISTS "swap_requests_update_participant" ON public.swap_requests;
CREATE POLICY "swap_requests_update_participant"
  ON public.swap_requests
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT auth.uid()) = requester_id
    OR (SELECT auth.uid()) = recipient_id
  )
  WITH CHECK (
    (SELECT auth.uid()) = requester_id
    OR (SELECT auth.uid()) = recipient_id
  );

-- 4. Atomic RPC: create_swap_request (enforces all limits inside Postgres)
CREATE OR REPLACE FUNCTION public.create_swap_request(
  p_recipient_id uuid,
  p_offered_skill text,
  p_requested_skill text,
  p_cover_letter text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_requester_id uuid := auth.uid();
  v_offered text := btrim(COALESCE(p_offered_skill, ''));
  v_requested text := btrim(COALESCE(p_requested_skill, ''));
  v_cover text := NULLIF(btrim(COALESCE(p_cover_letter, '')), '');
  v_daily_count integer;
  v_pending_count integer;
  v_active_count integer;
  v_recent_decline boolean;
  v_pair_exists boolean;
  v_recipient_ready boolean;
  v_new_id uuid;
BEGIN
  IF v_requester_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED: Please log in to send a swap request.';
  END IF;

  IF p_recipient_id IS NULL OR p_recipient_id = v_requester_id THEN
    RAISE EXCEPTION 'INVALID_RECIPIENT: You cannot send a swap request to yourself.';
  END IF;

  IF char_length(v_offered) < 2 OR char_length(v_offered) > 60 THEN
    RAISE EXCEPTION 'INVALID_OFFERED_SKILL: Offered skill must be between 2 and 60 characters.';
  END IF;

  IF char_length(v_requested) < 2 OR char_length(v_requested) > 60 THEN
    RAISE EXCEPTION 'INVALID_REQUESTED_SKILL: Requested skill must be between 2 and 60 characters.';
  END IF;

  IF v_cover IS NOT NULL AND char_length(v_cover) > 600 THEN
    RAISE EXCEPTION 'INVALID_COVER_LETTER: Cover letter must be 600 characters or fewer.';
  END IF;

  -- Verify recipient exists and completed onboarding
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles AS p
    WHERE p.id = p_recipient_id
      AND p.onboarding_completed = true
  )
  INTO v_recipient_ready;

  IF NOT v_recipient_ready THEN
    RAISE EXCEPTION 'RECIPIENT_NOT_FOUND: This student profile is not available.';
  END IF;

  -- Limit 1: No duplicate pending/accepted swap between same two students
  SELECT EXISTS (
    SELECT 1
    FROM public.swap_requests AS sr
    WHERE LEAST(sr.requester_id, sr.recipient_id) = LEAST(v_requester_id, p_recipient_id)
      AND GREATEST(sr.requester_id, sr.recipient_id) = GREATEST(v_requester_id, p_recipient_id)
      AND sr.status IN ('pending', 'accepted')
  )
  INTO v_pair_exists;

  IF v_pair_exists THEN
    RAISE EXCEPTION 'PAIR_EXISTS: You already have a pending or active swap with this student.';
  END IF;

  -- Limit 2: 24-hour cooldown after recipient declined your previous request
  SELECT EXISTS (
    SELECT 1
    FROM public.swap_requests AS sr
    WHERE sr.requester_id = v_requester_id
      AND sr.recipient_id = p_recipient_id
      AND sr.status = 'declined'
      AND COALESCE(sr.responded_at, sr.updated_at) > now() - INTERVAL '24 hours'
  )
  INTO v_recent_decline;

  IF v_recent_decline THEN
    RAISE EXCEPTION 'COOLDOWN_ACTIVE: Please wait 24 hours before requesting this student again.';
  END IF;

  -- Limit 3: Max 5 swap requests per 24 hours
  SELECT COUNT(*)
  INTO v_daily_count
  FROM public.swap_requests AS sr
  WHERE sr.requester_id = v_requester_id
    AND sr.created_at > now() - INTERVAL '24 hours';

  IF v_daily_count >= 5 THEN
    RAISE EXCEPTION 'DAILY_LIMIT_REACHED: You have reached your daily limit of 5 swap requests (resets after 24 hours).';
  END IF;

  -- Limit 4: Max 5 pending outgoing requests at once
  SELECT COUNT(*)
  INTO v_pending_count
  FROM public.swap_requests AS sr
  WHERE sr.requester_id = v_requester_id
    AND sr.status = 'pending';

  IF v_pending_count >= 5 THEN
    RAISE EXCEPTION 'PENDING_LIMIT_REACHED: You already have 5 pending outgoing requests. Cancel one or wait for a response.';
  END IF;

  -- Limit 5: Max 5 active (accepted) swaps simultaneously
  SELECT COUNT(*)
  INTO v_active_count
  FROM public.swap_requests AS sr
  WHERE (sr.requester_id = v_requester_id OR sr.recipient_id = v_requester_id)
    AND sr.status = 'accepted';

  IF v_active_count >= 5 THEN
    RAISE EXCEPTION 'ACTIVE_LIMIT_REACHED: You already have 5 active swaps. Complete one before starting a new swap.';
  END IF;

  INSERT INTO public.swap_requests (
    requester_id,
    recipient_id,
    offered_skill,
    requested_skill,
    cover_letter,
    status
  )
  VALUES (
    v_requester_id,
    p_recipient_id,
    v_offered,
    v_requested,
    v_cover,
    'pending'
  )
  RETURNING id INTO v_new_id;

  RETURN v_new_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_swap_request(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_swap_request(uuid, text, text, text) TO authenticated;

-- 5. Atomic RPC: respond_to_swap_request (strict role & state-machine enforcement)
CREATE OR REPLACE FUNCTION public.respond_to_swap_request(
  p_request_id uuid,
  p_action text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_req record;
  v_active_count integer;
  v_next_status text;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'AUTH_REQUIRED: Please log in.';
  END IF;

  IF p_action NOT IN ('accept', 'decline', 'cancel', 'complete') THEN
    RAISE EXCEPTION 'INVALID_ACTION: Unsupported swap action.';
  END IF;

  SELECT *
  INTO v_req
  FROM public.swap_requests AS sr
  WHERE sr.id = p_request_id
    AND (sr.requester_id = v_user_id OR sr.recipient_id = v_user_id);

  IF NOT FOUND THEN
    RAISE EXCEPTION 'NOT_FOUND: Swap request not found.';
  END IF;

  IF p_action = 'accept' THEN
    IF v_req.recipient_id <> v_user_id OR v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'FORBIDDEN: Only the recipient can accept a pending request.';
    END IF;

    SELECT COUNT(*)
    INTO v_active_count
    FROM public.swap_requests AS sr
    WHERE (sr.requester_id = v_user_id OR sr.recipient_id = v_user_id)
      AND sr.status = 'accepted';

    IF v_active_count >= 5 THEN
      RAISE EXCEPTION 'ACTIVE_LIMIT_REACHED: You already have 5 active swaps. Complete one before accepting another.';
    END IF;

    v_next_status := 'accepted';
  ELSIF p_action = 'decline' THEN
    IF v_req.recipient_id <> v_user_id OR v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'FORBIDDEN: Only the recipient can decline a pending request.';
    END IF;
    v_next_status := 'declined';
  ELSIF p_action = 'cancel' THEN
    IF v_req.requester_id <> v_user_id OR v_req.status <> 'pending' THEN
      RAISE EXCEPTION 'FORBIDDEN: Only the sender can cancel a pending request.';
    END IF;
    v_next_status := 'cancelled';
  ELSIF p_action = 'complete' THEN
    IF v_req.status <> 'accepted' THEN
      RAISE EXCEPTION 'INVALID_STATE: Only accepted swaps can be marked completed.';
    END IF;
    v_next_status := 'completed';
  END IF;

  UPDATE public.swap_requests
  SET
    status = v_next_status,
    responded_at = CASE
      WHEN v_next_status IN ('accepted', 'declined') THEN now()
      ELSE responded_at
    END
  WHERE id = p_request_id;

  RETURN v_next_status;
END;
$$;

REVOKE ALL ON FUNCTION public.respond_to_swap_request(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.respond_to_swap_request(uuid, text) TO authenticated;

-- 6. Safe RPC: list_my_swaps (returns swaps joined with non-PII peer info)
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
  peer_has_id_card boolean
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
    (p.id_card_photo_path IS NOT NULL) AS peer_has_id_card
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
