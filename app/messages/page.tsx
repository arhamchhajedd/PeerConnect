/**
 * Accepted-only real-time messaging page (`/messages`).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MessagesWorkspace } from "@/components/messages/messages-workspace";
import {
  countIncomingPendingSwaps,
  loadHeaderProfile,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import {
  loadSwapMessages,
  selectMessageableConversations,
} from "@/services/swaps";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

export const metadata: Metadata = {
  title: "Messages",
  description:
    "Chat with your accepted campus skill swap partners on PeerConnect.",
  robots: { index: false, follow: false },
};

async function loadInitialThread(
  supabase: Awaited<ReturnType<typeof requireAuthenticatedContext>>["supabase"],
  conversations: readonly SwapRequestWithPeer[],
  requestedSwapId: string | null
): Promise<{
  selectedSwapId: string | null;
  messages: SwapMessage[];
  errorMessage: string | null;
}> {
  const matched = requestedSwapId
    ? conversations.find((item) => item.id === requestedSwapId)
    : undefined;
  const selected = matched ?? conversations[0] ?? null;

  if (!selected) {
    return { selectedSwapId: null, messages: [], errorMessage: null };
  }

  const loaded = await loadSwapMessages(supabase, selected.id);
  return {
    selectedSwapId: selected.id,
    messages: loaded.messages,
    errorMessage: loaded.hasError
      ? "Run migration 0011_swap_messages.sql in Supabase SQL Editor to enable chat."
      : null,
  };
}

/**
 * Loads eligible accepted/completed conversations and the active thread on the server.
 */
export default async function MessagesPage({
  searchParams,
}: PageProps<"/messages">): Promise<ReactElement> {
  const params = await searchParams;
  const requestedSwapId =
    typeof params.swap === "string" ? params.swap.trim() : null;

  const { supabase, user } = await requireAuthenticatedContext("/messages");
  const [profile, swapsResult] = await Promise.all([
    loadHeaderProfile(supabase, user.id),
    supabase.rpc("list_my_swaps"),
  ]);

  if (!profile || !profile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const allSwaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];
  const conversations = selectMessageableConversations(allSwaps);
  const thread = await loadInitialThread(supabase, conversations, requestedSwapId);

  return (
    <div className="flex min-h-screen flex-col pb-6">
      <DashboardHeader
        displayName={profile.displayName}
        campusName={profile.campusName}
        initials={profile.initials}
        avatarUrl={profile.avatarUrl}
        activeTab="messages"
        incomingSwapsCount={countIncomingPendingSwaps(allSwaps, user.id)}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-5 sm:px-6 lg:px-8"
      >
        <MessagesWorkspace
          currentUserId={user.id}
          initialConversations={conversations}
          initialSelectedSwapId={thread.selectedSwapId}
          initialMessages={thread.messages}
          initialError={thread.errorMessage}
        />
      </main>
    </div>
  );
}
