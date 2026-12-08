"use client";

/**
 * Header and message-list subcomponents for the active chat thread pane.
 */

import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement, RefObject } from "react";

import { Button } from "@/components/ui/button";
import { getInitialsFromName } from "@/lib/profile/identity";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

const HEADER_AVATAR_SIZE = 40;

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

/**
 * Renders the peer identity header and swap completion/rating controls.
 */
export function ThreadHeader({
  swap,
  onBack,
  onOpenReview,
}: {
  swap: SwapRequestWithPeer;
  onBack: () => void;
  onOpenReview: () => void;
}): ReactElement {
  const isAccepted = swap.status === "accepted";
  const peerMeta = [
    swap.peer_campus,
    swap.peer_department,
    swap.peer_year ? `Year ${swap.peer_year}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-surface px-4 py-3.5 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-background text-ink lg:hidden cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
        </button>

        <Link
          href={`/students/${swap.peer_id}`}
          className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink bg-lavender text-xs font-extrabold text-ink transition-transform hover:scale-105"
        >
          {swap.peer_avatar_url ? (
            <Image
              src={swap.peer_avatar_url}
              alt={swap.peer_name}
              width={HEADER_AVATAR_SIZE}
              height={HEADER_AVATAR_SIZE}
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
            {peerMeta}
          </p>
        </div>
      </div>

      {isAccepted ? (
        <Button type="button" variant="lavender" size="sm" onClick={onOpenReview}>
          <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Mark completed</span>
        </Button>
      ) : (
        <div className="flex items-center gap-2">
          {!swap.has_reviewed ? (
            <Button type="button" variant="mustard" size="sm" onClick={onOpenReview}>
              <Star className="h-3.5 w-3.5 fill-ink stroke-[2.5]" />
              <span>Rate peer</span>
            </Button>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-lavender-soft px-3 py-1 text-xs font-extrabold text-ink">
            <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
            Completed
          </span>
        </div>
      )}
    </header>
  );
}

function MessageBubbleList({
  messages,
  currentUserId,
  peerName,
  isLoading,
}: {
  messages: readonly SwapMessage[];
  currentUserId: string;
  peerName: string;
  isLoading: boolean;
}): ReactElement {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-1.5 text-xs font-extrabold text-ink">
          <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[2.5]" />
          Loading messages...
        </span>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm font-extrabold text-ink">
          Start your conversation with {peerName}
        </p>
        <p className="mt-1 max-w-xs text-xs font-medium text-muted-foreground">
          Pick a time and study spot on campus to swap skills.
        </p>
      </div>
    );
  }

  return (
    <>
      {messages.map((msg) => {
        const isMine = msg.sender_id === currentUserId;
        return (
          <div
            key={msg.id}
            className={`flex ${isMine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-[20px] border-2 border-ink px-4 py-2.5 shadow-[2px_2px_0_#141414] ${
                isMine
                  ? "rounded-br-md bg-charcoal text-white"
                  : "rounded-bl-md bg-surface text-ink"
              }`}
            >
              <p className="whitespace-pre-wrap break-words text-sm font-medium leading-relaxed">
                {msg.body}
              </p>
              <p
                suppressHydrationWarning
                className={`mt-1 text-right text-[10px] font-bold ${
                  isMine ? "text-white/65" : "text-muted-foreground"
                }`}
              >
                {formatMessageTime(msg.created_at)}
              </p>
            </div>
          </div>
        );
      })}
    </>
  );
}

/**
 * Renders the scrollable message thread with cover-letter context and auto-scroll anchor.
 */
export function MessageListBody({
  swap,
  currentUserId,
  messages,
  isLoading,
  bottomRef,
}: {
  swap: SwapRequestWithPeer;
  currentUserId: string;
  messages: readonly SwapMessage[];
  isLoading: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
}): ReactElement {
  return (
    <div className="flex-1 space-y-3 overflow-y-auto bg-background/60 p-4 sm:p-6">
      {swap.cover_letter ? (
        <div className="mx-auto max-w-lg rounded-2xl border-2 border-ink/20 bg-cream/75 px-4 py-3 text-center text-xs">
          <p className="font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
            Cover letter
          </p>
          <p className="mt-1 whitespace-pre-line font-medium text-ink">
            {swap.cover_letter}
          </p>
        </div>
      ) : null}

      <MessageBubbleList
        messages={messages}
        currentUserId={currentUserId}
        peerName={swap.peer_name}
        isLoading={isLoading}
      />
      <div ref={bottomRef} />
    </div>
  );
}
