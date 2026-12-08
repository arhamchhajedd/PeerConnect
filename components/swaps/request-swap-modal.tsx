"use client";

/**
 * Modal dialog for proposing a structured skill swap with multi-select skills
 * and an optional cover letter.
 */

import {
  ArrowLeftRight,
  FileText,
  Send,
  ShieldAlert,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";

import { createSwapRequestAction } from "@/app/swaps/actions";
import { Button } from "@/components/ui/button";
import { StickerMultiSelect } from "@/components/ui/multi-select";
import { SWAP_LIMITS } from "@/lib/validation/swaps";
import type {
  CampusPeerItem,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

const MAX_COMBINED_SKILL_CHARS = 60;

interface RequestSwapModalProps {
  peer: CampusPeerItem | null;
  mode: "learn" | "teach";
  myTeachSkills: UserSkill[];
  myLearnSkills: UserSkill[];
  limits: SwapUsageLimits;
  onClose: () => void;
  onSent: (peerUserId: string) => void;
}

interface SwapModalFieldErrors {
  offeredSkill?: string;
  requestedSkill?: string;
  coverLetter?: string;
}

function resolveLimitWarning(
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

function validateModalSelection(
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

function RequestSwapHeader({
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

/**
 * Renders the modal dialog for sending a skill swap request to a campus peer.
 */
export function RequestSwapModal({
  peer,
  mode,
  myTeachSkills,
  myLearnSkills,
  limits,
  onClose,
  onSent,
}: RequestSwapModalProps): ReactElement | null {
  const teachOptions = useMemo(
    () => Array.from(new Set(myTeachSkills.map((skill) => skill.skill_name))),
    [myTeachSkills]
  );

  const learnOptions = useMemo(() => {
    const raw =
      mode === "learn"
        ? (peer?.skills ?? []).map((skill) => skill.skill_name)
        : myLearnSkills.map((skill) => skill.skill_name);
    return Array.from(new Set(raw));
  }, [mode, peer, myLearnSkills]);

  const [selectedOffered, setSelectedOffered] = useState<string[]>(() =>
    teachOptions[0] ? [teachOptions[0]] : []
  );
  const [selectedRequested, setSelectedRequested] = useState<string[]>(() =>
    learnOptions[0] ? [learnOptions[0]] : []
  );
  const [coverLetter, setCoverLetter] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<SwapModalFieldErrors>({});
  const [isSending, startSendTransition] = useTransition();

  useEffect(() => {
    if (!peer) {
      return;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [peer, onClose]);

  if (!peer) {
    return null;
  }

  const dailyRemaining = Math.max(0, limits.dailyLimit - limits.dailyUsed);
  const limitWarning = resolveLimitWarning(limits, dailyRemaining);
  const isAtLimit = Boolean(limitWarning);
  const missingOwnSkills =
    teachOptions.length === 0 || learnOptions.length === 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!peer) {
      return;
    }

    setError(null);
    const localErrors = validateModalSelection(
      selectedOffered,
      selectedRequested
    );
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setFieldErrors({});
    startSendTransition(async () => {
      const result = await createSwapRequestAction({
        recipientId: peer.user_id,
        offeredSkills: selectedOffered,
        requestedSkills: selectedRequested,
        coverLetter,
      });

      if (result.status === "error") {
        setError(result.message ?? "Could not send swap request.");
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        return;
      }

      onSent(peer.user_id);
      onClose();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-swap-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sticker-card animate-fade-up max-h-[92vh] w-full max-w-lg overflow-y-auto bg-surface">
        <RequestSwapHeader peer={peer} onClose={onClose} />

        <form onSubmit={handleSubmit} noValidate className="space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-cream/75 px-4 py-2.5 text-xs font-extrabold text-ink">
            <span>Daily requests remaining</span>
            <span className="font-mono">
              {dailyRemaining} / {limits.dailyLimit} today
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

          <StickerMultiSelect
            id="swap-offered-skill"
            label="Skill(s) you will teach"
            placeholder="Select from your teaching skills"
            options={teachOptions}
            selected={selectedOffered}
            onChange={setSelectedOffered}
            disabled={isSending || isAtLimit || teachOptions.length === 0}
            error={fieldErrors.offeredSkill}
            pillColorClass="bg-teal-soft"
            emptyMessage="Add teaching skills in your Profile first."
          />

          <StickerMultiSelect
            id="swap-requested-skill"
            label="Skill(s) you want to learn"
            placeholder={
              mode === "learn"
                ? `Select from ${peer.display_name}'s skills`
                : "Select from your learning goals"
            }
            options={learnOptions}
            selected={selectedRequested}
            onChange={setSelectedRequested}
            disabled={isSending || isAtLimit || learnOptions.length === 0}
            error={fieldErrors.requestedSkill}
            pillColorClass="bg-peach"
            emptyMessage="No listed skills available to select."
          />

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
                {coverLetter.length}/{SWAP_LIMITS.coverLetterMax}
              </span>
            </div>
            <textarea
              id="swap-cover-letter"
              rows={4}
              maxLength={SWAP_LIMITS.coverLetterMax}
              value={coverLetter}
              onChange={(event) => setCoverLetter(event.target.value)}
              disabled={isSending || isAtLimit}
              placeholder={`Introduce yourself to ${peer.display_name}, share how you can help them, and suggest when you're free to meet on campus...`}
              className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-medium text-ink placeholder:font-normal placeholder:text-muted-foreground/50 focus:shadow-[3px_3px_0_#141414] disabled:opacity-55"
            />
            {fieldErrors.coverLetter ? (
              <p role="alert" className="text-xs font-bold text-coral">
                {fieldErrors.coverLetter}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/10 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onClose}
              disabled={isSending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isAtLimit || missingOwnSkills}
              isLoading={isSending}
              loadingText="Sending..."
            >
              <Send className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Send swap request</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
