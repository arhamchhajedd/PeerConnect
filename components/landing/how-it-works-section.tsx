/**
 * Landing page 4-step workflow overview section.
 */

import type { ReactElement } from "react";

import { HOW_IT_WORKS_STEPS } from "@/components/landing/landing-data";

/**
 * Renders the four-step PeerConnect skill-swap lifecycle cards.
 */
export function HowItWorksSection(): ReactElement {
  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-8 max-w-2xl space-y-2.5">
        <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
          How it works
        </span>
        <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          From signup to your first campus swap in minutes
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {HOW_IT_WORKS_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.step}
              className={`sticker-card sticker-press flex flex-col justify-between ${item.bg} p-6`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-[16px] border-2 border-ink ${item.badgeBg} shadow-[2px_2px_0_#141414]`}
                  >
                    <Icon className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-ink/25 bg-surface/70 px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
                    STEP {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-extrabold tracking-[-0.02em] text-ink sm:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/85">
                  {item.description}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
