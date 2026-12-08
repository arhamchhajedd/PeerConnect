"use client";

/**
 * Client hook managing accepted-only swap chat state, Supabase Realtime
 * message subscriptions, lazy thread loading, and message sending.
 */

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type RefObject,
} from "react";

import { sendSwapMessageAction } from "@/app/swaps/actions";
import { createClient } from "@/lib/supabase/client";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

export interface UseSwapChatOptions {
  initialConversations: SwapRequestWithPeer[];
  initialSelectedSwapId: string | null;
  initialMessages: SwapMessage[];
  initialError?: string | null;
}

export interface SwapChatController {
  conversations: SwapRequestWithPeer[];
  filteredConversations: SwapRequestWithPeer[];
  selectedId: string | null;
  selectedSwap: SwapRequestWithPeer | null;
  activeMessages: SwapMessage[];
  mobileShowThread: boolean;
  searchQuery: string;
  loadingSwapId: string | null;
  draft: string;
  error: string | null;
  isSending: boolean;
  bottomRef: RefObject<HTMLDivElement | null>;
  setSearchQuery: (query: string) => void;
  setDraft: (draft: string) => void;
  closeMobileThread: () => void;
  selectConversation: (swapId: string) => Promise<void>;
  sendMessage: () => void;
  markSwapCompletedAndReviewed: (swapId: string) => void;
}

function appendMessageIfUnique(
  prev: Record<string, SwapMessage[]>,
  swapId: string,
  incoming: SwapMessage
): Record<string, SwapMessage[]> {
  const current = prev[swapId] ?? [];
  if (current.some((msg) => msg.id === incoming.id)) {
    return prev;
  }
  return { ...prev, [swapId]: [...current, incoming] };
}

function useSwapRealtimeSubscription(
  selectedId: string | null,
  onIncomingMessage: (swapId: string, message: SwapMessage) => void
): void {
  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const supabase = createClient();
    const channel = supabase
      .channel(`messages-pane-${selectedId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "swap_messages",
          filter: `swap_id=eq.${selectedId}`,
        },
        (payload) => {
          const incoming = payload.new as SwapMessage;
          if (incoming?.id) {
            onIncomingMessage(selectedId, incoming);
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [selectedId, onIncomingMessage]);
}

/**
 * Manages conversation selection, Realtime updates, and sending messages.
 */
export function useSwapChat({
  initialConversations,
  initialSelectedSwapId,
  initialMessages,
  initialError = null,
}: UseSwapChatOptions): SwapChatController {
  const [conversations, setConversations] =
    useState<SwapRequestWithPeer[]>(initialConversations);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedSwapId
  );
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(
    Boolean(initialSelectedSwapId)
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [messagesBySwap, setMessagesBySwap] = useState<
    Record<string, SwapMessage[]>
  >(() =>
    initialSelectedSwapId ? { [initialSelectedSwapId]: initialMessages } : {}
  );
  const [loadingSwapId, setLoadingSwapId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [isSending, startSendTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedSwap = useMemo(
    () => conversations.find((conv) => conv.id === selectedId) ?? null,
    [conversations, selectedId]
  );

  const activeMessages = useMemo(
    () => (selectedId ? (messagesBySwap[selectedId] ?? []) : []),
    [messagesBySwap, selectedId]
  );

  const filteredConversations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return conversations;
    }
    return conversations.filter(
      (conv) =>
        conv.peer_name.toLowerCase().includes(query) ||
        conv.offered_skill.toLowerCase().includes(query) ||
        conv.requested_skill.toLowerCase().includes(query) ||
        (conv.peer_campus ?? "").toLowerCase().includes(query)
    );
  }, [conversations, searchQuery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, selectedId]);

  const handleRealtimeInsert = useMemo(
    () => (swapId: string, incoming: SwapMessage) => {
      setMessagesBySwap((prev) => appendMessageIfUnique(prev, swapId, incoming));
    },
    []
  );

  useSwapRealtimeSubscription(selectedId, handleRealtimeInsert);

  async function selectConversation(swapId: string): Promise<void> {
    setSelectedId(swapId);
    setMobileShowThread(true);
    setError(null);
    setDraft("");

    if (messagesBySwap[swapId]) {
      return;
    }

    setLoadingSwapId(swapId);
    try {
      const res = await fetch(`/api/swaps/${swapId}/messages`, {
        method: "GET",
      });
      if (!res.ok) {
        const payload = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(payload?.error ?? "Could not load conversation.");
      }
      const data = (await res.json()) as { messages: SwapMessage[] };
      setMessagesBySwap((prev) => ({
        ...prev,
        [swapId]: data.messages ?? [],
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load conversation."
      );
    } finally {
      setLoadingSwapId((prev) => (prev === swapId ? null : prev));
    }
  }

  function sendMessage(): void {
    if (!selectedSwap || selectedSwap.status !== "accepted" || isSending) {
      return;
    }
    const trimmed = draft.trim();
    if (!trimmed) {
      return;
    }

    const targetId = selectedSwap.id;
    setError(null);

    startSendTransition(async () => {
      const result = await sendSwapMessageAction(targetId, trimmed);
      if (result.status === "error") {
        setError(result.message ?? "Could not send message.");
        return;
      }

      setDraft("");
      const sent = result.data;
      if (sent) {
        setMessagesBySwap((prev) =>
          appendMessageIfUnique(prev, targetId, sent)
        );
      }
    });
  }

  function markSwapCompletedAndReviewed(swapId: string): void {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === swapId
          ? { ...conv, status: "completed", has_reviewed: true }
          : conv
      )
    );
  }

  return {
    conversations,
    filteredConversations,
    selectedId,
    selectedSwap,
    activeMessages,
    mobileShowThread,
    searchQuery,
    loadingSwapId,
    draft,
    error,
    isSending,
    bottomRef,
    setSearchQuery,
    setDraft,
    closeMobileThread: () => setMobileShowThread(false),
    selectConversation,
    sendMessage,
    markSwapCompletedAndReviewed,
  };
}
