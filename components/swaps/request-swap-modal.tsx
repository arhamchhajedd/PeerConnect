"use client";

/**
 * Modal dialog for proposing a structured skill swap with multi-select skills
 * and an optional cover letter.
 */

import { Send } from "lucide-react";
import {
  useEffect,
  useMemo,
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";

import { createSwapRequestAction } from "@/app/swaps/actions";
import {
  CoverLetterField,
  RequestSwapHeader,
  RequestSwapNotices,
  resolveLimitWarning,
  validateModalSelection,
  type SwapModalFieldErrors,
} from "@/components/swaps/request-swap-modal-parts";
import { Button } from "@/components/ui/button";
import { StickerMultiSelect } from "@/components/ui/multi-select";
import type {
  CampusPeerItem,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

interface RequestSwapModalProps {
  peer: CampusPeerItem | null;
  mode: "learn" | "teach";
  myTeachSkills: UserSkill[];
  myLearnSkills: UserSkill[];
  limits: SwapUsageLimits;
  onClose: () => void;
  onSent: (peerUserId: string) => void;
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
    const localErrors = validateModalSelection(selectedOffered, selectedRequested);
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
          <RequestSwapNotices
            dailyRemaining={dailyRemaining}
            dailyLimit={limits.dailyLimit}
            limitWarning={limitWarning}
            missingOwnSkills={missingOwnSkills}
            error={error}
          />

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

          <CoverLetterField
            peerName={peer.display_name}
            value={coverLetter}
            disabled={isSending || isAtLimit}
            error={fieldErrors.coverLetter}
            onChange={setCoverLetter}
          />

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
