import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { SwapsBoard } from "@/components/swaps/swaps-board";
import { createClient } from "@/lib/supabase/server";
import type { SwapRequestWithPeer } from "@/types/database";

export const metadata: Metadata = {
  title: "Skill Swaps",
  description: "Manage your incoming, sent, and active skill swap requests.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function SwapsPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/swaps");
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

  const swaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];
  const swapsError = swapsResult.error
    ? "Run migration 0010_swap_requests_and_limits.sql in Supabase SQL Editor to enable swap requests."
    : null;
  const incomingCount = swaps.filter(
    (s) => s.recipient_id === user.id && s.status === "pending"
  ).length;

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={displayName}
        campusName={campusName}
        initials={initials}
        avatarUrl={profile.avatar_url ?? null}
        activeTab="swaps"
        incomingSwapsCount={incomingCount}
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
