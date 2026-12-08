"use client";

/**
 * Segment-level error boundary with recovery controls.
 */

import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, type ReactElement } from "react";

import { logError } from "@/lib/logger";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Renders a branded fallback UI when an unexpected runtime error occurs.
 */
export default function ErrorPage({ error, reset }: ErrorPageProps): ReactElement {
  useEffect(() => {
    logError("app/error", error.digest ?? "unexpected_error");
  }, [error]);

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 text-ink"
    >
      <div className="sticker-card w-full max-w-lg bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border-2 border-ink bg-coral shadow-[4px_4px_0_#141414]">
          <AlertTriangle
            className="h-8 w-8 stroke-[2.5] text-ink"
            aria-hidden="true"
          />
        </div>

        <p className="mt-6 inline-flex rounded-full border-2 border-ink bg-cream px-3.5 py-1 font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
          Something went wrong
        </p>

        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          We hit an unexpected snag.
        </h1>

        <p className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          Your data is safe. Try reloading this section or head back to the home
          page.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="sticker-pill inline-flex h-11 cursor-pointer items-center gap-2 bg-charcoal px-5 text-sm font-extrabold text-white hover:bg-primary-hover"
          >
            <RotateCcw className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link
            href="/"
            className="sticker-pill inline-flex h-11 items-center gap-2 bg-surface px-5 text-sm font-extrabold text-ink hover:bg-surface-muted"
          >
            <Home className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
