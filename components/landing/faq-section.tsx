/**
 * Accessible native-accordion FAQ section (zero client JavaScript).
 */

import { Plus } from "lucide-react";
import type { ReactElement } from "react";

import { FAQ_ITEMS } from "@/components/landing/landing-data";

/**
 * Renders the PeerConnect frequently asked questions accordion.
 */
export function FaqSection(): ReactElement {
  return (
    <section
      id="faq"
      className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-8 text-center">
        <span className="inline-block rounded-full border-2 border-ink bg-cream px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
          FAQ
        </span>
        <h2 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          Quick answers
        </h2>
        <p className="mt-2 text-sm font-medium text-muted-foreground sm:text-base">
          Everything you need to know about trading skills on PeerConnect.
        </p>
      </div>

      <div className="space-y-3.5">
        {FAQ_ITEMS.map((item, idx) => (
          <details
            key={item.question}
            open={idx === 0}
            className="group sticker-card-sm bg-surface transition-colors open:bg-cream/40"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 text-left text-base font-extrabold text-ink sm:p-6 [&::-webkit-details-marker]:hidden">
              <span>{item.question}</span>
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink transition-transform duration-200 group-open:rotate-45 group-open:bg-lavender"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
              </span>
            </summary>
            <div className="px-5 pb-5 text-sm font-medium leading-relaxed text-muted-foreground sm:px-6 sm:pb-6 sm:text-[15px]">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
