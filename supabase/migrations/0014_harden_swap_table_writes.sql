-- ============================================================================
-- Migration: 0014_harden_swap_table_writes.sql
-- Purpose:   Defense-in-depth hardening: revoke direct INSERT/UPDATE on
--            public.swap_requests and direct INSERT on public.swap_reviews
--            from authenticated so clients cannot bypass swap rate limits,
--            cooldowns, or role state-machine transitions via PostgREST.
--            All mutations MUST go through our atomic SECURITY DEFINER RPCs:
--              - public.create_swap_request
--              - public.respond_to_swap_request
--              - public.complete_swap_and_review
-- Safe to run on top of 0001-0013 (idempotent).
-- Apply via: Supabase Dashboard -> SQL Editor (manual copy/paste).
-- ============================================================================

-- 1. Lock down public.swap_requests to SELECT-only for authenticated (writes via RPC only)
DROP POLICY IF EXISTS "swap_requests_insert_requester" ON public.swap_requests;
DROP POLICY IF EXISTS "swap_requests_update_participant" ON public.swap_requests;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.swap_requests FROM authenticated, anon;
GRANT SELECT ON TABLE public.swap_requests TO authenticated;

-- 2. Lock down public.swap_reviews to SELECT-only for authenticated (writes via RPC only)
DROP POLICY IF EXISTS "swap_reviews_insert_participant" ON public.swap_reviews;

REVOKE INSERT, UPDATE, DELETE ON TABLE public.swap_reviews FROM authenticated, anon;
GRANT SELECT ON TABLE public.swap_reviews TO authenticated;
