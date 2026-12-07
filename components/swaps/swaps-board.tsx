"use client";

import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Inbox,
  MessageCircle,
  Send,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

import { respondToSwapAction } from "@/app/swaps/actions";
import { CompleteReviewModal } from "@/components/swaps/complete-review-modal";
import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/format/date";
import { computeSwapLimits } from "@/lib/validation/swaps";
import type { SwapRequestWithPeer } from "@/types/database";

type SwapsTab = "incoming" | "sent" | "active" | "history";

interface SwapsBoardProps {
  currentUserId: string;
  initialSwaps: SwapRequestWithPeer[];
  initialError?: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function SwapsBoard({
  currentUserId,
  initialSwaps,
  initialError = null,
}: SwapsBoardProps) {
  const [swaps, setSwaps] = useState<SwapRequestWithPeer[]>(initialSwaps);
  const [activeTab, setActiveTab] = useState<SwapsTab>("incoming");
  const [actionError, setActionError] = useState<string | null>(initialError);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reviewSwap, setReviewSwap] = useState<SwapRequestWithPeer | null>(
    null
  );
  const [, startTransition] = useTransition();

  const limits = useMemo(
    () => computeSwapLimits(swaps, currentUserId),
    [swaps, currentUserId]
  );

  const incoming = useMemo(
    () =>
      swaps.filter(
        (s) => s.recipient_id === currentUserId && s.status === "pending"
      ),
    [swaps, currentUserId]
  );
  const sent = useMemo(
    () =>
      swaps.filter(
        (s) => s.requester_id === currentUserId && s.status === "pending"
      ),
    [swaps, currentUserId]
  );
  const active = useMemo(
    () => swaps.filter((s) => s.status === "accepted"),
    [swaps]
  );
  const history = useMemo(
    () =>
      swaps.filter(
        (s) =>
          s.status === "completed" ||
          s.status === "declined" ||
          s.status === "cancelled"
      ),
    [swaps]
  );

  const visibleList =
    activeTab === "incoming"
      ? incoming
      : activeTab === "sent"
        ? sent
        : activeTab === "active"
          ? active
          : history;

  function handleAction(
    swapId: string,
    action: "accept" | "decline" | "cancel" | "complete"
  ) {
    setActionError(null);
    setBusyId(swapId);

    startTransition(async () => {
      const result = await respondToSwapAction(swapId, action);
      setBusyId(null);

      if (result.status === "error") {
        setActionError(result.message ?? "Could not update swap request.");
        return;
      }

      if (result.nextStatus) {
        setSwaps((prev) =>
          prev.map((item) =>
            item.id === swapId
              ? { ...item, status: result.nextStatus! }
              : item
          )
        );
      }
    });
  }

  const tabs: { id: SwapsTab; label: string; count: number }[] = [
    { id: "incoming", label: "Incoming", count: incoming.length },
    { id: "sent", label: "Sent", count: sent.length },
    { id: "active", label: "Active swaps", count: active.length },
    { id: "history", label: "History", count: history.length },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Live Limits Bar */}
      <section className="sticker-card bg-cream p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lavender px-3 py-0.5 text-[11px] font-extrabold text-ink">
              <ArrowLeftRight className="h-3.5 w-3.5 stroke-[2.5]" />
              Skill swaps
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
              Manage your swap requests
            </h1>
            <p className="mt-1 text-sm font-medium text-muted-foreground">
              Review incoming requests, cover letters, and active campus swaps.
            </p>
          </div>

          {/* Live Quota Pills */}
          <div className="flex flex-wrap gap-2 text-xs font-extrabold">
            <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1.5 text-ink">
              Daily sent: {limits.dailyUsed}/{limits.dailyLimit}
            </span>
            <span className="rounded-full border-2 border-ink bg-peach px-3.5 py-1.5 text-ink">
              Pending: {limits.pendingUsed}/{limits.pendingLimit}
            </span>
            <span className="rounded-full border-2 border-ink bg-mint px-3.5 py-1.5 text-ink">
              Active: {limits.activeUsed}/{limits.activeLimit}
            </span>
          </div>
        </div>
      </section>

