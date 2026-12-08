/**
 * Landing page hero section with value proposition copy and illustrative swap card.
 */

import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Lock,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

interface ExampleStudentRowProps {
  letter: string;
  avatarBgClass: string;
  name: string;
  meta: string;
  teaches: string;
  learns: string;
}

function ExampleStudentRow({
  letter,
  avatarBgClass,
  name,
  meta,
  teaches,
  learns,
}: ExampleStudentRowProps): ReactElement {
  return (
    <div className="flex items-center gap-3 rounded-[20px] border-2 border-ink bg-surface p-3.5 shadow-[3px_3px_0_#141414]">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink ${avatarBgClass} text-sm font-extrabold text-ink sm:h-12 sm:w-12 sm:rounded-[16px]`}
      >
        {letter}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-extrabold text-ink">{name}</p>
          <span className="font-mono text-[11px] font-bold text-muted-foreground">
            {meta}
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
          <span className="rounded-full border border-ink bg-teal-soft px-2 py-0.5 text-ink">
            Teaches: {teaches}
          </span>
          <span className="rounded-full border border-ink bg-peach px-2 py-0.5 text-ink">
            Learns: {learns}
          </span>
        </div>
      </div>
    </div>
  );
}

function HeroCapabilityBadges(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2 pt-2">
      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
        <Lock className="h-3.5 w-3.5 stroke-[2.5] text-teal" aria-hidden="true" />
        Accepted-only chat
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
        <ShieldCheck
          className="h-3.5 w-3.5 stroke-[2.5] text-lavender-deep"
          aria-hidden="true"
        />
        Safety filters
      </span>
      <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0_#141414]">
        <Star
          className="h-3.5 w-3.5 fill-mustard stroke-[2.2] text-ink"
          aria-hidden="true"
        />
        5-star peer reviews
      </span>
    </div>
  );
}

function HeroCopyColumn(): ReactElement {
  return (
    <div className="animate-fade-up space-y-6 lg:col-span-7">
      <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[3px_3px_0_#141414] sm:px-4 sm:text-xs sm:tracking-[0.08em]">
        <GraduationCap className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
        <span>
          Campus-only · 100% free
          <span className="hidden sm:inline"> · Zero tutor bills</span>
        </span>
      </div>

      <h1 className="text-[34px] leading-[1.08] font-extrabold tracking-[-0.04em] text-ink sm:text-5xl sm:leading-[1.06] lg:text-[60px] lg:leading-[1.03]">
        Teach what you&apos;re good at.{" "}
        <span className="mt-2 inline-block rounded-[18px] border-2 border-ink bg-lavender px-3 py-1 text-ink shadow-[4px_4px_0_#141414] sm:mt-1.5 sm:rounded-2xl sm:px-3.5">
          Learn what you need.
        </span>
      </h1>

      <p className="max-w-xl text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
        Every student is strong in some subjects and stuck in others. PeerConnect matches
        you with complementary peers on your own campus so you can swap skills
        directly—with accepted-only real-time chat and 5-star peer reviews.
      </p>

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
        <Link
          href="/signup"
          className="sticker-pill inline-flex h-13 w-full items-center justify-center gap-2 bg-charcoal px-7 text-sm font-extrabold text-white hover:bg-primary-hover sm:w-auto"
        >
          <span>Start swapping free</span>
          <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
        </Link>
        <Link
          href="/login"
          className="sticker-pill inline-flex h-13 w-full items-center justify-center bg-surface px-6 text-sm font-extrabold text-ink hover:bg-surface-muted sm:w-auto"
        >
          Log in
        </Link>
      </div>

      <HeroCapabilityBadges />
    </div>
  );
}

function HeroSwapCardFooter(): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-lavender-deep px-5 py-3.5 text-xs font-bold text-white sm:px-6">
      <span className="inline-flex items-center gap-1.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
        Mutual 2-way match
      </span>
      <span className="inline-flex items-center gap-1 rounded-full bg-charcoal px-3 py-1 text-[11px] font-extrabold text-white">
        <Users className="h-3 w-3" aria-hidden="true" />
        $0 / session
      </span>
    </div>
  );
}

function HeroExampleSwapCard(): ReactElement {
  return (
    <div className="animate-fade-up lg:col-span-5">
      <div className="sticker-card sticker-press overflow-hidden bg-lavender">
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
              <span
                aria-hidden="true"
                className="animate-soft-pulse h-2 w-2 rounded-full bg-teal"
              />
              Example swap
            </span>
            <span className="rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold text-ink">
              Same campus
            </span>
          </div>

          <h2 className="mt-4 text-xl font-extrabold tracking-[-0.03em] text-ink sm:text-2xl">
            English ⇄ Maths Swap
          </h2>

          <div className="relative mt-4 space-y-2.5">
            <ExampleStudentRow
              letter="A"
              avatarBgClass="bg-coral"
              name="Student A"
              meta="CS · Yr 3"
              teaches="English"
              learns="Maths"
            />
            <div className="flex justify-center">
              <span
                aria-hidden="true"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink shadow-[2px_2px_0_#141414]"
              >
                <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
              </span>
            </div>
            <ExampleStudentRow
              letter="B"
              avatarBgClass="bg-mustard"
              name="Student B"
              meta="Design · Yr 2"
              teaches="Maths"
              learns="English"
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-[16px] border-2 border-ink bg-surface/95 p-2 text-center text-[10px] font-extrabold text-ink sm:text-[11px]">
            <div className="rounded-xl bg-cream px-1.5 py-1.5">1. Request</div>
            <div className="rounded-xl bg-teal-soft px-1.5 py-1.5">2. Live Chat</div>
            <div className="rounded-xl bg-peach px-1.5 py-1.5">3. 5★ Review</div>
          </div>
        </div>
        <HeroSwapCardFooter />
      </div>
    </div>
  );
}

/**
 * Renders the top hero banner of the PeerConnect landing page.
 */
export function HeroSection(): ReactElement {
  return (
    <section className="relative border-b-2 border-ink/10 bg-[radial-gradient(#14141418_1px,transparent_1px)] [background-size:22px_22px]">
      <div className="mx-auto w-full max-w-6xl px-4 pt-10 pb-14 sm:px-6 sm:pt-14 sm:pb-18 lg:px-8 lg:pt-18 lg:pb-22">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <HeroCopyColumn />
          <HeroExampleSwapCard />
        </div>
      </div>
    </section>
  );
}
