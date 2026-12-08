import { ArrowLeft, Compass, Repeat2 } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

export default function NotFound(): ReactElement {
  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-16 text-ink"
    >
      <div className="sticker-card w-full max-w-lg bg-surface p-8 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] border-2 border-ink bg-lavender shadow-[4px_4px_0_#141414]">
          <Repeat2 className="h-8 w-8 stroke-[2.5] text-ink" aria-hidden="true" />
        </div>

        <p className="mt-6 inline-flex rounded-full border-2 border-ink bg-cream px-3.5 py-1 font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
          404 · Page not found
        </p>

        <h1 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          This campus page wandered off.
        </h1>

        <p className="mt-3 text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">
          The link you followed may be outdated or the student profile is no longer
          available. Head back home or jump straight into your dashboard.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="sticker-pill inline-flex h-11 items-center gap-2 bg-surface px-5 text-sm font-extrabold text-ink hover:bg-surface-muted"
          >
            <ArrowLeft className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/dashboard"
            className="sticker-pill inline-flex h-11 items-center gap-2 bg-charcoal px-5 text-sm font-extrabold text-white hover:bg-primary-hover"
          >
            <Compass className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            <span>Open Dashboard</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
