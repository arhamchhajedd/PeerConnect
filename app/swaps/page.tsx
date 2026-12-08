/**
 * Authenticated skill swaps management page (`/swaps`).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { SwapsBoard } from "@/components/swaps/swaps-board";
import {
  countIncomingPendingSwaps,
  loadHeaderProfile,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import type { SwapRequestWithPeer } from "@/types/database";

export const metadata: Metadata = {
  title: "Skill Swaps",
  description: "Manage your incoming, sent, and active skill swap requests.",
  robots: { index: false, follow: false },
};

/**
 * Loads incoming, outgoing, active, and past swap requests for the authenticated student.
 */
export default async function SwapsPage(): Promise<ReactElement> {
  const { supabase, user } = await requireAuthenticatedContext("/swaps");
  const [profile, swapsResult] = await Promise.all([
    loadHeaderProfile(supabase, user.id),
    supabase.rpc("list_my_swaps"),
  ]);

  if (!profile || !profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const swaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];
  const swapsError = swapsResult.error
    ? "Run migration 0010_swap_requests_and_limits.sql in Supabase SQL Editor to enable swap requests."
    : null;

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={profile.displayName}
        campusName={profile.campusName}
        initials={profile.initials}
        avatarUrl={profile.avatarUrl}
        activeTab="swaps"
        incomingSwapsCount={countIncomingPendingSwaps(swaps, user.id)}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-7 sm:px-6 lg:px-8"
      >
        <SwapsBoard
          currentUserId={user.id}
          initialSwaps={swaps}
          initialError={swapsError}
        />
      </main>
    </div>
  );
}
