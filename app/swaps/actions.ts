"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import {
  mapSwapRpcError,
  validateSwapRequestInput,
  type SwapFieldErrors,
} from "@/lib/validation/swaps";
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

export async function createSwapRequestAction(input: {
  recipientId: string;
  offeredSkills: string[];
  requestedSkills: string[];
  coverLetter: string;
}): Promise<CreateSwapResult> {
  const uniqueOffered = Array.from(
    new Set(
      (input.offeredSkills ?? [])
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    )
  );
  const uniqueRequested = Array.from(
    new Set(
      (input.requestedSkills ?? [])
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
    )
  );

  const offeredSkill = uniqueOffered.join(", ");
  const requestedSkill = uniqueRequested.join(", ");

  const validation = validateSwapRequestInput({
    recipientId: input.recipientId,
    offeredSkill,
    requestedSkill,
    coverLetter: input.coverLetter,
  });

  if (!validation.success) {
    return {
      status: "error",
      message: validation.message ?? "Please review the highlighted fields.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "error",
      message: "Please log in to send a swap request.",
    };
  }

  // Server-side integrity check:
  // 1) offered skills must belong to caller's real teach skills
  // 2) requested skills must belong to caller's learn skills OR recipient's teach skills
  const [{ data: mySkillsRows }, { data: recipientProfileRows }] =
    await Promise.all([
      supabase
        .from("user_skills")
        .select("skill_name, skill_type")
        .eq("user_id", user.id),
      supabase.rpc("get_student_public_profile", {
        p_user_id: validation.data.recipientId,
      }),
    ]);

  const allowedTeachSet = new Set(
    (mySkillsRows ?? [])
      .filter((row) => row.skill_type === "teach")
      .map((row) => row.skill_name.trim().toLowerCase())
  );

  const invalidOffered = uniqueOffered.some(
    (skill) => !allowedTeachSet.has(skill.toLowerCase())
  );

  if (invalidOffered) {
    return {
      status: "error",
      message: "Select only skills listed on your profile.",
      fieldErrors: {
        offeredSkill: "Only your listed teaching skills can be offered.",
      },
    };
  }

  const recipientProfile = recipientProfileRows?.[0];
  const recipientTeachSkills = Array.isArray(recipientProfile?.teach_skills)
    ? recipientProfile.teach_skills.map((s) => s.skill_name.trim().toLowerCase())
    : [];
  const myLearnSkills = (mySkillsRows ?? [])
    .filter((row) => row.skill_type === "learn")
    .map((row) => row.skill_name.trim().toLowerCase());

  const allowedRequestedSet = new Set([
    ...recipientTeachSkills,
    ...myLearnSkills,
  ]);

  if (allowedRequestedSet.size > 0) {
    const invalidRequested = uniqueRequested.some(
      (skill) => !allowedRequestedSet.has(skill.toLowerCase())
    );
    if (invalidRequested) {
      return {
        status: "error",
        message: "Select only listed skills for this swap.",
        fieldErrors: {
          requestedSkill:
            "Choose from the peer's listed skills or your learning goals.",
        },
      };
    }
  }

  const { data, error } = await supabase.rpc("create_swap_request", {
    p_recipient_id: validation.data.recipientId,
    p_offered_skill: validation.data.offeredSkill,
    p_requested_skill: validation.data.requestedSkill,
    p_cover_letter: validation.data.coverLetter,
  });

  if (error) {
    return {
      status: "error",
      message: mapSwapRpcError(error.message),
    };
  }

  revalidatePath("/swaps");
  revalidatePath("/dashboard");

  return {
    status: "success",
    requestId: data,
    message: "Swap request sent!",
  };
}

export async function respondToSwapAction(
  requestId: string,
  action: "accept" | "decline" | "cancel" | "complete"
): Promise<RespondSwapResult> {
  const trimmedId = requestId.trim();
  if (!UUID_PATTERN.test(trimmedId)) {
    return { status: "error", message: "Invalid swap request." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Please log in to continue." };
  }

  const { data, error } = await supabase.rpc("respond_to_swap_request", {
    p_request_id: trimmedId,
    p_action: action,
  });

  if (error) {
    return {
      status: "error",
      message: mapSwapRpcError(error.message),
    };
  }

  revalidatePath("/swaps");
  revalidatePath("/messages");
  revalidatePath("/dashboard");

  return {
    status: "success",
    nextStatus: data,
  };
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function sendSwapMessageAction(
  swapId: string,
  rawBody: string
): Promise<SendMessageResult> {
  const trimmedId = swapId.trim();
  const body = rawBody.replace(/\r\n/g, "\n").trim();

  if (!UUID_PATTERN.test(trimmedId)) {
    return { status: "error", message: "Invalid swap conversation." };
  }

  if (body.length < 1 || body.length > 1000) {
    return {
      status: "error",
      message: "Message must be between 1 and 1000 characters.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Please log in to send messages." };
  }

  // Server-side guard: messaging is allowed ONLY when swap status is 'accepted'
  const { data: swapRow, error: swapError } = await supabase
    .from("swap_requests")
    .select("id, status, requester_id, recipient_id")
    .eq("id", trimmedId)
    .maybeSingle();

  if (swapError || !swapRow) {
    return { status: "error", message: "Swap not found." };
  }

  if (swapRow.requester_id !== user.id && swapRow.recipient_id !== user.id) {
    return { status: "error", message: "You are not part of this swap." };
  }

  if (swapRow.status !== "accepted") {
    return {
      status: "error",
      message:
        swapRow.status === "completed"
          ? "This swap is completed. Chat is now read-only."
          : "Messaging is only available after the swap request is accepted.",
    };
  }

  const { data, error } = await supabase
    .from("swap_messages")
    .insert({
      swap_id: trimmedId,
      sender_id: user.id,
      body,
    })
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

export async function completeAndReviewSwapAction(input: {
  swapId: string;
  rating: number;
  reviewText: string;
}): Promise<CompleteReviewResult> {
  const trimmedId = input.swapId.trim();
  const rating = Number(input.rating);
  const reviewText = input.reviewText.replace(/\r\n/g, "\n").trim();

  if (!UUID_PATTERN.test(trimmedId)) {
    return { status: "error", message: "Invalid swap ID." };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return {
      status: "error",
      message: "Please choose a rating between 1 and 5 stars.",
    };
  }

  if (reviewText.length > 300) {
    return {
      status: "error",
      message: "Short review must be 300 characters or fewer.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Please log in to submit a review." };
  }

  const { data, error } = await supabase.rpc("complete_swap_and_review", {
    p_swap_id: trimmedId,
    p_rating: rating,
    p_review_text: reviewText || null,
  });

  if (error) {
    if (error.message.includes("ALREADY_REVIEWED")) {
      return {
        status: "error",
        message: "You have already submitted a review for this swap.",
      };
    }
    if (error.message.includes("PGRST202") || error.message.includes("does not exist")) {
      return {
        status: "error",
        message:
          "Run migration 0013_swap_reviews_and_ratings.sql in Supabase SQL Editor first.",
      };
    }
    return {
      status: "error",
      message: mapSwapRpcError(error.message),
    };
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
