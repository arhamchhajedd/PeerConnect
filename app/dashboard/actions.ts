"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { isValidPreferredPeerGender } from "@/lib/validation/onboarding";
import type { PreferredPeerGender } from "@/types/database";

export interface PreferenceActionResult {
  status: "success" | "error";
  preference?: PreferredPeerGender;
  message?: string;
}

export async function updatePeerPreferenceAction(
  preference: PreferredPeerGender
): Promise<PreferenceActionResult> {
  if (!isValidPreferredPeerGender(preference)) {
    return { status: "error", message: "Invalid peer preference selected." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Authentication required." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ preferred_peer_gender: preference })
    .eq("id", user.id);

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
