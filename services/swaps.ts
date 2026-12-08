/**
 * Swap integrity verification, message loading, and swap status indexing helpers.
 */

import type { SwapFieldErrors } from "@/lib/validation/swaps";
import type { ServerSupabaseClient } from "@/services/auth-context";
import type {
  SwapMessage,
  SwapRequestWithPeer,
  SwapStatus,
} from "@/types/database";

export const SWAP_MESSAGE_LIMITS = {
  minLength: 1,
  maxLength: 1000,
  pageLimit: 200,
} as const;

export const SWAP_REVIEW_LIMITS = {
  minRating: 1,
  maxRating: 5,
  maxReviewLength: 300,
} as const;

export interface SkillIntegrityFailure {
  message: string;
  fieldErrors: SwapFieldErrors;
}

/**
 * Trims, deduplicates, and filters non-empty skill names from a selection array.
 */
export function normalizeSkillSelection(skills: readonly string[] | undefined): string[] {
  return Array.from(
    new Set(
      (skills ?? [])
        .map((skill) => skill.trim())
        .filter((skill) => skill.length > 0)
    )
  );
}

function buildLowercaseSkillSet(
  rows: readonly { skill_name: string; skill_type: string }[],
  type: "teach" | "learn"
): Set<string> {
  return new Set(
    rows
      .filter((row) => row.skill_type === type)
      .map((row) => row.skill_name.trim().toLowerCase())
  );
}

/**
 * Verifies server-side that offered skills belong to the caller's teach skills
 * and requested skills belong to the recipient's teach skills or caller's learn skills.
 */
export async function verifySwapSkillIntegrity(
  supabase: ServerSupabaseClient,
  callerUserId: string,
  input: {
    recipientId: string;
    offeredSkills: readonly string[];
    requestedSkills: readonly string[];
  }
): Promise<SkillIntegrityFailure | null> {
  const [{ data: mySkillsRows }, { data: recipientRows }] = await Promise.all([
    supabase
      .from("user_skills")
      .select("skill_name, skill_type")
      .eq("user_id", callerUserId),
    supabase.rpc("get_student_public_profile", {
      p_user_id: input.recipientId,
    }),
  ]);

  const rows = mySkillsRows ?? [];
  const allowedTeach = buildLowercaseSkillSet(rows, "teach");
  if (input.offeredSkills.some((skill) => !allowedTeach.has(skill.toLowerCase()))) {
    return {
      message: "Select only skills listed on your profile.",
      fieldErrors: {
        offeredSkill: "Only your listed teaching skills can be offered.",
      },
    };
  }

  const recipientSkills = recipientRows?.[0]?.teach_skills ?? [];
  const allowedRequested = new Set([
    ...recipientSkills.map((skill) => skill.skill_name.trim().toLowerCase()),
    ...buildLowercaseSkillSet(rows, "learn"),
  ]);

  if (
    allowedRequested.size > 0 &&
    input.requestedSkills.some((skill) => !allowedRequested.has(skill.toLowerCase()))
  ) {
    return {
      message: "Select only listed skills for this swap.",
      fieldErrors: {
        requestedSkill:
          "Choose from the peer's listed skills or your learning goals.",
      },
    };
  }

  return null;
}

/**
 * Enforces that a user is a participant of an accepted swap before sending a message.
 */
export async function verifySwapCanSendMessage(
  supabase: ServerSupabaseClient,
  swapId: string,
  userId: string
): Promise<string | null> {
  const { data: swapRow, error } = await supabase
    .from("swap_requests")
    .select("id, status, requester_id, recipient_id")
    .eq("id", swapId)
    .maybeSingle();

  if (error || !swapRow) {
    return "Swap not found.";
  }

  if (swapRow.requester_id !== userId && swapRow.recipient_id !== userId) {
    return "You are not part of this swap.";
  }

  if (swapRow.status !== "accepted") {
    return swapRow.status === "completed"
      ? "This swap is completed. Chat is now read-only."
      : "Messaging is only available after the swap request is accepted.";
  }

  return null;
}

/**
 * Loads ordered chat messages for a swap conversation (up to `SWAP_MESSAGE_LIMITS.pageLimit`).
 */
export async function loadSwapMessages(
  supabase: ServerSupabaseClient,
  swapId: string
): Promise<{ messages: SwapMessage[]; hasError: boolean }> {
  const { data, error } = await supabase
    .from("swap_messages")
    .select("id, swap_id, sender_id, body, created_at")
    .eq("swap_id", swapId)
    .order("created_at", { ascending: true })
    .limit(SWAP_MESSAGE_LIMITS.pageLimit);

  if (error) {
    return { messages: [], hasError: true };
  }

  return { messages: (data ?? []) as SwapMessage[], hasError: false };
}

/**
 * Builds a lookup map of active or pending swap statuses keyed by peer `user_id`.
 */
export function buildPeerSwapStatusMap(
  swaps: readonly SwapRequestWithPeer[]
): Record<string, SwapStatus> {
  const statuses: Record<string, SwapStatus> = {};
  for (const swap of swaps) {
    if (swap.status === "pending" || swap.status === "accepted") {
      statuses[swap.peer_id] = swap.status;
    }
  }
  return statuses;
}

/**
 * Filters and sorts swaps eligible to appear in the Messages workspace
 * (strictly accepted first, followed by read-only completed conversations).
 */
export function selectMessageableConversations(
  swaps: readonly SwapRequestWithPeer[]
): SwapRequestWithPeer[] {
  return swaps
    .filter((swap) => swap.status === "accepted" || swap.status === "completed")
    .sort((first, second) => {
      if (first.status === second.status) {
        return 0;
      }
      return first.status === "accepted" ? -1 : 1;
    });
}
