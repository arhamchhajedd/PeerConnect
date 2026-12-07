import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { MessagesWorkspace } from "@/components/messages/messages-workspace";
import { createClient } from "@/lib/supabase/server";
import type { SwapMessage, SwapRequestWithPeer } from "@/types/database";

export const metadata: Metadata = {
  title: "Messages",
  description: "Chat with your accepted campus skill swap partners on PeerConnect.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function MessagesPage({
  searchParams,
}: PageProps<"/messages">) {
  const params = await searchParams;
  const requestedSwapId =
    typeof params.swap === "string" ? params.swap.trim() : null;

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/messages");
  }

  const [profileResult, swapsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "full_name, first_name, last_name, campus_name, avatar_url, onboarding_completed"
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase.rpc("list_my_swaps"),
  ]);

  let profile: {
    full_name: string | null;
    first_name: string | null;
    last_name: string | null;
    campus_name: string | null;
    avatar_url?: string | null;
    onboarding_completed: boolean;
  } | null = profileResult.data;

  if (profileResult.error) {
    const fallback = await supabase
      .from("profiles")
      .select(
        "full_name, first_name, last_name, campus_name, onboarding_completed"
      )
      .eq("id", user.id)
      .maybeSingle();
    profile = fallback.data;
  }

  if (!profile || !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const allSwaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];
  // Strictly accepted & completed swaps can appear in Messages
  const conversations = allSwaps
    .filter((s) => s.status === "accepted" || s.status === "completed")
    .sort((a, b) => {
      if (a.status === b.status) return 0;
      return a.status === "accepted" ? -1 : 1;
    });

  const selectedSwap =
    (requestedSwapId
      ? conversations.find((c) => c.id === requestedSwapId)
      : null) ??
    conversations[0] ??
    null;

  let initialMessages: SwapMessage[] = [];
  let messagesError: string | null = null;

  if (selectedSwap) {
    const { data, error } = await supabase
      .from("swap_messages")
      .select("id, swap_id, sender_id, body, created_at")
      .eq("swap_id", selectedSwap.id)
      .order("created_at", { ascending: true })
      .limit(200);

    if (error) {
      messagesError =
        "Run migration 0011_swap_messages.sql in Supabase SQL Editor to enable chat.";
    } else {
      initialMessages = (data ?? []) as SwapMessage[];
    }
  }

  const displayName =
    profile.full_name ??
    ([profile.first_name, profile.last_name].filter(Boolean).join(" ") ||
      "Student");
  const initials =
    [profile.first_name?.[0], profile.last_name?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || displayName.slice(0, 2).toUpperCase();
  const campusName = profile.campus_name ?? "Your Campus";
  const incomingCount = allSwaps.filter(
    (s) => s.recipient_id === user.id && s.status === "pending"
  ).length;

  return (
    <div className="flex min-h-screen flex-col pb-6">
      <DashboardHeader
        displayName={displayName}
        campusName={campusName}
        initials={initials}
        avatarUrl={profile.avatar_url ?? null}
        activeTab="messages"
        incomingSwapsCount={incomingCount}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-5 sm:px-6 lg:px-8"
      >
        <MessagesWorkspace
          currentUserId={user.id}
          initialConversations={conversations}
          initialSelectedSwapId={selectedSwap?.id ?? null}
          initialMessages={initialMessages}
          initialError={messagesError}
        />
      </main>
    </div>
  );
}
