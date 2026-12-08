/**
 * Validation, RPC error mapping, and 24-hour quota calculations for skill swaps.
 */

import type { SwapRequestWithPeer, SwapUsageLimits } from "@/types/database";

import { cleanMultiline, cleanSingleLine, isValidUuid } from "./common.ts";

const MIN_SKILL_LENGTH = 2;
const MAX_SKILL_LENGTH = 60;
const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;
const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;
const MS_PER_DAY =
  HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE * MS_PER_SECOND;

export const SWAP_LIMITS = {
  daily: 5,
  pending: 5,
  active: 5,
  coverLetterMax: 600,
} as const;

export type SwapFieldErrors = Partial<
  Record<"offeredSkill" | "requestedSkill" | "coverLetter", string>
>;

interface SwapRequestInput {
  recipientId: string;
  offeredSkill: string;
  requestedSkill: string;
  coverLetter: string | null;
}

export type SwapValidationResult =
  | { success: true; data: SwapRequestInput }
  | { success: false; fieldErrors: SwapFieldErrors; message?: string };

const KNOWN_RPC_ERROR_MESSAGES: Record<string, string> = {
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

function isValidSkillLength(value: string): boolean {
  return value.length >= MIN_SKILL_LENGTH && value.length <= MAX_SKILL_LENGTH;
}

/**
 * Validates recipient UUID, offered/requested skills, and optional cover letter.
 */
export function validateSwapRequestInput(raw: {
  recipientId: unknown;
  offeredSkill: unknown;
  requestedSkill: unknown;
  coverLetter: unknown;
}): SwapValidationResult {
  const fieldErrors: SwapFieldErrors = {};
  const recipientId =
    typeof raw.recipientId === "string" ? raw.recipientId.trim() : "";
  const offeredSkill = cleanSingleLine(raw.offeredSkill);
  const requestedSkill = cleanSingleLine(raw.requestedSkill);
  const coverLetter = cleanMultiline(raw.coverLetter);

  if (!isValidUuid(recipientId)) {
    return {
      success: false,
      fieldErrors: {},
      message: "Invalid student selected.",
    };
  }

  if (!isValidSkillLength(offeredSkill)) {
    fieldErrors.offeredSkill =
      "Select or enter the skill you will teach (2–60 characters).";
  }

  if (!isValidSkillLength(requestedSkill)) {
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

  for (const [code, friendly] of Object.entries(KNOWN_RPC_ERROR_MESSAGES)) {
    if (rawMessage.includes(code)) {
      return friendly;
    }
  }

  if (
    rawMessage.includes("PGRST202") ||
    rawMessage.includes("does not exist")
  ) {
    return "Run migration 0010_swap_requests_and_limits.sql in Supabase SQL Editor first.";
  }

  return "Could not complete this swap action right now. Please try again.";
}

/**
 * Computes rolling 24-hour outgoing requests, pending requests, and active swaps.
 */
export function computeSwapLimits(
  swaps: readonly SwapRequestWithPeer[],
  currentUserId: string
): SwapUsageLimits {
  const cutoff = Date.now() - MS_PER_DAY;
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