      {actionError ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
        >
          {actionError}
        </div>
      ) : null}

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Swap request categories"
        className="flex flex-wrap gap-2.5"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
                isActive
                  ? "bg-charcoal text-white"
                  : "bg-surface text-ink hover:bg-cream"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                  isActive
                    ? "bg-lavender text-ink"
                    : "border border-ink/20 bg-background text-ink"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Swaps List */}
      {visibleList.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-ink/35 bg-surface px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-ink bg-cream text-ink">
            {activeTab === "incoming" ? (
              <Inbox className="h-6 w-6 stroke-[2.2]" />
            ) : activeTab === "sent" ? (
              <Send className="h-6 w-6 stroke-[2.2]" />
            ) : (
              <Clock className="h-6 w-6 stroke-[2.2]" />
            )}
          </span>
          <h2 className="mt-4 text-base font-extrabold text-ink">
            Nothing in {tabs.find((t) => t.id === activeTab)?.label} yet
          </h2>
          <p className="mt-1 max-w-sm text-xs font-medium text-muted-foreground">
            Explore campus peers on your dashboard and send a swap request with
            a short cover letter to get started.
          </p>
          <Link
            href="/dashboard"
            className="sticker-pill mt-5 inline-flex h-10 items-center bg-lavender px-5 text-xs font-extrabold text-ink"
          >
            Explore campus peers
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleList.map((swap) => {
            const isRequester = swap.requester_id === currentUserId;
            const isBusy = busyId === swap.id;

            return (
              <article
                key={swap.id}
                className="sticker-card flex flex-col justify-between overflow-hidden bg-surface"
              >
                <div className="space-y-4 p-5">
                  {/* Peer Header */}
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
                            width={48}
                            height={48}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          getInitials(swap.peer_name)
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
                          {[
                            swap.peer_campus,
                            swap.peer_department,
                            swap.peer_year ? `Year ${swap.peer_year}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border-2 border-ink px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.06em] ${
                        swap.status === "accepted"
                          ? "bg-mint text-ink"
                          : swap.status === "completed"
                            ? "bg-lavender text-ink"
                            : swap.status === "pending"
                              ? "bg-cream text-ink"
                              : "bg-surface-muted text-muted-foreground"
                      }`}
                    >
                      {swap.status}
                    </span>
                  </div>

                  {/* Skill Exchange Breakdown */}
                  <div className="grid grid-cols-2 gap-2.5 rounded-2xl border-2 border-ink bg-background p-3 text-xs">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                        {isRequester ? "You teach" : "They teach"}
                      </p>
                      <p className="mt-1 font-extrabold text-ink">
                        {swap.offered_skill}
                      </p>
                    </div>
                    <div className="border-l-2 border-ink/10 pl-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                        {isRequester ? "You learn" : "They want to learn"}
                      </p>
                      <p className="mt-1 font-extrabold text-ink">
                        {swap.requested_skill}
                      </p>
                    </div>
                  </div>

                  {/* Cover Letter */}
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

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-ink bg-background px-5 py-3">
                  <span className="text-[11px] font-bold text-muted-foreground">
                    {formatShortDate(swap.created_at)}
                  </span>

                  <div className="flex items-center gap-2">
                    {swap.status === "pending" && !isRequester ? (
                      <>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleAction(swap.id, "decline")}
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
                          onClick={() => handleAction(swap.id, "accept")}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>Accept swap</span>
                        </Button>
                      </>
                    ) : null}

                    {swap.status === "pending" && isRequester ? (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        isLoading={isBusy}
                        loadingText="Cancelling..."
                        onClick={() => handleAction(swap.id, "cancel")}
                      >
                        Cancel request
                      </Button>
                    ) : null}

                    {swap.status === "accepted" ? (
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
                          onClick={() => setReviewSwap(swap)}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>Mark completed</span>
                        </Button>
                      </>
                    ) : null}

                    {swap.status === "completed" ? (
                      <>
                        {!swap.has_reviewed ? (
                          <Button
                            type="button"
                            variant="mustard"
                            size="sm"
                            onClick={() => setReviewSwap(swap)}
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
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <CompleteReviewModal
        key={reviewSwap?.id ?? "closed"}
        swap={reviewSwap}
        onClose={() => setReviewSwap(null)}
        onSuccess={(swapId) => {
          setSwaps((prev) =>
            prev.map((item) =>
              item.id === swapId
                ? { ...item, status: "completed", has_reviewed: true }
                : item
            )
          );
        }}
      />
    </div>
  );
}
