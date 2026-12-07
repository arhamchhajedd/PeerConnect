"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Loader2,
  Lock,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Star,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";

import { sendSwapMessageAction } from "@/app/swaps/actions";
import { CompleteReviewModal } from "@/components/swaps/complete-review-modal";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

interface MessagesWorkspaceProps {
  currentUserId: string;
  initialConversations: SwapRequestWithPeer[];
  initialSelectedSwapId: string | null;
  initialMessages: SwapMessage[];
  initialError?: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function MessagesWorkspace({
  currentUserId,
  initialConversations,
  initialSelectedSwapId,
  initialMessages,
  initialError = null,
}: MessagesWorkspaceProps) {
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
    initialSelectedSwapId
      ? { [initialSelectedSwapId]: initialMessages }
      : {}
  );
  const [loadingSwapId, setLoadingSwapId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(initialError);
  const [reviewSwap, setReviewSwap] = useState<SwapRequestWithPeer | null>(
    null
  );
  const [isSending, startSendTransition] = useTransition();

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const selectedSwap = useMemo(
    () => conversations.find((c) => c.id === selectedId) ?? null,
    [conversations, selectedId]
  );

  const activeMessages = useMemo(
    () => (selectedId ? messagesBySwap[selectedId] ?? [] : []),
    [messagesBySwap, selectedId]
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter(
      (c) =>
        c.peer_name.toLowerCase().includes(q) ||
        c.offered_skill.toLowerCase().includes(q) ||
        c.requested_skill.toLowerCase().includes(q) ||
        (c.peer_campus ?? "").toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  // Auto-scroll when messages change in active conversation
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeMessages.length, selectedId]);

  // Real-time subscription for active conversation
  useEffect(() => {
    if (!selectedId) return;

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
          if (!incoming?.id) return;
          setMessagesBySwap((prev) => {
            const current = prev[selectedId] ?? [];
            if (current.some((m) => m.id === incoming.id)) return prev;
            return { ...prev, [selectedId]: [...current, incoming] };
          });
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [selectedId]);

  async function handleSelectConversation(swapId: string) {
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

  function handleSend() {
    if (!selectedSwap || selectedSwap.status !== "accepted" || isSending) {
      return;
    }
    const trimmed = draft.trim();
    if (!trimmed) return;

    const targetId = selectedSwap.id;
    setError(null);

    startSendTransition(async () => {
      const result = await sendSwapMessageAction(targetId, trimmed);
      if (result.status === "error") {
        setError(result.message ?? "Could not send message.");
        return;
      }

      setDraft("");
      if (result.data) {
        const sent = result.data;
        setMessagesBySwap((prev) => {
          const current = prev[targetId] ?? [];
          if (current.some((m) => m.id === sent.id)) return prev;
          return { ...prev, [targetId]: [...current, sent] };
        });
      }
    });
  }

  function handleOpenCompleteReview() {
    if (!selectedSwap) return;
    setReviewSwap(selectedSwap);
  }

  if (conversations.length === 0) {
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

  const isRequester = selectedSwap
    ? selectedSwap.requester_id === currentUserId
    : false;
  const isAccepted = selectedSwap?.status === "accepted";

  return (
    <div className="sticker-card flex h-[calc(100vh-118px)] min-h-[540px] w-full overflow-hidden bg-surface">
      {/* Left Pane: Conversations List */}
      <aside
        aria-label="Conversations list"
        className={`flex w-full shrink-0 flex-col border-ink bg-cream/55 lg:w-[340px] lg:border-r-2 xl:w-[370px] ${
          mobileShowThread ? "hidden lg:flex" : "flex"
        }`}
      >
        <div className="space-y-3 border-b-2 border-ink bg-cream px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
              Messages
            </h1>
            <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
              {conversations.length}
            </span>
          </div>

          <div className="relative">
            <label htmlFor="messages-search" className="sr-only">
              Search conversations
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 stroke-[2.5] text-muted-foreground"
            />
            <input
              id="messages-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search peers or skills..."
              className="h-9 w-full rounded-full border-2 border-ink bg-surface pr-3 pl-9 text-xs font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/55"
            />
          </div>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto p-3">
          {filteredConversations.length === 0 ? (
            <li className="px-3 py-8 text-center text-xs font-semibold text-muted-foreground">
              No matching conversations
            </li>
          ) : (
            filteredConversations.map((conv) => {
              const isSelected = conv.id === selectedId;
              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => void handleSelectConversation(conv.id)}
                    className={`flex w-full items-center gap-3 rounded-[20px] border-2 p-3 text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-ink bg-lavender shadow-[3px_3px_0_#141414]"
                        : "border-transparent bg-surface hover:border-ink/40"
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink bg-mustard text-xs font-extrabold text-ink">
                      {conv.peer_avatar_url ? (
                        <Image
                          src={conv.peer_avatar_url}
                          alt={conv.peer_name}
                          width={44}
                          height={44}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(conv.peer_name)
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-extrabold text-ink">
                          {conv.peer_name}
                        </p>
                        <span
                          className={`shrink-0 rounded-full border border-ink px-2 py-0.2 text-[9px] font-extrabold uppercase ${
                            conv.status === "accepted"
                              ? "bg-mint text-ink"
                              : "bg-surface-muted text-muted-foreground"
                          }`}
                        >
                          {conv.status === "accepted" ? "Active" : "Done"}
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-[11px] font-bold text-ink/75">
                        {conv.offered_skill} ⇄ {conv.requested_skill}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </aside>

      {/* Right Pane: Active Conversation Window */}
      <section
        aria-label="Conversation window"
        className={`flex flex-1 flex-col bg-surface ${
          mobileShowThread ? "flex" : "hidden lg:flex"
        }`}
      >
        {!selectedSwap ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <MessageCircle className="h-10 w-10 text-muted-foreground/50" />
            <p className="mt-3 text-sm font-extrabold text-ink">
              Select a conversation to start chatting
            </p>
          </div>
        ) : (
          <>
            {/* Conversation Header */}
            <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink bg-surface px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  aria-label="Back to conversations"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-background text-ink lg:hidden cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
                </button>

                <Link
                  href={`/students/${selectedSwap.peer_id}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink bg-lavender text-xs font-extrabold text-ink transition-transform hover:scale-105"
                >
                  {selectedSwap.peer_avatar_url ? (
                    <Image
                      src={selectedSwap.peer_avatar_url}
                      alt={selectedSwap.peer_name}
                      width={40}
                      height={40}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitials(selectedSwap.peer_name)
                  )}
                </Link>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/students/${selectedSwap.peer_id}`}
                      className="truncate text-base font-extrabold text-ink hover:underline"
                    >
                      {selectedSwap.peer_name}
                    </Link>
                    {selectedSwap.peer_has_id_card ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-mint px-2 py-0.5 text-[10px] font-extrabold text-ink">
                        <ShieldCheck className="h-3 w-3 stroke-[2.5]" />
                        ID
                      </span>
                    ) : null}
                  </div>
                  <p className="truncate text-xs font-semibold text-muted-foreground">
                    {[
                      selectedSwap.peer_campus,
                      selectedSwap.peer_department,
                      selectedSwap.peer_year
                        ? `Year ${selectedSwap.peer_year}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              {isAccepted ? (
                <Button
                  type="button"
                  variant="lavender"
                  size="sm"
                  onClick={handleOpenCompleteReview}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Mark completed</span>
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  {!selectedSwap.has_reviewed ? (
                    <Button
                      type="button"
                      variant="mustard"
                      size="sm"
                      onClick={handleOpenCompleteReview}
                    >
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

            {/* Skill Swap Context Bar */}
            <div className="flex flex-wrap items-center gap-2 border-b-2 border-ink/10 bg-background px-4 py-2 text-xs font-bold text-ink sm:px-6">
              <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5] text-muted-foreground" />
              <span className="rounded-full border border-ink bg-teal-soft px-2.5 py-0.5">
                {isRequester ? "You teach" : "They teach"}:{" "}
                {selectedSwap.offered_skill}
              </span>
              <span className="rounded-full border border-ink bg-peach px-2.5 py-0.5">
                {isRequester ? "You learn" : "They learn"}:{" "}
                {selectedSwap.requested_skill}
              </span>
            </div>

            {/* Messages Thread */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-background/60 p-4 sm:p-6">
              {selectedSwap.cover_letter ? (
                <div className="mx-auto max-w-lg rounded-2xl border-2 border-ink/20 bg-cream/75 px-4 py-3 text-center text-xs">
                  <p className="font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                    Cover letter
                  </p>
                  <p className="mt-1 whitespace-pre-line font-medium text-ink">
                    {selectedSwap.cover_letter}
                  </p>
                </div>
              ) : null}

              {loadingSwapId === selectedSwap.id ? (
                <div className="flex items-center justify-center py-12">
                  <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-4 py-1.5 text-xs font-extrabold text-ink">
                    <Loader2 className="h-3.5 w-3.5 animate-spin stroke-[2.5]" />
                    Loading messages...
                  </span>
                </div>
              ) : activeMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-extrabold text-ink">
                    Start your conversation with {selectedSwap.peer_name}
                  </p>
                  <p className="mt-1 max-w-xs text-xs font-medium text-muted-foreground">
                    Pick a time and study spot on campus to swap skills.
                  </p>
                </div>
              ) : (
                activeMessages.map((msg) => {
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
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {error ? (
              <div
                role="alert"
                className="border-t-2 border-ink bg-coral-soft px-5 py-2.5 text-xs font-bold text-ink"
              >
                {error}
              </div>
            ) : null}

            {/* Message Composer (Accepted swaps only) */}
            {isAccepted ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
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
                    maxLength={1000}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                    disabled={isSending}
                    placeholder={`Message ${selectedSwap.peer_name}... (Enter to send)`}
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
            ) : (
              <div className="flex items-center justify-center gap-2 border-t-2 border-ink bg-cream px-5 py-4 text-xs font-extrabold text-ink">
                <Lock className="h-4 w-4 stroke-[2.5]" />
                <span>
                  This swap is marked completed — chat is now read-only.
                </span>
              </div>
            )}
          </>
        )}
      </section>
      <CompleteReviewModal
        key={reviewSwap?.id ?? "closed"}
        swap={reviewSwap}
        onClose={() => setReviewSwap(null)}
        onSuccess={(swapId) => {
          setConversations((prev) =>
            prev.map((c) =>
              c.id === swapId
                ? { ...c, status: "completed", has_reviewed: true }
                : c
            )
          );
        }}
      />
    </div>
  );
}
