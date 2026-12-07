import type { SwapRequestWithPeer, SwapUsageLimits } from "@/types/database";

export const SWAP_LIMITS = {
  daily: 5,
  pending: 5,
  active: 5,
  coverLetterMax: 600,
} as const;

export type SwapFieldErrors = Partial<
  Record<"offeredSkill" | "requestedSkill" | "coverLetter", string>
>;

export interface SwapRequestInput {
  recipientId: string;
  offeredSkill: string;
  requestedSkill: string;
  coverLetter: string | null;
}

export type SwapValidationResult =
  | { success: true; data: SwapRequestInput }
  | { success: false; fieldErrors: SwapFieldErrors; message?: string };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

function cleanMultiline(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/\r\n/g, "\n").trim()
    : "";
}

export function validateSwapRequestInput(raw: {
  recipientId: unknown;
  offeredSkill: unknown;
  requestedSkill: unknown;
  coverLetter: unknown;
}): SwapValidationResult {
  const fieldErrors: SwapFieldErrors = {};

  const recipientId = typeof raw.recipientId === "string" ? raw.recipientId.trim() : "";
  const offeredSkill = cleanText(raw.offeredSkill);
  const requestedSkill = cleanText(raw.requestedSkill);
  const coverLetter = cleanMultiline(raw.coverLetter);

  if (!UUID_PATTERN.test(recipientId)) {
    return {
      success: false,
      fieldErrors: {},
      message: "Invalid student selected.",
    };
  }

  if (!offeredSkill || offeredSkill.length < 2 || offeredSkill.length > 60) {
    fieldErrors.offeredSkill =
      "Select or enter the skill you will teach (2–60 characters).";
  }

  if (!requestedSkill || requestedSkill.length < 2 || requestedSkill.length > 60) {
    fieldErrors.requestedSkill =
      "Select or enter the skill you want to learn (2–60 characters).";
  }

  if (coverLetter.length > SWAP_LIMITS.coverLetterMax) {
    fieldErrors.coverLetter = `Cover letter must be ${SWAP_LIMITS.coverLetterMax} characters or fewer.`;
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: {
      recipientId,
      offeredSkill,
      requestedSkill,
      coverLetter: coverLetter || null,
    },
  };
}

/**
 * Safely maps Postgres RPC exception codes to user-friendly messages
 * without leaking raw database internals.
 */
export function mapSwapRpcError(rawMessage: string | undefined): string {
  if (!rawMessage) {
    return "Could not process your swap request right now. Please try again.";
  }

  const knownPrefixes: Record<string, string> = {
    DAILY_LIMIT_REACHED:
      "You've reached your daily limit of 5 swap requests (resets after 24 hours).",
    PENDING_LIMIT_REACHED:
      "You already have 5 pending outgoing requests. Cancel one or wait for a response.",
    ACTIVE_LIMIT_REACHED:
      "You already have 5 active swaps. Complete one before starting a new swap.",
    PAIR_EXISTS:
      "You already have a pending or active swap with this student.",
    COOLDOWN_ACTIVE:
      "This student declined a recent request. Please wait 24 hours before requesting again.",
    INVALID_RECIPIENT: "You cannot send a swap request to yourself.",
    RECIPIENT_NOT_FOUND: "This student profile is not available.",
    FORBIDDEN: "You do not have permission to perform this action.",
    INVALID_STATE: "This swap can no longer be updated.",
    NOT_FOUND: "Swap request not found.",
    AUTH_REQUIRED: "Please log in to continue.",
  };

  for (const [code, friendly] of Object.entries(knownPrefixes)) {
    if (rawMessage.includes(code)) {
      return friendly;
    }
  }

  if (rawMessage.includes("PGRST202") || rawMessage.includes("does not exist")) {
    return "Run migration 0010_swap_requests_and_limits.sql in Supabase SQL Editor first.";
  }

  return "Could not complete this swap action right now. Please try again.";
}

export function computeSwapLimits(
  swaps: readonly SwapRequestWithPeer[],
  currentUserId: string
): SwapUsageLimits {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;

  let dailyUsed = 0;
  let pendingUsed = 0;
  let activeUsed = 0;

  for (const swap of swaps) {
    if (swap.requester_id === currentUserId) {
      const createdMs = Date.parse(swap.created_at);
      if (!Number.isNaN(createdMs) && createdMs > cutoff) {
        dailyUsed += 1;
      }
      if (swap.status === "pending") {
        pendingUsed += 1;
      }
    }
    if (swap.status === "accepted") {
      activeUsed += 1;
    }
  }

  return {
    dailyUsed,
    dailyLimit: SWAP_LIMITS.daily,
    pendingUsed,
    pendingLimit: SWAP_LIMITS.pending,
    activeUsed,
    activeLimit: SWAP_LIMITS.active,
  };
}
