"use client";

/**
 * Split-pane real-time messaging workspace for accepted and completed skill swaps.
 */

import { MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState, type ReactElement } from "react";

import { ChatThreadPane } from "@/components/messages/chat-thread-pane";
import { ConversationsSidebar } from "@/components/messages/conversations-sidebar";
import { CompleteReviewModal } from "@/components/swaps/complete-review-modal";
import { useSwapChat } from "@/hooks/use-swap-chat";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

interface MessagesWorkspaceProps {
  currentUserId: string;
  initialConversations: SwapRequestWithPeer[];
  initialSelectedSwapId: string | null;
  initialMessages: SwapMessage[];
  initialError?: string | null;
}

function EmptyMessagesState(): ReactElement {
  return (
    <div className="sticker-card flex flex-col items-center justify-center bg-surface px-6 py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-[22px] border-2 border-ink bg-cream text-ink shadow-[3px_3px_0_#141414]">
        <MessageCircle className="h-7 w-7 stroke-[2.2]" />
      </span>
      <h1 className="mt-5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
        No conversations yet
      </h1>
      <p className="mt-2 max-w-md text-sm font-medium text-muted-foreground">
        Messaging unlocks automatically once a skill swap request is accepted.
        Accept an incoming request or propose a swap on your dashboard.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/swaps"
          className="sticker-pill inline-flex h-11 items-center bg-lavender px-5 text-xs font-extrabold text-ink"
        >
          Check swap requests
        </Link>
        <Link
          href="/dashboard"
          className="sticker-pill inline-flex h-11 items-center bg-charcoal px-5 text-xs font-extrabold text-white"
        >
          Explore campus peers
        </Link>
      </div>
    </div>
  );
}

/**
 * Renders the split-pane messaging workspace and completion review modal.
 */
export function MessagesWorkspace({
  currentUserId,
  initialConversations,
  initialSelectedSwapId,
  initialMessages,
  initialError = null,
}: MessagesWorkspaceProps): ReactElement {
  const chat = useSwapChat({
    initialConversations,
    initialSelectedSwapId,
    initialMessages,
    initialError,
  });
  const [reviewSwap, setReviewSwap] = useState<SwapRequestWithPeer | null>(
    null
  );

  if (chat.conversations.length === 0) {
    return <EmptyMessagesState />;
  }

  return (
    <div className="sticker-card flex h-[calc(100vh-118px)] min-h-[540px] w-full overflow-hidden bg-surface">
      <ConversationsSidebar
        totalCount={chat.conversations.length}
        conversations={chat.filteredConversations}
        selectedId={chat.selectedId}
        searchQuery={chat.searchQuery}
        mobileShowThread={chat.mobileShowThread}
        onSearchChange={chat.setSearchQuery}
        onSelectConversation={(swapId) => void chat.selectConversation(swapId)}
      />

      <ChatThreadPane
        currentUserId={currentUserId}
        selectedSwap={chat.selectedSwap}
        messages={chat.activeMessages}
        mobileShowThread={chat.mobileShowThread}
        isLoading={chat.loadingSwapId === chat.selectedSwap?.id}
        draft={chat.draft}
        error={chat.error}
        isSending={chat.isSending}
        bottomRef={chat.bottomRef}
        onBack={chat.closeMobileThread}
        onDraftChange={chat.setDraft}
        onSend={chat.sendMessage}
        onOpenReview={() => {
          if (chat.selectedSwap) {
            setReviewSwap(chat.selectedSwap);
          }
        }}
      />

      <CompleteReviewModal
        key={reviewSwap?.id ?? "closed"}
        swap={reviewSwap}
        onClose={() => setReviewSwap(null)}
        onSuccess={chat.markSwapCompletedAndReviewed}
      />
    </div>
  );
}
