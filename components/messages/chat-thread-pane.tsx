"use client";

/**
 * Right-hand active chat thread pane coordinating header, skill context bar,
 * message list, and accepted-only composer.
 */

import { ArrowLeftRight, Lock, MessageCircle, Send } from "lucide-react";
import type { ReactElement, RefObject } from "react";

import {
  MessageListBody,
  ThreadHeader,
} from "@/components/messages/thread-parts";
import { Button } from "@/components/ui/button";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

const MAX_MESSAGE_LENGTH = 1000;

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
  const paneClass = `flex flex-1 flex-col bg-surface ${
    mobileShowThread ? "flex" : "hidden lg:flex"
  }`;

  if (!selectedSwap) {
    return (
      <section aria-label="Conversation window" className={paneClass}>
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
    <section aria-label="Conversation window" className={paneClass}>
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
