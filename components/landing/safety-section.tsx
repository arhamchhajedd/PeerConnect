/**
 * Landing page safety, privacy, and free-barter bento section.
 */

import { BookOpen, Lock, MessageCircle, ShieldCheck, Star } from "lucide-react";
import type { ReactElement } from "react";

function FreeForeverCard(): ReactElement {
  return (
    <article className="sticker-card sticker-press flex flex-col justify-between bg-teal p-6 text-white sm:p-8 lg:col-span-7">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
          FREE FOREVER
        </span>
        <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
          Zero paid tutor paywalls
        </h3>
        <p className="mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-white/90 sm:text-base">
          Private tutors drain student budgets. On PeerConnect, teaching what
          you already know is how you learn what you need—both sides win every
          session.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-[18px] border-2 border-ink bg-surface p-3.5 text-ink shadow-[3px_3px_0_#141414]">
          <p className="font-mono text-[11px] font-extrabold uppercase text-muted-foreground">
            Traditional tutoring
          </p>
          <p className="mt-1 text-sm font-extrabold">
            Expensive hourly fees &amp; one-way lectures
          </p>
        </div>
        <div className="rounded-[18px] border-2 border-ink bg-cream p-3.5 text-ink shadow-[3px_3px_0_#141414]">
          <p className="font-mono text-[11px] font-extrabold uppercase text-teal">
            PeerConnect swap
          </p>
          <p className="mt-1 text-sm font-extrabold">
            $0 reciprocal sessions with campus peers
          </p>
        </div>
      </div>
    </article>
  );
}

function ConsentChatCard(): ReactElement {
  return (
    <article className="sticker-card sticker-press flex flex-col justify-between bg-cream p-6 text-ink sm:p-8 lg:col-span-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block rounded-full border-2 border-ink bg-lavender px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
            CONSENT-FIRST CHAT
          </span>
          <MessageCircle
            className="h-5 w-5 stroke-[2.5] text-ink"
            aria-hidden="true"
          />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
          No unsolicited DMs
        </h3>
        <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/85">
          Real-time conversation windows stay locked until both students agree
          to a swap. Decline a request and no chat channel ever opens.
        </p>
      </div>
      <div className="mt-6 rounded-[18px] border-2 border-ink bg-surface px-4 py-3 text-xs font-extrabold text-ink shadow-[3px_3px_0_#141414]">
        <span className="inline-flex items-center gap-2">
          <Lock
            className="h-4 w-4 shrink-0 stroke-[2.5] text-teal"
            aria-hidden="true"
          />
          Enforced by PostgreSQL Row Level Security
        </span>
      </div>
    </article>
  );
}

function SafetyControlsCard(): ReactElement {
  return (
    <article className="sticker-card sticker-press flex flex-col justify-between bg-coral p-6 text-ink sm:p-8 lg:col-span-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
            SAFETY CONTROLS
          </span>
          <ShieldCheck
            className="h-5 w-5 stroke-[2.5] text-ink"
            aria-hidden="true"
          />
        </div>
        <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em]">
          Your campus, your comfort
        </h3>
        <p className="mt-2.5 text-sm font-medium leading-relaxed text-ink/90">
          Switch between your own college or all campuses, and choose who
          appears in your feed: Everyone, Female only, or Male only.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2 text-xs font-extrabold">
        <span className="rounded-full border-2 border-ink bg-surface px-3 py-1">
          My campus
        </span>
        <span className="rounded-full border-2 border-ink bg-cream px-3 py-1">
          5 swaps / day cap
        </span>
        <span className="rounded-full border-2 border-ink bg-mint px-3 py-1">
          Private ID card
        </span>
      </div>
    </article>
  );
}

function TrustPrivacyCard(): ReactElement {
  return (
    <article className="sticker-card sticker-press flex flex-col justify-between bg-charcoal p-6 text-white sm:p-8 lg:col-span-7">
      <div>
        <span className="inline-block rounded-full border-2 border-ink bg-mustard px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
          TRUST &amp; PRIVACY
        </span>
        <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
          5-star campus profiles—zero personal PII exposed
        </h3>
        <p className="mt-2.5 max-w-xl text-sm font-medium leading-relaxed text-white/85 sm:text-base">
          Inspect a peer&apos;s skills, average star rating, and written reviews
          before accepting a swap. Your email, phone, DOB, address, and student
          ID card are never shared with other students.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2.5 text-xs font-extrabold">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-white/25 bg-white/10 px-3.5 py-1.5 text-white">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          Skills &amp; Department visible
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-white/25 bg-white/10 px-3.5 py-1.5 text-white">
          <Star
            className="h-3.5 w-3.5 fill-mustard text-mustard"
            aria-hidden="true"
          />
          Verified swap reviews
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-teal-soft px-3.5 py-1.5 text-ink">
          <Lock className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
          Phone, email &amp; ID hidden
        </span>
      </div>
    </article>
  );
}

/**
 * Renders the asymmetric 4-card bento grid explaining PeerConnect's safety and free model.
 */
export function SafetySection(): ReactElement {
  return (
    <section
      id="safety"
      className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
    >
      <div className="mb-8 max-w-2xl space-y-2.5">
        <span className="inline-block rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_#141414]">
          Why PeerConnect
        </span>
        <h2 className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl">
          Built for real campus life—and real student safety
        </h2>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-12">
        <FreeForeverCard />
        <ConsentChatCard />
        <SafetyControlsCard />
        <TrustPrivacyCard />
      </div>
    </section>
  );
}
