"use client";

/**
 * Email + password login form bound to `signInAction`.
 */

import Link from "next/link";
import { useActionState, type ReactElement } from "react";

import { signInAction, type AuthActionState } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";

const INITIAL_STATE: AuthActionState = { status: "idle" };

interface LoginFormProps {
  nextPath?: string;
  callbackError?: boolean;
}

function resolveBannerError(
  state: AuthActionState,
  callbackError: boolean | undefined
): string | undefined {
  if (state.status === "error") {
    return state.message;
  }
  if (callbackError) {
    return "We could not complete email verification. Please try logging in again.";
  }
  return undefined;
}

function LoginFormFields({
  isPending,
  fieldErrors,
}: {
  isPending: boolean;
  fieldErrors?: AuthActionState["fieldErrors"];
}): ReactElement {
  return (
    <>
      <InputField
        id="login-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@university.edu"
        required
        disabled={isPending}
        error={fieldErrors?.email}
      />
      <InputField
        id="login-password"
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        placeholder="Your password"
        required
        disabled={isPending}
        error={fieldErrors?.password}
      />
    </>
  );
}

/**
 * Renders the login form with server-action validation feedback and safe redirect preservation.
 */
export function LoginForm({
  nextPath,
  callbackError,
}: LoginFormProps): ReactElement {
  const [state, formAction, isPending] = useActionState(
    signInAction,
    INITIAL_STATE
  );
  const bannerError = resolveBannerError(state, callbackError);

  return (
    <form action={formAction} noValidate className="space-y-4">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}
      {bannerError ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
        >
          {bannerError}
        </div>
      ) : null}

      <LoginFormFields isPending={isPending} fieldErrors={state.fieldErrors} />

      <div className="pt-2">
        <Button
          type="submit"
          size="lg"
          isLoading={isPending}
          loadingText="Logging in..."
          className="w-full"
        >
          Log in
        </Button>
      </div>

      <p className="pt-2 text-center text-xs font-medium text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-extrabold text-ink underline underline-offset-4"
        >
          Sign up free
        </Link>
      </p>
    </form>
  );
}
