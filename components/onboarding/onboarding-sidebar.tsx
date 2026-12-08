"use client";

/**
 * Onboarding navigation chrome: mobile step bar and desktop sidebar rail.
 */

import {
  ArrowLeftRight,
  Check,
  GraduationCap,
  LogOut,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { signOutAction } from "@/app/auth/actions";
import {
  LiveCampusPreviewCard,
  type OnboardingPreviewData,
} from "@/components/onboarding/live-campus-card";

const TOTAL_STEPS = 3;

const ONBOARDING_STEPS = [
  {
    number: 1,
    title: "Personal details",
    subtitle: "Name, DOB, phone & address",
    accentBg: "bg-coral text-ink",
    icon: UserRound,
  },
  {
    number: 2,
    title: "College & ID card",
    subtitle: "Campus, major & ID photo",
    accentBg: "bg-mustard text-ink",
    icon: GraduationCap,
  },
  {
    number: 3,
    title: "Skills to swap",
    subtitle: "Teach & learn tags",
    accentBg: "bg-lavender text-ink",
    icon: Sparkles,
  },
] as const;

function getMobileStepClass(
  isActive: boolean,
  isDone: boolean,
  accentBg: string
): string {
  if (isActive) {
    return accentBg;
  }
  if (isDone) {
    return "bg-mint text-ink";
  }
  return "bg-surface text-muted-foreground";
}

function getDesktopStepCardClass(isActive: boolean, isDone: boolean): string {
  if (isActive) {
    return "bg-surface shadow-[4px_4px_0_#141414]";
  }
  if (isDone) {
    return "bg-surface/80 hover:bg-surface cursor-pointer";
  }
  return "border-ink/25 bg-surface/40 opacity-70";
}

function getDesktopStepIconClass(
  isActive: boolean,
  isDone: boolean,
  accentBg: string
): string {
  if (isDone) {
    return "bg-mint text-ink";
  }
  if (isActive) {
    return accentBg;
  }
  return "bg-surface text-muted-foreground";
}

/**
 * Renders the compact mobile/tablet step bar at the top of `/onboarding`.
 */
export function OnboardingMobileHeader({ step }: { step: number }): ReactElement {
  return (
    <header className="border-b-2 border-ink bg-cream px-4 py-4 sm:px-6 lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-base font-extrabold tracking-[-0.02em] text-ink"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]">
            <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span>PeerConnect</span>
        </Link>

        <div className="flex items-center gap-2.5">
          <span className="rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink">
            Step {step} / {TOTAL_STEPS}
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              aria-label="Log out"
              className="sticker-pill inline-flex h-8 w-8 items-center justify-center bg-surface text-ink cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-2">
        {ONBOARDING_STEPS.map((item) => {
          const isActive = step === item.number;
          const isDone = step > item.number;
          return (
            <li
              key={item.number}
              className={`rounded-full border-2 border-ink px-2.5 py-1.5 text-center text-[11px] font-extrabold transition-colors ${getMobileStepClass(isActive, isDone, item.accentBg)}`}
            >
              {isDone ? "✓ " : `0${item.number} `}
              {item.title.split(" ")[0]}
            </li>
          );
        })}
      </ol>
    </header>
  );
}

function DesktopStepList({
  step,
  onSelectStep,
}: {
  step: number;
  onSelectStep: (targetStep: number) => void;
}): ReactElement {
  return (
    <nav aria-label="Onboarding steps">
      <ol className="space-y-3">
        {ONBOARDING_STEPS.map((item) => {
          const Icon = item.icon;
          const isActive = step === item.number;
          const isDone = step > item.number;

          return (
            <li key={item.number} aria-current={isActive ? "step" : undefined}>
              <button
                type="button"
                disabled={!isDone}
                onClick={() => isDone && onSelectStep(item.number)}
                className={`flex w-full items-center gap-3.5 rounded-[20px] border-2 border-ink p-3.5 text-left transition-all ${getDesktopStepCardClass(isActive, isDone)}`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink ${getDesktopStepIconClass(isActive, isDone, item.accentBg)}`}
                >
                  {isDone ? (
                    <Check className="h-5 w-5 stroke-[2.5]" />
                  ) : (
                    <Icon className="h-5 w-5 stroke-[2.5]" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{item.title}</p>
                  <p className="truncate text-xs font-medium text-muted-foreground">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * Renders the desktop left sidebar rail with step tracker, live preview, and sign-out footer.
 */
export function OnboardingDesktopSidebar({
  step,
  userEmail,
  preview,
  onSelectStep,
}: {
  step: number;
  userEmail: string;
  preview: OnboardingPreviewData;
  onSelectStep: (targetStep: number) => void;
}): ReactElement {
  return (
    <aside className="hidden w-[360px] shrink-0 flex-col justify-between border-r-[2.5px] border-ink bg-cream p-7 lg:flex xl:w-[410px] xl:p-9">
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em] text-ink"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]">
              <ArrowLeftRight className="h-5 w-5 stroke-[2.5]" />
            </span>
            <span>PeerConnect</span>
          </Link>
          <span className="rounded-full border-2 border-ink bg-surface px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
            Step {step}/{TOTAL_STEPS}
          </span>
        </div>

        <DesktopStepList step={step} onSelectStep={onSelectStep} />
        <LiveCampusPreviewCard preview={preview} />
      </div>

      <div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-ink/15 pt-4 text-xs">
        <span className="truncate font-semibold text-muted-foreground" title={userEmail}>
          {userEmail}
        </span>
        <form action={signOutAction}>
          <button
            type="submit"
            className="sticker-pill inline-flex h-8 items-center gap-1.5 bg-surface px-3 text-xs font-extrabold text-ink cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Log out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
