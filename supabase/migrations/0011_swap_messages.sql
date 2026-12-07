-- ============================================================================
-- Migration: 0011_swap_messages.sql
-- Purpose:   Create public.swap_messages for 1-on-1 messaging between matched
--            students ONLY when their swap request has been accepted.
--            Enforces strict participant-only & accepted-only RLS policies
--            and enables Supabase Realtime.
-- Safe to run on top of 0001-0010 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Create public.swap_messages table
CREATE TABLE IF NOT EXISTS public.swap_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swap_id uuid NOT NULL REFERENCES public.swap_requests(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.swap_messages IS
  '1-on-1 messages scoped strictly to accepted/completed skill swaps.';

-- 2. Index for fast chronological thread queries
CREATE INDEX IF NOT EXISTS idx_swap_messages_swap_created
  ON public.swap_messages (swap_id, created_at ASC, id ASC);

-- 3. Explicit Data API privileges
REVOKE ALL ON TABLE public.swap_messages FROM anon;
GRANT SELECT, INSERT ON TABLE public.swap_messages TO authenticated;

-- 4. Strict Row Level Security
ALTER TABLE public.swap_messages ENABLE ROW LEVEL SECURITY;

-- Participants can read messages ONLY for accepted or completed swaps
DROP POLICY IF EXISTS "swap_messages_select_participant" ON public.swap_messages;
CREATE POLICY "swap_messages_select_participant"
  ON public.swap_messages
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.swap_requests AS sr
      WHERE sr.id = swap_messages.swap_id
        AND sr.status IN ('accepted', 'completed')
        AND (
          sr.requester_id = (SELECT auth.uid())
          OR sr.recipient_id = (SELECT auth.uid())
        )
    )
  );

-- Participants can send messages ONLY while swap status is 'accepted'
DROP POLICY IF EXISTS "swap_messages_insert_accepted_only" ON public.swap_messages;
CREATE POLICY "swap_messages_insert_accepted_only"
  ON public.swap_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT auth.uid()) = sender_id
    AND EXISTS (
      SELECT 1
      FROM public.swap_requests AS sr
      WHERE sr.id = swap_messages.swap_id
        AND sr.status = 'accepted'
        AND (
          sr.requester_id = (SELECT auth.uid())
          OR sr.recipient_id = (SELECT auth.uid())
        )
    )
  );

-- 5. Enable Supabase Realtime for live chat updates (idempotent)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.swap_messages;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;
