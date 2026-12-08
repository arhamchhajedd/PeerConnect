"use client";

/**
 * Client state and data-fetching hook powering the dual-mode peer discovery dashboard.
 */

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type RefObject,
} from "react";

import { updatePeerPreferenceAction } from "@/app/dashboard/actions";
import type { DashboardCategoryFilter } from "@/lib/skills/categories";
import {
  fetchPeersApi,
  filterAndRankPeers,
  mergeUniquePeers,
  type CampusScope,
} from "@/lib/skills/peer-feed";
import type {
  CampusPeerItem,
  PreferredPeerGender,
  SkillType,
  SwapStatus,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

export type { CampusScope };
export type DashboardMode = "learn" | "teach";

const INTERSECTION_THRESHOLD = 0.1;

export interface FeedState {
  items: CampusPeerItem[];
  hasMore: boolean;
  nextOffset: number;
  loadingInitial: boolean;
  loadingMore: boolean;
  error: string | null;
}

export interface UsePeerDiscoveryOptions {
  myTeachSkills: UserSkill[];
  myLearnSkills: UserSkill[];
  initialPreferredGender: PreferredPeerGender;
  initialSwapLimits: SwapUsageLimits;
  initialPeerSwapStatuses: Record<string, SwapStatus>;
  initialLearnItems: CampusPeerItem[];
  initialLearnHasMore: boolean;
  initialTeachItems: CampusPeerItem[];
  initialTeachHasMore: boolean;
  initialError?: string | null;
}

export interface PeerDiscoveryController {
  mode: DashboardMode;
  isLearningMode: boolean;
  selectedCategory: DashboardCategoryFilter;
  selectedScope: CampusScope;
  searchQuery: string;
  preferredGender: PreferredPeerGender;
  prefError: string | null;
  isUpdatingPref: boolean;
  activeFeed: FeedState;
  visiblePeers: CampusPeerItem[];
  activeMatchSet: ReadonlySet<string>;
  activeSwapPeer: CampusPeerItem | null;
  swapLimits: SwapUsageLimits;
  peerSwapStatuses: Record<string, SwapStatus>;
  sentinelRef: RefObject<HTMLDivElement | null>;
  setMode: (mode: DashboardMode) => void;
  setSearchQuery: (query: string) => void;
  setActiveSwapPeer: (peer: CampusPeerItem | null) => void;
  clearPrefError: () => void;
  selectCategory: (category: DashboardCategoryFilter) => void;
  selectScope: (scope: CampusScope) => void;
  selectPreferredGender: (
    nextPref: PreferredPeerGender,
    onDone: () => void
  ) => void;
  retryActiveFeed: () => void;
  loadMore: () => void;
  resetFilters: () => void;
  recordSwapSent: (peerUserId: string) => void;
}

function createInitialFeed(
  items: CampusPeerItem[],
  hasMore: boolean,
  error: string | null
): FeedState {
  return {
    items,
    hasMore,
    nextOffset: items.length,
    loadingInitial: false,
    loadingMore: false,
    error,
  };
}

function useInfiniteScrollTrigger(
  sentinelRef: RefObject<HTMLDivElement | null>,
  feed: FeedState,
  onLoadMore: () => void
): void {
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const isBlocked =
      !sentinel ||
      !feed.hasMore ||
      feed.loadingInitial ||
      feed.loadingMore ||
      Boolean(feed.error);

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
    feed.hasMore,
    feed.loadingInitial,
    feed.loadingMore,
    feed.error,
    onLoadMore,
  ]);
}

function useDualPeerFeeds(options: UsePeerDiscoveryOptions) {
  const [teachFeed, setTeachFeed] = useState<FeedState>(() =>
    createInitialFeed(
      options.initialTeachItems,
      options.initialTeachHasMore,
      options.initialError ?? null
    )
  );
  const [learnFeed, setLearnFeed] = useState<FeedState>(() =>
    createInitialFeed(
      options.initialLearnItems,
      options.initialLearnHasMore,
      options.initialError ?? null
    )
  );
  const abortRef = useRef<AbortController | null>(null);

  const fetchFeed = useCallback(
    async (args: {
      type: SkillType;
      category: DashboardCategoryFilter;
      scope: CampusScope;
      offset: number;
      append: boolean;
      signal?: AbortSignal;
    }) => {
      const setState = args.type === "teach" ? setTeachFeed : setLearnFeed;
      setState((prev) => ({
        ...prev,
        loadingInitial: !args.append,
        loadingMore: args.append,
        error: null,
      }));

      try {
        const data = await fetchPeersApi(args);
        setState((prev) => ({
          items: args.append ? mergeUniquePeers(prev.items, data.items) : data.items,
          hasMore: data.hasMore,
          nextOffset: data.nextOffset,
          loadingInitial: false,
          loadingMore: false,
          error: null,
        }));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        const message =
          error instanceof Error ? error.message : "Unable to load students.";
        setState((prev) => ({
          ...prev,
          loadingInitial: false,
          loadingMore: false,
          error: message,
        }));
      }
    },
    []
  );

  const refreshBothFeeds = useCallback(
    (category: DashboardCategoryFilter, scope: CampusScope) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      void Promise.all([
        fetchFeed({ type: "teach", category, scope, offset: 0, append: false, signal: controller.signal }),
        fetchFeed({ type: "learn", category, scope, offset: 0, append: false, signal: controller.signal }),
      ]);
    },
    [fetchFeed]
  );

  return { teachFeed, learnFeed, fetchFeed, refreshBothFeeds };
}

