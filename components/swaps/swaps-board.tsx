"use client";

/**
 * Swap requests management board with live quota pills, status tabs, and cards.
 */

import { ArrowLeftRight, Clock, Inbox, Send } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition, type ReactElement } from "react";

import { respondToSwapAction } from "@/app/swaps/actions";
import { CompleteReviewModal } from "@/components/swaps/complete-review-modal";
import {
  SwapRequestCard,
  type SwapLifecycleAction,
} from "@/components/swaps/swap-request-card";
import { computeSwapLimits } from "@/lib/validation/swaps";
import type { SwapRequestWithPeer, SwapUsageLimits } from "@/types/database";

type SwapsTab = "incoming" | "sent" | "active" | "history";

interface SwapsBoardProps {
  currentUserId: string;
  initialSwaps: SwapRequestWithPeer[];
  initialError?: string | null;
}

const PAST_STATUSES = new Set(["completed", "declined", "cancelled"]);

function SwapsQuotaHeader({ limits }: { limits: SwapUsageLimits }): ReactElement {
  return (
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
  );
}

function EmptySwapsTabState({
  activeTab,
  tabLabel,
}: {
  activeTab: SwapsTab;
  tabLabel: string;
}): ReactElement {
  let Icon = Clock;
  if (activeTab === "incoming") {
    Icon = Inbox;
  } else if (activeTab === "sent") {
    Icon = Send;
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-ink/35 bg-surface px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-ink bg-cream text-ink">
        <Icon className="h-6 w-6 stroke-[2.2]" />
      </span>
      <h2 className="mt-4 text-base font-extrabold text-ink">
        Nothing in {tabLabel} yet
      </h2>
      <p className="mt-1 max-w-sm text-xs font-medium text-muted-foreground">
        Explore campus peers on your dashboard and send a swap request with a
        short cover letter to get started.
      </p>
      <Link
        href="/dashboard"
        className="sticker-pill mt-5 inline-flex h-10 items-center bg-lavender px-5 text-xs font-extrabold text-ink"
      >
        Explore campus peers
      </Link>
    </div>
  );
}

/**
 * Renders the tabbed swap requests management workspace.
 */
export function SwapsBoard({
  currentUserId,
  initialSwaps,
  initialError = null,
}: SwapsBoardProps): ReactElement {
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

  const grouped = useMemo(
    () => ({
      incoming: swaps.filter(
        (s) => s.recipient_id === currentUserId && s.status === "pending"
      ),
      sent: swaps.filter(
        (s) => s.requester_id === currentUserId && s.status === "pending"
      ),
      active: swaps.filter((s) => s.status === "accepted"),
      history: swaps.filter((s) => PAST_STATUSES.has(s.status)),
    }),
    [swaps, currentUserId]
  );

  const tabs: { id: SwapsTab; label: string; count: number }[] = [
    { id: "incoming", label: "Incoming", count: grouped.incoming.length },
    { id: "sent", label: "Sent", count: grouped.sent.length },
    { id: "active", label: "Active swaps", count: grouped.active.length },
    { id: "history", label: "History", count: grouped.history.length },
  ];

  const visibleList = grouped[activeTab];
  const activeTabLabel =
    tabs.find((tab) => tab.id === activeTab)?.label ?? "Swaps";

  function handleAction(swapId: string, action: SwapLifecycleAction): void {
    setActionError(null);
    setBusyId(swapId);

    startTransition(async () => {
      const result = await respondToSwapAction(swapId, action);
      setBusyId(null);

      if (result.status === "error") {
        setActionError(result.message ?? "Could not update swap request.");
        return;
      }

      const nextStatus = result.nextStatus;
      if (nextStatus) {
        setSwaps((prev) =>
          prev.map((item) =>
            item.id === swapId ? { ...item, status: nextStatus } : item
          )
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      <SwapsQuotaHeader limits={limits} />

      {actionError ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
        >
          {actionError}
        </div>
      ) : null}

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

      {visibleList.length === 0 ? (
        <EmptySwapsTabState activeTab={activeTab} tabLabel={activeTabLabel} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleList.map((swap) => (
            <SwapRequestCard
              key={swap.id}
              swap={swap}
              currentUserId={currentUserId}
              isBusy={busyId === swap.id}
              onAction={handleAction}
              onOpenReview={setReviewSwap}
            />
          ))}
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
