"use client";

/**
 * Dual-mode peer discovery board coordinating hero mode switching, filters,
 * paginated peer cards, and the swap-request modal.
 */

import { Users } from "lucide-react";
import type { ReactElement } from "react";

import { DashboardHeroBanner } from "@/components/dashboard/dashboard-hero-banner";
import { DiscoveryControls } from "@/components/dashboard/discovery-controls";
import { PeerCard } from "@/components/dashboard/peer-card";
import {
  PeerFeedEmpty,
  PeerFeedError,
  PeerFeedFooter,
  PeerFeedSkeletons,
} from "@/components/dashboard/peer-feed-states";
import { RequestSwapModal } from "@/components/swaps/request-swap-modal";
import {
  usePeerDiscovery,
  type PeerDiscoveryController,
} from "@/hooks/use-peer-discovery";
import type {
  CampusPeerItem,
  PreferredPeerGender,
  SwapStatus,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

interface PeerDiscoveryBoardProps {
  displayName: string;
  campusName: string;
  hasIdCard: boolean;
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

function PeerFeedPanelBody({
  controller,
}: {
  controller: PeerDiscoveryController;
}): ReactElement {
  const { activeFeed, visiblePeers } = controller;

  if (activeFeed.loadingInitial) {
    return <PeerFeedSkeletons />;
  }

  if (activeFeed.error && activeFeed.items.length === 0) {
    return (
      <PeerFeedError
        message={activeFeed.error}
        onRetry={controller.retryActiveFeed}
      />
    );
  }

  if (visiblePeers.length === 0) {
    return (
      <PeerFeedEmpty
        searchQuery={controller.searchQuery}
        isLearningMode={controller.isLearningMode}
        selectedCategory={controller.selectedCategory}
        selectedScope={controller.selectedScope}
        onResetFilters={controller.resetFilters}
      />
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visiblePeers.map((peer) => (
          <PeerCard
            key={peer.user_id}
            peer={peer}
            isLearningMode={controller.isLearningMode}
            matchSet={controller.activeMatchSet}
            swapStatus={controller.peerSwapStatuses[peer.user_id]}
            onRequestSwap={controller.setActiveSwapPeer}
          />
        ))}
      </div>
      <PeerFeedFooter
        sentinelRef={controller.sentinelRef}
        feed={activeFeed}
        onLoadMore={controller.loadMore}
      />
    </>
  );
}

/**
 * Renders the main PeerConnect discovery dashboard workspace.
 */
export function PeerDiscoveryBoard(
  props: PeerDiscoveryBoardProps
): ReactElement {
  const controller = usePeerDiscovery(props);
  const { isLearningMode, activeFeed, visiblePeers } = controller;
  const userActiveSkills = isLearningMode
    ? props.myLearnSkills
    : props.myTeachSkills;

  return (
    <div className="space-y-7">
      <DashboardHeroBanner
        displayName={props.displayName}
        campusName={props.campusName}
        hasIdCard={props.hasIdCard}
        preferredGender={controller.preferredGender}
        isLearningMode={isLearningMode}
        userActiveSkills={userActiveSkills}
        onChangeMode={controller.setMode}
        onSelectCategory={controller.selectCategory}
      />

      <DiscoveryControls
        isLearningMode={isLearningMode}
        searchQuery={controller.searchQuery}
        selectedScope={controller.selectedScope}
        selectedCategory={controller.selectedCategory}
        preferredGender={controller.preferredGender}
        prefError={controller.prefError}
        isUpdatingPref={controller.isUpdatingPref}
        onSearchChange={controller.setSearchQuery}
        onSelectScope={controller.selectScope}
        onSelectCategory={controller.selectCategory}
        onClearPrefError={controller.clearPrefError}
        onSelectPreferredGender={controller.selectPreferredGender}
      />

      <section
        id="peer-feed-panel"
        role="tabpanel"
        aria-labelledby={
          isLearningMode ? "tab-learning-mode" : "tab-teaching-mode"
        }
        aria-live="polite"
        className="space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-ink shadow-[2px_2px_0_#141414] ${
                isLearningMode ? "bg-teal text-white" : "bg-coral text-ink"
              }`}
            >
              <Users className="h-4 w-4 stroke-[2.5]" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
                {isLearningMode
                  ? "Students who can teach you"
                  : "Students looking to learn"}
              </h2>
              <p className="text-xs font-semibold text-muted-foreground">
                {controller.selectedCategory === "All"
                  ? "Showing all categories"
                  : `Filtered by ${controller.selectedCategory}`}{" "}
                ·{" "}
                {controller.selectedScope === "campus"
                  ? props.campusName
                  : "All campuses"}
              </p>
            </div>
          </div>

          <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1 font-mono text-xs font-extrabold text-ink">
            {visiblePeers.length}
            {activeFeed.hasMore ? "+" : ""} students
          </span>
        </div>

        <PeerFeedPanelBody controller={controller} />
      </section>

      <RequestSwapModal
        key={controller.activeSwapPeer?.user_id ?? "closed"}
        peer={controller.activeSwapPeer}
        mode={controller.mode}
        myTeachSkills={props.myTeachSkills}
        myLearnSkills={props.myLearnSkills}
        limits={controller.swapLimits}
        onClose={() => controller.setActiveSwapPeer(null)}
        onSent={controller.recordSwapSent}
      />
    </div>
  );
}
