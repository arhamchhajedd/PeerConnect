import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PeerDiscoveryBoard } from "@/components/dashboard/peer-discovery-board";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { normalizeCampusPeers } from "@/lib/skills/normalize-peers";
import { createClient } from "@/lib/supabase/server";
import { computeSwapLimits } from "@/lib/validation/swaps";
import type {
  SwapRequestWithPeer,
  SwapStatus,
  UserSkill,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Switch between Learning Mode and Teaching Mode to discover campus peers on PeerConnect.",
  robots: {
    index: false,
    follow: false,
  },
};

const INITIAL_PAGE_SIZE = 12;

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/dashboard");
  }

  const [profileResult, skillsResult, learnResult, teachResult, swapsResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "full_name, first_name, last_name, campus_name, department, year_of_study, id_card_photo_path, avatar_url, preferred_peer_gender, onboarding_completed"
        )
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("user_skills")
        .select(
          "id, user_id, skill_name, category, skill_type, proficiency, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
      supabase.rpc("list_campus_peers", {
        p_skill_type: "learn",
        p_category: null,
        p_limit: INITIAL_PAGE_SIZE + 1,
        p_offset: 0,
        p_scope: "all",
      }),
      supabase.rpc("list_campus_peers", {
        p_skill_type: "teach",
        p_category: null,
        p_limit: INITIAL_PAGE_SIZE + 1,
        p_offset: 0,
        p_scope: "all",
      }),
      supabase.rpc("list_my_swaps"),
    ]);

  let profile: {
    full_name: string | null;
    first_name: string | null;
    last_name: string | null;
    campus_name: string | null;
    department: string | null;
    year_of_study: number | null;
    id_card_photo_path: string | null;
    avatar_url?: string | null;
    preferred_peer_gender?: "all" | "male" | "female";
    onboarding_completed: boolean;
  } | null = profileResult.data;
  let profileError = profileResult.error;

  if (profileError) {
    const fallback = await supabase
      .from("profiles")
      .select(
        "full_name, first_name, last_name, campus_name, department, year_of_study, id_card_photo_path, onboarding_completed"
      )
      .eq("id", user.id)
      .maybeSingle();
    profile = fallback.data;
    profileError = fallback.error;
  }

  let learnRows = learnResult.data;
  let learnError = learnResult.error;
  let teachRows = teachResult.data;
  let teachError = teachResult.error;

  if (learnError?.code === "PGRST202" || teachError?.code === "PGRST202") {
    const [fallbackLearn, fallbackTeach] = await Promise.all([
      supabase.rpc("list_campus_peers", {
        p_skill_type: "learn",
        p_category: null,
        p_limit: INITIAL_PAGE_SIZE + 1,
        p_offset: 0,
      }),
      supabase.rpc("list_campus_peers", {
        p_skill_type: "teach",
        p_category: null,
        p_limit: INITIAL_PAGE_SIZE + 1,
        p_offset: 0,
      }),
    ]);
    learnRows = fallbackLearn.data;
    learnError = fallbackLearn.error;
    teachRows = fallbackTeach.data;
    teachError = fallbackTeach.error;
  }

  if (!profileError && (!profile || !profile.onboarding_completed)) {
    redirect("/onboarding");
  }

  const displayName =
    profile?.full_name ??
    ([profile?.first_name, profile?.last_name].filter(Boolean).join(" ") ||
      "Student");
  const initials =
    [profile?.first_name?.[0], profile?.last_name?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || displayName.slice(0, 2).toUpperCase();
  const campusName = profile?.campus_name ?? "Your Campus";

  const learnData = normalizeCampusPeers(learnRows, user.id);
  const teachData = normalizeCampusPeers(teachRows, user.id);
  const initialLearnHasMore = learnData.length > INITIAL_PAGE_SIZE;
  const initialTeachHasMore = teachData.length > INITIAL_PAGE_SIZE;
  const initialLearnItems = initialLearnHasMore
    ? learnData.slice(0, INITIAL_PAGE_SIZE)
    : learnData;
  const initialTeachItems = initialTeachHasMore
    ? teachData.slice(0, INITIAL_PAGE_SIZE)
    : teachData;

  const rpcError =
    learnError || teachError
      ? "Run migrations 0004–0009 in Supabase SQL Editor to enable the peer feed."
      : null;

  const mySkills = (skillsResult.data ?? []) as UserSkill[];
  const myTeachSkills = mySkills.filter((s) => s.skill_type === "teach");
  const myLearnSkills = mySkills.filter((s) => s.skill_type === "learn");
  const initialPreferredGender = profile?.preferred_peer_gender ?? "all";

  const mySwaps = (swapsResult.data ?? []) as SwapRequestWithPeer[];
  const initialSwapLimits = computeSwapLimits(mySwaps, user.id);
  const incomingSwapsCount = mySwaps.filter(
    (s) => s.recipient_id === user.id && s.status === "pending"
  ).length;
  const initialPeerSwapStatuses: Record<string, SwapStatus> = {};
  for (const swap of mySwaps) {
    if (swap.status === "pending" || swap.status === "accepted") {
      initialPeerSwapStatuses[swap.peer_id] = swap.status;
    }
  }

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={displayName}
        campusName={campusName}
        initials={initials}
        avatarUrl={profile?.avatar_url ?? null}
        activeTab="dashboard"
        incomingSwapsCount={incomingSwapsCount}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 pt-7 sm:px-6 lg:px-8"
      >
        <PeerDiscoveryBoard
          displayName={displayName}
          campusName={campusName}
          hasIdCard={Boolean(profile?.id_card_photo_path)}
          myTeachSkills={myTeachSkills}
          myLearnSkills={myLearnSkills}
          initialPreferredGender={initialPreferredGender}
          initialSwapLimits={initialSwapLimits}
          initialPeerSwapStatuses={initialPeerSwapStatuses}
          initialLearnItems={initialLearnItems}
          initialLearnHasMore={initialLearnHasMore}
          initialTeachItems={initialTeachItems}
          initialTeachHasMore={initialTeachHasMore}
          initialError={rpcError}
        />
      </main>
    </div>
  );
}
