"use server";

/**
 * Dashboard preference Server Actions.
 */

import { revalidatePath } from "next/cache";

import { isValidPreferredPeerGender } from "@/lib/validation/onboarding";
import { getAuthenticatedContext } from "@/services/auth-context";
import type { PreferredPeerGender } from "@/types/database";

export interface PreferenceActionResult {
  status: "success" | "error";
  preference?: PreferredPeerGender;
  message?: string;
}

/**
 * Updates the authenticated student's peer gender discovery preference.
 */
export async function updatePeerPreferenceAction(
  preference: PreferredPeerGender
): Promise<PreferenceActionResult> {
  if (!isValidPreferredPeerGender(preference)) {
    return { status: "error", message: "Invalid peer preference selected." };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Authentication required." };
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ preferred_peer_gender: preference })
    .eq("id", auth.user.id);

  if (error) {
    return {
      status: "error",
      message:
        "Could not save preference. Make sure migration 0009_gender_and_peer_preferences.sql has been applied.",
    };
  }

  revalidatePath("/dashboard");
  return { status: "success", preference };
}