/**
 * Manages dual-mode peer feeds, filters, infinite scroll, safety preferences, and swap modal state.
 */
export function usePeerDiscovery(
  options: UsePeerDiscoveryOptions
): PeerDiscoveryController {
  const [mode, setMode] = useState<DashboardMode>("learn");
  const [selectedCategory, setSelectedCategory] = useState<DashboardCategoryFilter>("All");
  const [selectedScope, setSelectedScope] = useState<CampusScope>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [preferredGender, setPreferredGender] = useState<PreferredPeerGender>(options.initialPreferredGender);
  const [prefError, setPrefError] = useState<string | null>(null);
  const [isUpdatingPref, startPrefTransition] = useTransition();
  const [activeSwapPeer, setActiveSwapPeer] = useState<CampusPeerItem | null>(null);
  const [swapLimits, setSwapLimits] = useState<SwapUsageLimits>(options.initialSwapLimits);
  const [peerSwapStatuses, setPeerSwapStatuses] = useState<Record<string, SwapStatus>>(options.initialPeerSwapStatuses);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const { teachFeed, learnFeed, fetchFeed, refreshBothFeeds } = useDualPeerFeeds(options);
  const isLearningMode = mode === "learn";
  const activeFeedType: SkillType = isLearningMode ? "teach" : "learn";
  const activeFeed = isLearningMode ? teachFeed : learnFeed;

  const activeMatchSet = useMemo(() => {
    const source = isLearningMode ? options.myLearnSkills : options.myTeachSkills;
    return new Set(source.map((skill) => skill.skill_name.trim().toLowerCase()));
  }, [isLearningMode, options.myLearnSkills, options.myTeachSkills]);

  const loadMore = useCallback(() => {
    if (activeFeed.loadingMore || !activeFeed.hasMore) {
      return;
    }
    void fetchFeed({
      type: activeFeedType,
      category: selectedCategory,
      scope: selectedScope,
      offset: activeFeed.nextOffset,
      append: true,
    });
  }, [fetchFeed, activeFeedType, selectedCategory, selectedScope, activeFeed.loadingMore, activeFeed.hasMore, activeFeed.nextOffset]);

  useInfiniteScrollTrigger(sentinelRef, activeFeed, loadMore);

  const visiblePeers = useMemo(
    () => filterAndRankPeers(activeFeed.items, searchQuery, activeMatchSet),
    [activeFeed.items, searchQuery, activeMatchSet]
  );

  function selectPreferredGender(nextPref: PreferredPeerGender, onDone: () => void): void {
    if (nextPref === preferredGender) {
      onDone();
      return;
    }
    setPrefError(null);
    startPrefTransition(async () => {
      const result = await updatePeerPreferenceAction(nextPref);
      if (result.status === "error") {
        setPrefError(result.message ?? "Could not save safety preference.");
        return;
      }
      setPreferredGender(nextPref);
      onDone();
      refreshBothFeeds(selectedCategory, selectedScope);
    });
  }

  return {
    mode, isLearningMode, selectedCategory, selectedScope, searchQuery,
    preferredGender, prefError, isUpdatingPref, activeFeed, visiblePeers,
    activeMatchSet, activeSwapPeer, swapLimits, peerSwapStatuses, sentinelRef,
    setMode, setSearchQuery, setActiveSwapPeer,
    clearPrefError: () => setPrefError(null),
    selectCategory: (category) => {
      if (category !== selectedCategory) {
        setSelectedCategory(category);
        refreshBothFeeds(category, selectedScope);
      }
    },
    selectScope: (scope) => {
      if (scope !== selectedScope) {
        setSelectedScope(scope);
        refreshBothFeeds(selectedCategory, scope);
      }
    },
    selectPreferredGender,
    retryActiveFeed: () =>
      void fetchFeed({ type: activeFeedType, category: selectedCategory, scope: selectedScope, offset: 0, append: false }),
    loadMore,
    resetFilters: () => {
      setSearchQuery("");
      setSelectedCategory("All");
      setSelectedScope("all");
      refreshBothFeeds("All", "all");
    },
    recordSwapSent: (peerUserId) => {
      setPeerSwapStatuses((prev) => ({ ...prev, [peerUserId]: "pending" }));
      setSwapLimits((prev) => ({
        ...prev,
        dailyUsed: prev.dailyUsed + 1,
        pendingUsed: prev.pendingUsed + 1,
      }));
    },
  };
}
