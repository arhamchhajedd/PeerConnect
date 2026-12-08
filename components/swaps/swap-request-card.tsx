"use client";

/**
 * Individual swap request card displaying peer identity, skill exchange summary,
 * optional cover letter, and contextual lifecycle action buttons.
 */

import {
  Check,
  CheckCircle2,
  FileText,
  MessageCircle,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/format/date";
import { getInitialsFromName } from "@/lib/profile/identity";
import type { SwapRequestWithPeer, SwapStatus } from "@/types/database";

const PEER_AVATAR_SIZE = 48;

const STATUS_BADGE_CLASSES: Record<SwapStatus, string> = {
  accepted: "bg-mint text-ink",
  completed: "bg-lavender text-ink",
  pending: "bg-cream text-ink",
  declined: "bg-surface-muted text-muted-foreground",
  cancelled: "bg-surface-muted text-muted-foreground",
};

export type SwapLifecycleAction = "accept" | "decline" | "cancel" | "complete";

export interface SwapRequestCardProps {
  swap: SwapRequestWithPeer;
  currentUserId: string;
  isBusy: boolean;
  onAction: (swapId: string, action: SwapLifecycleAction) => void;
  onOpenReview: (swap: SwapRequestWithPeer) => void;
}

function SwapPeerHeader({ swap }: { swap: SwapRequestWithPeer }): ReactElement {
  const academicMeta = [
    swap.peer_campus,
    swap.peer_department,
    swap.peer_year ? `Year ${swap.peer_year}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3">
        <Link
          href={`/students/${swap.peer_id}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border-2 border-ink bg-lavender text-sm font-extrabold text-ink shadow-[2px_2px_0_#141414] transition-transform hover:scale-105"
        >
          {swap.peer_avatar_url ? (
            <Image
              src={swap.peer_avatar_url}
              alt={swap.peer_name}
              width={PEER_AVATAR_SIZE}
              height={PEER_AVATAR_SIZE}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitialsFromName(swap.peer_name)
          )}
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Link
              href={`/students/${swap.peer_id}`}
              className="truncate text-base font-extrabold text-ink hover:underline"
            >
              {swap.peer_name}
            </Link>
            {swap.peer_has_id_card ? (
              <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-mint px-2 py-0.5 text-[10px] font-extrabold text-ink">
                <ShieldCheck className="h-3 w-3 stroke-[2.5]" />
                ID
              </span>
            ) : null}
          </div>
          <p className="truncate text-xs font-semibold text-muted-foreground">
            {academicMeta}
          </p>
        </div>
      </div>

      <span
        className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${STATUS_BADGE_CLASSES[swap.status]}`}
      >
        {swap.status}
      </span>
    </div>
  );
}

function SwapCardActions({
  swap,
  isRequester,
  isBusy,
  onAction,
  onOpenReview,
}: {
  swap: SwapRequestWithPeer;
  isRequester: boolean;
  isBusy: boolean;
  onAction: (swapId: string, action: SwapLifecycleAction) => void;
  onOpenReview: (swap: SwapRequestWithPeer) => void;
}): ReactElement {
  if (swap.status === "pending" && !isRequester) {
    return (
      <>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isBusy}
          onClick={() => onAction(swap.id, "decline")}
        >
          <X className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Decline</span>
        </Button>
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isBusy}
          loadingText="..."
          onClick={() => onAction(swap.id, "accept")}
        >
          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Accept swap</span>
        </Button>
      </>
    );
  }

  if (swap.status === "pending" && isRequester) {
    return (
      <Button
        type="button"
        variant="secondary"
        size="sm"
        isLoading={isBusy}
        loadingText="Cancelling..."
        onClick={() => onAction(swap.id, "cancel")}
      >
        Cancel request
      </Button>
    );
  }

  if (swap.status === "accepted") {
    return (
      <>
        <Link
          href={`/messages?swap=${swap.id}`}
          className="sticker-pill inline-flex h-9 items-center gap-1.5 bg-charcoal px-4 text-xs font-extrabold text-white"
        >
          <MessageCircle className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Message</span>
        </Link>
        <Button
          type="button"
          variant="lavender"
          size="sm"
          disabled={isBusy}
          onClick={() => onOpenReview(swap)}
        >
          <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Mark completed</span>
        </Button>
      </>
    );
  }

  if (swap.status === "completed") {
    return (
      <>
        {!swap.has_reviewed ? (
          <Button
            type="button"
            variant="mustard"
            size="sm"
            onClick={() => onOpenReview(swap)}
          >
            <Star className="h-3.5 w-3.5 fill-ink stroke-[2.5]" />
            <span>Rate peer</span>
          </Button>
        ) : null}
        <Link
          href={`/messages?swap=${swap.id}`}
          className="sticker-pill inline-flex h-9 items-center gap-1.5 bg-surface px-4 text-xs font-extrabold text-ink"
        >
          <MessageCircle className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>View chat</span>
        </Link>
      </>
    );
  }

  return <></>;
}

/**
 * Renders a swap request card with skill exchange summary, cover letter, and actions.
 */
export function SwapRequestCard({
  swap,
  currentUserId,
  isBusy,
  onAction,
  onOpenReview,
}: SwapRequestCardProps): ReactElement {
  const isRequester = swap.requester_id === currentUserId;

  return (
    <article className="sticker-card flex flex-col justify-between overflow-hidden bg-surface">
      <div className="space-y-4 p-5">
        <SwapPeerHeader swap={swap} />

        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border-2 border-ink bg-background p-3 text-xs">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
              {isRequester ? "You teach" : "They teach"}
            </p>
            <p className="mt-1 font-extrabold text-ink">{swap.offered_skill}</p>
          </div>
          <div className="border-l-2 border-ink/10 pl-3">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
              {isRequester ? "You learn" : "They want to learn"}
            </p>
            <p className="mt-1 font-extrabold text-ink">{swap.requested_skill}</p>
          </div>
        </div>

        {swap.cover_letter ? (
          <div className="rounded-2xl border-2 border-ink/20 bg-cream/60 p-3.5">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
              <FileText className="h-3 w-3 stroke-[2.5]" />
              Cover letter
            </p>
            <p className="mt-1.5 whitespace-pre-line text-xs font-medium leading-relaxed text-ink">
              {swap.cover_letter}
            </p>
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-background px-5 py-3">
        <span className="text-[11px] font-bold text-muted-foreground">
          {formatShortDate(swap.created_at)}
        </span>

        <div className="flex items-center gap-2">
          <SwapCardActions
            swap={swap}
            isRequester={isRequester}
            isBusy={isBusy}
            onAction={onAction}
            onOpenReview={onOpenReview}
          />
        </div>
      </div>
    </article>
  );
}
