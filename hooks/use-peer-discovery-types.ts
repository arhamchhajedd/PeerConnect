"use client";

/**
 * Type contracts and initial feed factory for `usePeerDiscovery`.
 */

import type { RefObject } from "react";

import type { DashboardCategoryFilter } from "@/lib/skills/categories";
import type { CampusScope } from "@/lib/skills/peer-feed";
import type {
  CampusPeerItem,
  PreferredPeerGender,
  SwapStatus,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

export type { CampusScope };
export type DashboardMode = "learn" | "teach";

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
  selectPreferredGender: (nextPref: PreferredPeerGender, onDone: () => void) => void;
  retryActiveFeed: () => void;
  loadMore: () => void;
  resetFilters: () => void;
  recordSwapSent: (peerUserId: string) => void;
}

/**
 * Builds the initial paginated feed state from SSR data.
 */
export function createInitialFeed(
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
