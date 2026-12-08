"use server";

/**
 * Authentication Server Actions for signing in, signing up, and signing out.
 */

import { redirect } from "next/navigation";

import { getAllowedCampusDomains, getSiteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  sanitizeRedirectPath,
  validateLoginInput,
  validateSignupInput,
  type AuthFieldErrors,
} from "@/lib/validation/auth";

export interface AuthActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: AuthFieldErrors;
}

function mapSignInError(message: string): string {
  if (message.toLowerCase().includes("email not confirmed")) {
    return "Please verify your email address using the link we sent you before logging in.";
  }
  return "Invalid email or password. Please check your credentials and try again.";
}

function mapSignUpError(message: string): string {
  const normalized = message.toLowerCase();
  if (
    normalized.includes("already registered") ||
    normalized.includes("already exists")
  ) {
    return "An account with this email already exists. Try logging in instead.";
  }
  if (normalized.includes("rate limit")) {
    return "Too many signup attempts right now. Please wait a moment and try again.";
  }
  return "Unable to create your account right now. Please try again shortly.";
}

/**
 * Validates credentials, authenticates via Supabase Auth, and redirects to
 * onboarding or the requested safe destination.
 */
export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateLoginInput({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validation.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields and try again.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const rawNext = formData.get("next");
  const nextPath = sanitizeRedirectPath(
    typeof rawNext === "string" ? rawNext : null,
    "/dashboard"
  );

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword(validation.data);

  if (error) {
    return { status: "error", message: mapSignInError(error.message) };
  }

  if (data.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!profile?.onboarding_completed) {
      redirect("/onboarding");
    }
  }

  redirect(nextPath);
}

/**
 * Validates signup fields (including optional campus email domain allowlist)
 * and registers a new Supabase Auth user.
 */
export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const validation = validateSignupInput(
    {
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    },
    getAllowedCampusDomains()
  );

  if (!validation.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields below.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    return { status: "error", message: mapSignUpError(error.message) };
  }

  // If email confirmations are disabled in Supabase, go straight to onboarding.
  if (data.session) {
    redirect("/onboarding");
  }

  return {
    status: "success",
    message:
      "Account created! Check your inbox for the verification link to continue to onboarding.",
  };
}

/**
 * Signs the current user out and redirects to the public landing page.
 */
export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
