/**
 * Authenticated dual-mode peer discovery dashboard page (`/dashboard`).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { PeerDiscoveryBoard } from "@/components/dashboard/peer-discovery-board";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { computeSwapLimits } from "@/lib/validation/swaps";
import {
  countIncomingPendingSwaps,
  loadDashboardProfile,
  loadUserSkills,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import { fetchCampusPeersPage, PEER_PAGE_DEFAULTS } from "@/services/peers";
import { buildPeerSwapStatusMap } from "@/services/swaps";
import type { SwapRequestWithPeer } from "@/types/database";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Switch between Learning Mode and Teaching Mode to discover campus peers on PeerConnect.",
  robots: { index: false, follow: false },
};

const INITIAL_PEER_BASE_QUERY = {
  category: "All" as const,
  scope: "all" as const,
  offset: 0,
  limit: PEER_PAGE_DEFAULTS.dashboardInitialLimit,
};

function loadInitialDashboardData(
  supabase: Awaited<ReturnType<typeof requireAuthenticatedContext>>["supabase"],
  userId: string
) {
  return Promise.all([
    loadDashboardProfile(supabase, userId),
    loadUserSkills(supabase, userId),
    fetchCampusPeersPage(supabase, userId, {
      ...INITIAL_PEER_BASE_QUERY,
      skillType: "learn",
    }),
    fetchCampusPeersPage(supabase, userId, {
      ...INITIAL_PEER_BASE_QUERY,
      skillType: "teach",
    }),
    supabase.rpc("list_my_swaps"),
  ]);
}

/**
 * Loads initial dual-mode peer feeds, user skills, and swap quota state on the server.
 */
export default async function DashboardPage(): Promise<ReactElement> {
  const { supabase, user } = await requireAuthenticatedContext("/dashboard");
  const [profile, mySkills, learnPage, teachPage, swapsResult] =
    await loadInitialDashboardData(supabase, user.id);

  if (!profile || (!profile.hasProfileError && !profile.onboardingCompleted)) {
    redirect("/onboarding");
  }

  const rpcError =
    learnPage.errorMessage || teachPage.errorMessage
      ? "Run migrations 0004–0009 in Supabase SQL Editor to enable the peer feed."
      : null;
  const mySwaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={profile.displayName}
        campusName={profile.campusName}
        initials={profile.initials}
        avatarUrl={profile.avatarUrl}
        activeTab="dashboard"
        incomingSwapsCount={countIncomingPendingSwaps(mySwaps, user.id)}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-7 sm:px-6 lg:px-8"
      >
        <PeerDiscoveryBoard
          displayName={profile.displayName}
          campusName={profile.campusName}
          hasIdCard={profile.hasIdCard}
          myTeachSkills={mySkills.filter((skill) => skill.skill_type === "teach")}
          myLearnSkills={mySkills.filter((skill) => skill.skill_type === "learn")}
          initialPreferredGender={profile.preferredPeerGender}
          initialSwapLimits={computeSwapLimits(mySwaps, user.id)}
          initialPeerSwapStatuses={buildPeerSwapStatusMap(mySwaps)}
          initialLearnItems={learnPage.items}
          initialLearnHasMore={learnPage.hasMore}
          initialTeachItems={teachPage.items}
          initialTeachHasMore={teachPage.hasMore}
          initialError={rpcError}
        />
      </main>
    </div>
  );
}
