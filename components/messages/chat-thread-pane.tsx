"use client";

/**
 * Right-hand active chat thread pane: peer header, skill context bar,
 * scrollable message bubbles, and accepted-only composer.
 */

import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Loader2,
  Lock,
  MessageCircle,
  Send,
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
const MAX_MESSAGE_LENGTH = 1000;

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

function ThreadHeader({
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

function MessageListBody({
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

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-1.5 text-xs font-extrabold text-ink">
            <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[2.5]" />
            Loading messages...
          </span>
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm font-extrabold text-ink">
            Start your conversation with {swap.peer_name}
          </p>
          <p className="mt-1 max-w-xs text-xs font-medium text-muted-foreground">
            Pick a time and study spot on campus to swap skills.
          </p>
        </div>
      ) : (
        messages.map((msg) => {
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
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
}

function ThreadComposer({
  peerName,
  isAccepted,
  draft,
  isSending,
  onDraftChange,
  onSend,
}: {
  peerName: string;
  isAccepted: boolean;
  draft: string;
  isSending: boolean;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}): ReactElement {
  if (!isAccepted) {
    return (
      <div className="flex items-center justify-center gap-2 border-t-2 border-ink bg-cream px-5 py-4 text-xs font-extrabold text-ink">
        <Lock className="h-4 w-4 stroke-[2.5]" />
        <span>This swap is marked completed — chat is now read-only.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSend();
      }}
      className="flex items-end gap-3 border-t-2 border-ink bg-surface p-4 sm:px-6"
    >
      <div className="flex-1">
        <label htmlFor="workspace-chat-input" className="sr-only">
          Write a message
        </label>
        <textarea
          id="workspace-chat-input"
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSend();
            }
          }}
          disabled={isSending}
          placeholder={`Message ${peerName}... (Enter to send)`}
          className="max-h-32 min-h-11 w-full resize-none rounded-2xl border-2 border-ink bg-background px-4 py-2.5 text-sm font-medium text-ink placeholder:font-normal placeholder:text-muted-foreground/50 focus:bg-surface focus:shadow-[3px_3px_0_#141414]"
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        size="md"
        disabled={!draft.trim()}
        isLoading={isSending}
        loadingText="Sending..."
        className="shrink-0"
      >
        <Send className="h-4 w-4 stroke-[2.5]" />
        <span className="hidden sm:inline">Send</span>
      </Button>
    </form>
  );
}

export interface ChatThreadPaneProps {
  currentUserId: string;
  selectedSwap: SwapRequestWithPeer | null;
  messages: readonly SwapMessage[];
  mobileShowThread: boolean;
  isLoading: boolean;
  draft: string;
  error: string | null;
  isSending: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  onBack: () => void;
  onDraftChange: (value: string) => void;
  onSend: () => void;
  onOpenReview: () => void;
}

/**
 * Renders the active conversation window or a selection prompt.
 */
export function ChatThreadPane({
  currentUserId,
  selectedSwap,
  messages,
  mobileShowThread,
  isLoading,
  draft,
  error,
  isSending,
  bottomRef,
  onBack,
  onDraftChange,
  onSend,
  onOpenReview,
}: ChatThreadPaneProps): ReactElement {
  if (!selectedSwap) {
    return (
      <section
        aria-label="Conversation window"
        className={`flex flex-1 flex-col bg-surface ${
          mobileShowThread ? "flex" : "hidden lg:flex"
        }`}
      >
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <MessageCircle className="h-10 w-10 text-muted-foreground/50" />
          <p className="mt-3 text-sm font-extrabold text-ink">
            Select a conversation to start chatting
          </p>
        </div>
      </section>
    );
  }

  const isRequester = selectedSwap.requester_id === currentUserId;

  return (
    <section
      aria-label="Conversation window"
      className={`flex flex-1 flex-col bg-surface ${
        mobileShowThread ? "flex" : "hidden lg:flex"
      }`}
    >
      <ThreadHeader
        swap={selectedSwap}
        onBack={onBack}
        onOpenReview={onOpenReview}
      />

      <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink/10 bg-background px-4 py-2 text-xs font-bold text-ink sm:px-6">
        <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5] text-muted-foreground" />
        <span className="rounded-full border border-ink bg-teal-soft px-2.5 py-0.5">
          {isRequester ? "You teach" : "They teach"}: {selectedSwap.offered_skill}
        </span>
        <span className="rounded-full border border-ink bg-peach px-2.5 py-0.5">
          {isRequester ? "You learn" : "They learn"}:{" "}
          {selectedSwap.requested_skill}
        </span>
      </div>

      <MessageListBody
        swap={selectedSwap}
        currentUserId={currentUserId}
        messages={messages}
        isLoading={isLoading}
        bottomRef={bottomRef}
      />

      {error ? (
        <div
          role="alert"
          className="border-t-2 border-ink bg-coral-soft px-5 py-2.5 text-xs font-bold text-ink"
        >
          {error}
        </div>
      ) : null}

      <ThreadComposer
        peerName={selectedSwap.peer_name}
        isAccepted={selectedSwap.status === "accepted"}
        draft={draft}
        isSending={isSending}
        onDraftChange={onDraftChange}
        onSend={onSend}
      />
    </section>
  );
}
