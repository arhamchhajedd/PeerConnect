/**
 * Shared server-side authentication and profile-shell data loaders.
 * Centralizes `supabase.auth.getUser()` verification and common header queries.
 */

import type { SupabaseClient, User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import {
  getCampusName,
  getDisplayName,
  getProfileInitials,
} from "@/lib/profile/identity";
import { createClient } from "@/lib/supabase/server";
import type {
  Database,
  PreferredPeerGender,
  Profile,
  SwapRequestWithPeer,
  UserSkill,
} from "@/types/database";

export type ServerSupabaseClient = SupabaseClient<Database>;

export interface AuthenticatedContext {
  supabase: ServerSupabaseClient;
  user: User;
}

export interface HeaderProfileSummary {
  displayName: string;
  initials: string;
  campusName: string;
  avatarUrl: string | null;
  onboardingCompleted: boolean;
}

export interface DashboardProfileSummary extends HeaderProfileSummary {
  hasIdCard: boolean;
  preferredPeerGender: PreferredPeerGender;
  hasProfileError: boolean;
}

const HEADER_PROFILE_FIELDS =
  "full_name, first_name, last_name, campus_name, avatar_url, onboarding_completed";
const HEADER_PROFILE_FALLBACK_FIELDS =
  "full_name, first_name, last_name, campus_name, onboarding_completed";

const DASHBOARD_PROFILE_FIELDS =
  "full_name, first_name, last_name, campus_name, department, year_of_study, id_card_photo_path, avatar_url, preferred_peer_gender, onboarding_completed";
const DASHBOARD_PROFILE_FALLBACK_FIELDS =
  "full_name, first_name, last_name, campus_name, department, year_of_study, id_card_photo_path, onboarding_completed";

const FULL_PROFILE_FIELDS =
  "id, email, full_name, first_name, last_name, gender, preferred_peer_gender, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, avatar_url, banner_theme, bio, onboarding_completed, onboarding_step, created_at, updated_at";
const FULL_PROFILE_FALLBACK_FIELDS =
  "id, email, full_name, first_name, last_name, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, bio, onboarding_completed, onboarding_step, created_at, updated_at";

const USER_SKILLS_FIELDS =
  "id, user_id, skill_name, category, skill_type, proficiency, created_at";

/**
 * Returns an authenticated Supabase client and verified user, or `null` if unauthenticated.
 */
export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return { supabase, user };
}

/**
 * Verifies authentication for Server Components and Server Actions,
 * redirecting unauthenticated requests to `/login`.
 */
export async function requireAuthenticatedContext(
  nextPath: string
): Promise<AuthenticatedContext> {
  const context = await getAuthenticatedContext();
  if (!context) {
    redirect(`/login?next=${nextPath}`);
  }
  return context;
}

/**
 * Loads minimal profile metadata required by `DashboardHeader` with graceful
 * fallback when optional columns have not been migrated yet.
 */
export async function loadHeaderProfile(
  supabase: ServerSupabaseClient,
  userId: string
): Promise<HeaderProfileSummary | null> {
  const primary = await supabase
    .from("profiles")
    .select(HEADER_PROFILE_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  let row: {
    full_name: string | null;
    first_name: string | null;
    last_name: string | null;
    campus_name: string | null;
    avatar_url?: string | null;
    onboarding_completed: boolean;
  } | null = primary.data;

  if (primary.error) {
    const fallback = await supabase
      .from("profiles")
      .select(HEADER_PROFILE_FALLBACK_FIELDS)
      .eq("id", userId)
      .maybeSingle();
    row = fallback.data;
  }

  if (!row) {
    return null;
  }

  const displayName = getDisplayName(row);
  return {
    displayName,
    initials: getProfileInitials(row, displayName),
    campusName: getCampusName(row.campus_name),
    avatarUrl: row.avatar_url ?? null,
    onboardingCompleted: row.onboarding_completed,
  };
}

function toDashboardProfileSummary(
  row: {
    full_name: string | null;
    first_name: string | null;
    last_name: string | null;
    campus_name: string | null;
    id_card_photo_path: string | null;
    avatar_url?: string | null;
    preferred_peer_gender?: PreferredPeerGender;
    onboarding_completed: boolean;
  } | null,
  hasProfileError: boolean
): DashboardProfileSummary {
  const displayName = getDisplayName(row);
  return {
    displayName,
    initials: getProfileInitials(row, displayName),
    campusName: getCampusName(row?.campus_name),
    avatarUrl: row?.avatar_url ?? null,
    onboardingCompleted: Boolean(row?.onboarding_completed),
    hasIdCard: Boolean(row?.id_card_photo_path),
    preferredPeerGender: row?.preferred_peer_gender ?? "all",
    hasProfileError,
  };
}

/**
 * Loads dashboard-specific profile fields (ID card status, peer gender preference)
 * with graceful fallback for older schema versions.
 */
export async function loadDashboardProfile(
  supabase: ServerSupabaseClient,
  userId: string
): Promise<DashboardProfileSummary | null> {
  const primary = await supabase
    .from("profiles")
    .select(DASHBOARD_PROFILE_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  if (!primary.error) {
    return primary.data ? toDashboardProfileSummary(primary.data, false) : null;
  }

  const fallback = await supabase
    .from("profiles")
    .select(DASHBOARD_PROFILE_FALLBACK_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  if (!fallback.data && !fallback.error) {
    return null;
  }

  return toDashboardProfileSummary(fallback.data, Boolean(fallback.error));
}

/**
 * Loads the authenticated user's complete profile row with fallback for unmigrated optional columns.
 */
export async function loadFullProfile(
  supabase: ServerSupabaseClient,
  userId: string
): Promise<Profile | null> {
  const primary = await supabase
    .from("profiles")
    .select(FULL_PROFILE_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  if (!primary.error && primary.data) {
    return primary.data as Profile;
  }

  const fallback = await supabase
    .from("profiles")
    .select(FULL_PROFILE_FALLBACK_FIELDS)
    .eq("id", userId)
    .maybeSingle();

  return (fallback.data as Profile | null) ?? null;
}

/**
 * Loads all teach and learn skills for a user ordered chronologically.
 */
export async function loadUserSkills(
  supabase: ServerSupabaseClient,
  userId: string
): Promise<UserSkill[]> {
  const { data } = await supabase
    .from("user_skills")
    .select(USER_SKILLS_FIELDS)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  return (data ?? []) as UserSkill[];
}

/**
 * Counts pending incoming swap requests addressed to the given user.
 */
export function countIncomingPendingSwaps(
  swaps: readonly SwapRequestWithPeer[],
  userId: string
): number {
  return swaps.filter(
    (swap) => swap.recipient_id === userId && swap.status === "pending"
  ).length;
}
