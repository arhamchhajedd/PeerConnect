"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import {
  mapSwapRpcError,
  validateSwapRequestInput,
  type SwapFieldErrors,
} from "@/lib/validation/swaps";
import type { SwapStatus } from "@/types/database";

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

  // Server-side integrity check: offered skills must belong to caller's real teach skills
  const { data: myTeachRows } = await supabase
    .from("user_skills")
    .select("skill_name")
    .eq("user_id", user.id)
    .eq("skill_type", "teach");

  const allowedTeachSet = new Set(
    (myTeachRows ?? []).map((row) => row.skill_name.trim().toLowerCase())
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
  if (!trimmedId) {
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
  revalidatePath("/dashboard");

  return {
    status: "success",
    nextStatus: data,
  };
}
