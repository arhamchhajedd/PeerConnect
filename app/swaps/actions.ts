"use server";

/**
 * Swap lifecycle, accepted-only chat, and completion-review Server Actions.
 */

import { revalidatePath } from "next/cache";

import { cleanMultiline, isValidUuid } from "@/lib/validation/common";
import {
  mapSwapRpcError,
  validateSwapRequestInput,
  type SwapFieldErrors,
} from "@/lib/validation/swaps";
import { getAuthenticatedContext } from "@/services/auth-context";
import {
  normalizeSkillSelection,
  SWAP_MESSAGE_LIMITS,
  SWAP_REVIEW_LIMITS,
  verifySwapCanSendMessage,
  verifySwapSkillIntegrity,
} from "@/services/swaps";
import type { SwapMessage, SwapStatus } from "@/types/database";

export interface CreateSwapResult {
  status: "success" | "error";
  requestId?: string;
  message?: string;
  fieldErrors?: SwapFieldErrors;
}

export interface RespondSwapResult {
  status: "success" | "error";
  nextStatus?: SwapStatus;
  message?: string;
}

export interface SendMessageResult {
  status: "success" | "error";
  data?: SwapMessage;
  message?: string;
}

export interface CompleteReviewResult {
  status: "success" | "error";
  reviewId?: string;
  message?: string;
}

/**
 * Validates selected skills against both profiles and creates a swap request via RPC.
 */
export async function createSwapRequestAction(input: {
  recipientId: string;
  offeredSkills: string[];
  requestedSkills: string[];
  coverLetter: string;
}): Promise<CreateSwapResult> {
  const offeredSkills = normalizeSkillSelection(input.offeredSkills);
  const requestedSkills = normalizeSkillSelection(input.requestedSkills);

  const validation = validateSwapRequestInput({
    recipientId: input.recipientId,
    offeredSkill: offeredSkills.join(", "),
    requestedSkill: requestedSkills.join(", "),
    coverLetter: input.coverLetter,
  });

  if (!validation.success) {
    return {
      status: "error",
      message: validation.message ?? "Please review the highlighted fields.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Please log in to send a swap request." };
  }

  const integrityFailure = await verifySwapSkillIntegrity(auth.supabase, auth.user.id, {
    recipientId: validation.data.recipientId,
    offeredSkills,
    requestedSkills,
  });
  if (integrityFailure) {
    return { status: "error", ...integrityFailure };
  }

  const { data, error } = await auth.supabase.rpc("create_swap_request", {
    p_recipient_id: validation.data.recipientId,
    p_offered_skill: validation.data.offeredSkill,
    p_requested_skill: validation.data.requestedSkill,
    p_cover_letter: validation.data.coverLetter,
  });

  if (error) {
    return { status: "error", message: mapSwapRpcError(error.message) };
  }

  revalidatePath("/swaps");
  revalidatePath("/dashboard");
  return { status: "success", requestId: data, message: "Swap request sent!" };
}

/**
 * Transitions a swap request via `respond_to_swap_request` RPC.
 */
export async function respondToSwapAction(
  requestId: string,
  action: "accept" | "decline" | "cancel" | "complete"
): Promise<RespondSwapResult> {
  const trimmedId = requestId.trim();
  if (!isValidUuid(trimmedId)) {
    return { status: "error", message: "Invalid swap request." };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Please log in to continue." };
  }

  const { data, error } = await auth.supabase.rpc("respond_to_swap_request", {
    p_request_id: trimmedId,
    p_action: action,
  });

  if (error) {
    return { status: "error", message: mapSwapRpcError(error.message) };
  }

  revalidatePath("/swaps");
  revalidatePath("/messages");
  revalidatePath("/dashboard");
  return { status: "success", nextStatus: data };
}

/**
 * Sends a chat message inside an accepted swap conversation after server-side guards.
 */
export async function sendSwapMessageAction(
  swapId: string,
  rawBody: string
): Promise<SendMessageResult> {
  const trimmedId = swapId.trim();
  const body = cleanMultiline(rawBody);

  if (!isValidUuid(trimmedId)) {
    return { status: "error", message: "Invalid swap conversation." };
  }

  if (
    body.length < SWAP_MESSAGE_LIMITS.minLength ||
    body.length > SWAP_MESSAGE_LIMITS.maxLength
  ) {
    return {
      status: "error",
      message: `Message must be between ${SWAP_MESSAGE_LIMITS.minLength} and ${SWAP_MESSAGE_LIMITS.maxLength} characters.`,
    };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Please log in to send messages." };
  }

  const guardError = await verifySwapCanSendMessage(
    auth.supabase,
    trimmedId,
    auth.user.id
  );
  if (guardError) {
    return { status: "error", message: guardError };
  }

  const { data, error } = await auth.supabase
    .from("swap_messages")
    .insert({ swap_id: trimmedId, sender_id: auth.user.id, body })
    .select("id, swap_id, sender_id, body, created_at")
    .single();

  if (error) {
    return {
      status: "error",
      message:
        "Could not send message. Make sure migration 0011_swap_messages.sql has been applied.",
    };
  }

  revalidatePath("/messages");
  return { status: "success", data };
}

function mapReviewRpcError(rawMessage: string): string {
  if (rawMessage.includes("ALREADY_REVIEWED")) {
    return "You have already submitted a review for this swap.";
  }
  if (
    rawMessage.includes("PGRST202") ||
    rawMessage.includes("does not exist")
  ) {
    return "Run migration 0013_swap_reviews_and_ratings.sql in Supabase SQL Editor first.";
  }
  return mapSwapRpcError(rawMessage);
}

/**
 * Completes an active swap and records a 1–5 star peer review via RPC.
 */
export async function completeAndReviewSwapAction(input: {
  swapId: string;
  rating: number;
  reviewText: string;
}): Promise<CompleteReviewResult> {
  const trimmedId = input.swapId.trim();
  const rating = Number(input.rating);
  const reviewText = cleanMultiline(input.reviewText);

  if (!isValidUuid(trimmedId)) {
    return { status: "error", message: "Invalid swap ID." };
  }

  if (
    !Number.isInteger(rating) ||
    rating < SWAP_REVIEW_LIMITS.minRating ||
    rating > SWAP_REVIEW_LIMITS.maxRating
  ) {
    return {
      status: "error",
      message: "Please choose a rating between 1 and 5 stars.",
    };
  }

  if (reviewText.length > SWAP_REVIEW_LIMITS.maxReviewLength) {
    return {
      status: "error",
      message: `Short review must be ${SWAP_REVIEW_LIMITS.maxReviewLength} characters or fewer.`,
    };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Please log in to submit a review." };
  }

  const { data, error } = await auth.supabase.rpc("complete_swap_and_review", {
    p_swap_id: trimmedId,
    p_rating: rating,
    p_review_text: reviewText || null,
  });

  if (error) {
    return { status: "error", message: mapReviewRpcError(error.message) };
  }

  revalidatePath("/swaps");
  revalidatePath("/messages");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/students", "layout");
  return {
    status: "success",
    reviewId: data,
    message: "Swap completed and review saved!",
  };
}
