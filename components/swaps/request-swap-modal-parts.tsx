"use client";

/**
 * Validation helpers and sub-sections for the RequestSwapModal dialog.
 */

import { ArrowLeftRight, FileText, ShieldAlert, X } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import { SWAP_LIMITS } from "@/lib/validation/swaps";
import type { CampusPeerItem, SwapUsageLimits } from "@/types/database";

const MAX_COMBINED_SKILL_CHARS = 60;

export interface SwapModalFieldErrors {
  offeredSkill?: string;
  requestedSkill?: string;
  coverLetter?: string;
}

export function resolveLimitWarning(
  limits: SwapUsageLimits,
  dailyRemaining: number
): string | null {
  if (dailyRemaining === 0) {
    return "Daily limit reached (5/5 requests used in the last 24 hours).";
  }
  if (limits.pendingUsed >= limits.pendingLimit) {
    return "Pending limit reached (5/5 pending outgoing requests).";
  }
  if (limits.activeUsed >= limits.activeLimit) {
    return "Active swaps limit reached (5/5 active swaps).";
  }
  return null;
}

export function validateModalSelection(
  offered: readonly string[],
  requested: readonly string[]
): SwapModalFieldErrors {
  const errors: SwapModalFieldErrors = {};
  if (offered.length === 0) {
    errors.offeredSkill = "Select at least one skill you will teach.";
  } else if (offered.join(", ").length > MAX_COMBINED_SKILL_CHARS) {
    errors.offeredSkill =
      "Selected teaching skills exceed 60 characters total. Pick fewer skills.";
  }

  if (requested.length === 0) {
    errors.requestedSkill = "Select at least one skill you want to learn.";
  } else if (requested.join(", ").length > MAX_COMBINED_SKILL_CHARS) {
    errors.requestedSkill =
      "Selected learning skills exceed 60 characters total. Pick fewer skills.";
  }

  return errors;
}

export function RequestSwapHeader({
  peer,
  onClose,
}: {
  peer: CampusPeerItem;
  onClose: () => void;
}): ReactElement {
  return (
    <div className="flex items-start justify-between gap-3 border-b-2 border-ink bg-lavender px-6 py-5">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-0.5 text-[11px] font-extrabold text-ink">
          <ArrowLeftRight className="h-3 w-3 stroke-[2.5]" />
          Propose skill swap
        </span>
        <h2
          id="request-swap-title"
          className="mt-2 text-xl font-extrabold tracking-[-0.02em] text-white"
        >
          Swap with {peer.display_name}
        </h2>
        <p className="text-xs font-semibold text-white/90">
          {peer.campus_name}
          {peer.department ? ` · ${peer.department}` : ""}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close modal"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-coral-soft cursor-pointer"
      >
        <X className="h-4 w-4 stroke-[2.5]" />
      </button>
    </div>
  );
}

export function RequestSwapNotices({
  dailyRemaining,
  dailyLimit,
  limitWarning,
  missingOwnSkills,
  error,
}: {
  dailyRemaining: number;
  dailyLimit: number;
  limitWarning: string | null;
  missingOwnSkills: boolean;
  error: string | null;
}): ReactElement {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-cream/75 px-4 py-2.5 text-xs font-extrabold text-ink">
        <span>Daily requests remaining</span>
        <span className="font-mono">
          {dailyRemaining} / {dailyLimit} today
        </span>
      </div>
      {limitWarning ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5]" />
          <span>{limitWarning}</span>
        </div>
      ) : null}
      {missingOwnSkills ? (
        <div className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 text-xs font-bold text-ink">
          Add at least one teach &amp; learn skill in your{" "}
          <Link href="/profile" className="underline">
            Profile
          </Link>{" "}
          to send a swap request.
        </div>
      ) : null}
      {error ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
        >
          {error}
        </div>
      ) : null}
    </>
  );
}

export function CoverLetterField({
  peerName,
  value,
  disabled,
  error,
  onChange,
}: {
  peerName: string;
  value: string;
  disabled: boolean;
  error?: string;
  onChange: (value: string) => void;
}): ReactElement {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor="swap-cover-letter"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.06em] text-ink"
        >
          <FileText className="h-3.5 w-3.5 stroke-[2.5]" />
          Cover letter (optional)
        </label>
        <span className="font-mono text-xs font-bold text-muted-foreground">
          {value.length}/{SWAP_LIMITS.coverLetterMax}
        </span>
      </div>
      <textarea
        id="swap-cover-letter"
        rows={3}
        maxLength={SWAP_LIMITS.coverLetterMax}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={`Hi ${peerName}! I'd love to swap skills — I'm free after lectures this week.`}
        className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-2.5 text-sm font-medium text-ink placeholder:text-muted-foreground/50 focus:shadow-[3px_3px_0_#141414]"
      />
      {error ? (
        <p role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}
