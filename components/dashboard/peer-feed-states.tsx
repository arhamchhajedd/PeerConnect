"use client";

/**
 * Loading skeleton grid, error notice, empty state, and infinite-scroll footer
 * for the peer discovery feed.
 */

import { GraduationCap, Loader2, RefreshCw } from "lucide-react";
import type { ReactElement, RefObject } from "react";

import type { CampusScope, FeedState } from "@/hooks/use-peer-discovery";
import type { DashboardCategoryFilter } from "@/lib/skills/categories";

const SKELETON_COUNT = 6;
const SKELETON_SLOTS = Array.from({ length: SKELETON_COUNT }, (_, i) => i);

/** Renders 6 pulsing peer-card skeletons while the initial feed loads. */
export function PeerFeedSkeletons(): ReactElement {
  return (
    <div
      aria-busy="true"
      aria-label="Loading students"
      className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {SKELETON_SLOTS.map((slot) => (
        <div
          key={slot}
          className="animate-pulse rounded-[26px] border-2 border-ink/20 bg-surface p-5"
        >
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-14 rounded-[18px] bg-ink/10" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded-full bg-ink/10" />
              <div className="h-3 w-44 rounded-full bg-ink/10" />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <div className="h-7 w-24 rounded-full bg-ink/10" />
            <div className="h-7 w-20 rounded-full bg-ink/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Renders an error alert card with a Retry button when the feed request fails. */
export function PeerFeedError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}): ReactElement {
  return (
    <div
      role="alert"
      className="sticker-card-sm flex flex-col items-center justify-center bg-coral-soft/60 px-6 py-12 text-center"
    >
      <p className="text-sm font-extrabold text-ink">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="sticker-pill mt-4 inline-flex h-10 items-center gap-2 bg-surface px-5 text-xs font-extrabold text-ink cursor-pointer"
      >
        <RefreshCw className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Retry</span>
      </button>
    </div>
  );
}

function getEmptyMessage(searchQuery: string, isLearningMode: boolean): string {
  if (searchQuery) {
    return `No students matched "${searchQuery}". Try clearing your search or switching category.`;
  }
  if (isLearningMode) {
    return "No peers are currently listed as teaching in this filter. Try switching to All categories or All campuses.";
  }
  return "No peers are currently looking to learn in this filter. Try switching to All categories or All campuses.";
}

/** Renders the empty-filter state with a Reset filters CTA when filters are active. */
export function PeerFeedEmpty({
  searchQuery,
  isLearningMode,
  selectedCategory,
  selectedScope,
  onResetFilters,
}: {
  searchQuery: string;
  isLearningMode: boolean;
  selectedCategory: DashboardCategoryFilter;
  selectedScope: CampusScope;
  onResetFilters: () => void;
}): ReactElement {
  const hasActiveFilters =
    selectedCategory !== "All" ||
    Boolean(searchQuery) ||
    selectedScope === "campus";

  return (
    <div className="flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-ink/35 bg-surface px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-ink bg-cream text-ink shadow-[2px_2px_0_#141414]">
        <GraduationCap className="h-7 w-7 stroke-[2.2]" />
      </span>
      <h3 className="mt-4 text-base font-extrabold text-ink">
        No students match this filter yet
      </h3>
      <p className="mt-1.5 max-w-md text-xs font-medium leading-relaxed text-muted-foreground">
        {getEmptyMessage(searchQuery, isLearningMode)}
      </p>
      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onResetFilters}
          className="sticker-pill mt-5 inline-flex h-10 items-center bg-cream px-5 text-xs font-extrabold text-ink cursor-pointer"
        >
          Reset filters
        </button>
      ) : null}
    </div>
  );
}

/** Renders the infinite-scroll sentinel and load-more / retry / end-of-feed controls. */
export function PeerFeedFooter({
  sentinelRef,
  feed,
  onLoadMore,
}: {
  sentinelRef: RefObject<HTMLDivElement | null>;
  feed: FeedState;
  onLoadMore: () => void;
}): ReactElement {
  let content: ReactElement;

  if (feed.loadingMore) {
    content = (
      <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-5 py-2 text-xs font-extrabold text-ink">
        <Loader2 className="h-4 w-4 animate-spin stroke-[2.5]" />
        <span>Loading more students...</span>
      </div>
    );
  } else if (feed.error) {
    content = (
      <button
        type="button"
        onClick={onLoadMore}
        className="sticker-pill inline-flex h-10 items-center gap-2 bg-coral-soft px-5 text-xs font-extrabold text-ink cursor-pointer"
      >
        <RefreshCw className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Retry loading more</span>
      </button>
    );
  } else if (feed.hasMore) {
    content = (
      <button
        type="button"
        onClick={onLoadMore}
        className="sticker-pill inline-flex h-10 items-center bg-surface px-6 text-xs font-extrabold text-ink cursor-pointer"
      >
        Load more students
      </button>
    );
  } else {
    content = (
      <p className="py-2 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
        You&apos;ve seen everyone in this view
      </p>
    );
  }

  return (
    <div ref={sentinelRef} className="pt-4 text-center">
      {content}
    </div>
  );
}
