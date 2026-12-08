"use client";

/**
 * Reusable IntersectionObserver infinite-scroll trigger hook.
 */

import { useEffect, type RefObject } from "react";

const INTERSECTION_THRESHOLD = 0.1;

/**
 * Invokes `onLoadMore` when `sentinelRef` approaches the viewport and loading is idle.
 */
export function useInfiniteScrollTrigger(
  sentinelRef: RefObject<HTMLDivElement | null>,
  options: {
    hasMore: boolean;
    loadingInitial: boolean;
    loadingMore: boolean;
    hasError: boolean;
  },
  onLoadMore: () => void
): void {
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const isBlocked =
      !sentinel ||
      !options.hasMore ||
      options.loadingInitial ||
      options.loadingMore ||
      options.hasError;

    if (isBlocked) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "200px", threshold: INTERSECTION_THRESHOLD }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    sentinelRef,
    options.hasMore,
    options.loadingInitial,
    options.loadingMore,
    options.hasError,
    onLoadMore,
  ]);
}
