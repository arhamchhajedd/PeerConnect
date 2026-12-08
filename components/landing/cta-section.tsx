/**
 * Closing call-to-action sticker banner for the landing page.
 */

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

/**
 * Renders the bottom signup/login CTA banner.
 */
export function CtaSection(): ReactElement {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-4 pb-16 sm:px-6 lg:px-8 lg:pb-22">
      <div className="sticker-card relative overflow-hidden bg-peach p-7 sm:p-10 lg:p-12">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-block rounded-full border-2 border-ink bg-cream px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink">
              Free for every student
            </span>
            <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl lg:text-4xl">
              Ready to trade skills on your campus?
            </h2>
            <p className="text-sm font-medium leading-relaxed text-ink/85 sm:text-base">
              Create your free account in 30 seconds, add what you can teach and
              want to learn, and match with peers today.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/signup"
              className="sticker-pill inline-flex h-12 w-full shrink-0 items-center justify-center gap-2 bg-charcoal px-6 text-sm font-extrabold text-white hover:bg-primary-hover sm:w-auto"
            >
              <span>Join PeerConnect</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="sticker-pill inline-flex h-12 w-full shrink-0 items-center justify-center bg-surface px-6 text-sm font-extrabold text-ink hover:bg-surface-muted sm:w-auto"
            >
              Log in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
