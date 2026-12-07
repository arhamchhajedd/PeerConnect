"use client";

import { MailCheck } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

import { signUpAction, type AuthActionState } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";

const INITIAL_STATE: AuthActionState = { status: "idle" };

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_STATE
  );

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="space-y-4 rounded-[22px] border-2 border-ink bg-teal-soft p-5"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-mint text-ink">
          <MailCheck className="h-5 w-5 stroke-[2.5]" />
        </span>
        <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
          Check your inbox
        </h2>
        <p className="text-sm font-medium leading-relaxed text-ink/80">
          {state.message}
        </p>
        <div className="pt-1">
          <Link
            href="/login"
            className="sticker-pill inline-flex h-10 items-center bg-charcoal px-5 text-xs font-extrabold text-white"
          >
            Continue to log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
        >
          {state.message}
        </div>
      ) : null}

      <InputField
        id="signup-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@university.edu"
        required
        disabled={isPending}
        error={state.fieldErrors?.email}
      />

      <InputField
        id="signup-password"
        name="password"
        type="password"
        label="Password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        helperText="At least 8 characters with one letter and one number."
        required
        disabled={isPending}
        error={state.fieldErrors?.password}
      />

      <InputField
        id="signup-confirm-password"
        name="confirmPassword"
        type="password"
        label="Confirm password"
        autoComplete="new-password"
        placeholder="Repeat password"
        required
        disabled={isPending}
        error={state.fieldErrors?.confirmPassword}
      />

      <div className="pt-2">
        <Button
          type="submit"
          size="lg"
          isLoading={isPending}
          loadingText="Creating account..."
          className="w-full"
        >
          Continue to onboarding
        </Button>
      </div>

      <p className="pt-2 text-center text-xs font-medium text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-extrabold text-ink underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </form>
  );
}
