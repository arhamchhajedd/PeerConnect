"use server";

import { headers } from "next/headers";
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

async function resolveOrigin(): Promise<string> {
  const headerList = await headers();
  const originHeader = headerList.get("origin");
  if (originHeader) {
    try {
      const parsed = new URL(originHeader);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Fallback to configured site URL
    }
  }
  return getSiteUrl();
}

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

  const nextPath = sanitizeRedirectPath(
    typeof formData.get("next") === "string"
      ? (formData.get("next") as string)
      : null,
    "/dashboard"
  );

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: validation.data.email,
    password: validation.data.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes("email not confirmed")) {
      return {
        status: "error",
        message:
          "Please verify your email address using the link we sent you before logging in.",
      };
    }

    return {
      status: "error",
      message: "Invalid email or password. Please check your credentials and try again.",
    };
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

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const allowedDomains = getAllowedCampusDomains();
  const validation = validateSignupInput(
    {
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    },
    allowedDomains
  );

  if (!validation.success) {
    return {
      status: "error",
      message: "Please review the highlighted fields below.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const origin = await resolveOrigin();
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signUp({
    email: validation.data.email,
    password: validation.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/onboarding`,
    },
  });

  if (error) {
    const normalized = error.message.toLowerCase();
    if (normalized.includes("already registered") || normalized.includes("already exists")) {
      return {
        status: "error",
        message:
          "An account with this email already exists. Try logging in instead.",
      };
    }
    if (normalized.includes("rate limit")) {
      return {
        status: "error",
        message: "Too many signup attempts right now. Please wait a moment and try again.",
      };
    }
    return {
      status: "error",
      message: "Unable to create your account right now. Please try again shortly.",
    };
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

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
