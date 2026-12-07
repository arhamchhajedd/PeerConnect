import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { PublicProfileView } from "@/components/profile/public-profile-view";
import { createClient } from "@/lib/supabase/server";
import { computeSwapLimits } from "@/lib/validation/swaps";
import type {
  StudentPublicProfile,
  SwapRequestWithPeer,
  UserSkill,
} from "@/types/database";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata: Metadata = {
  title: "Student Profile",
  description: "View a campus peer's skills and profile on PeerConnect.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function StudentProfilePage({
  params,
}: PageProps<"/students/[id]">) {
  const { id } = await params;

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect(`/login?next=/students/${id}`);
  }

  // Redirect to own editable /profile page when viewing self
  if (id === user.id) {
    redirect("/profile");
  }

  const [myProfileResult, mySkillsResult, mySwapsResult, studentResult] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "full_name, first_name, last_name, campus_name, avatar_url, onboarding_completed"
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
      supabase.rpc("list_my_swaps"),
      supabase.rpc("get_student_public_profile", { p_user_id: id }),
    ]);

  let myProfile: {
    full_name: string | null;
    first_name: string | null;
    last_name: string | null;
    campus_name: string | null;
    avatar_url?: string | null;
    onboarding_completed: boolean;
  } | null = myProfileResult.data;

  if (myProfileResult.error) {
    const fallback = await supabase
      .from("profiles")
      .select(
        "full_name, first_name, last_name, campus_name, onboarding_completed"
      )
      .eq("id", user.id)
      .maybeSingle();
    myProfile = fallback.data;
  }

  if (!myProfile || !myProfile.onboarding_completed) {
    redirect("/onboarding");
  }

  const studentRows = (studentResult.data ?? []) as StudentPublicProfile[];
  const student = studentRows[0] ?? null;

  if (!student && !studentResult.error) {
    notFound();
  }

  const myName =
    myProfile.full_name ??
    ([myProfile.first_name, myProfile.last_name].filter(Boolean).join(" ") ||
      "Student");
  const myInitials =
    [myProfile.first_name?.[0], myProfile.last_name?.[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || myName.slice(0, 2).toUpperCase();
  const myCampus = myProfile.campus_name ?? "Your Campus";

  const mySkills = (mySkillsResult.data ?? []) as UserSkill[];
  const myTeachSkills = mySkills.filter((s) => s.skill_type === "teach");
  const myLearnSkills = mySkills.filter((s) => s.skill_type === "learn");

  const mySwaps = (mySwapsResult.data ?? []) as SwapRequestWithPeer[];
  const limits = computeSwapLimits(mySwaps, user.id);
  const incomingCount = mySwaps.filter(
    (s) => s.recipient_id === user.id && s.status === "pending"
  ).length;

  const existingSwap =
    mySwaps.find(
      (s) =>
        s.peer_id === id &&
        (s.status === "accepted" || s.status === "pending")
    ) ?? null;

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={myName}
        campusName={myCampus}
        initials={myInitials}
        avatarUrl={myProfile.avatar_url ?? null}
        incomingSwapsCount={incomingCount}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-8 sm:px-6 lg:px-8"
      >
        {studentResult.error || !student ? (
          <div
            role="alert"
            className="sticker-card-sm mx-auto max-w-lg bg-coral-soft p-6 text-center text-sm font-bold text-ink"
          >
            Could not load this student profile. Make sure migration{" "}
            <code className="font-mono text-xs">
              0012_student_public_profile_rpc.sql
            </code>{" "}
            has been run in Supabase SQL Editor.
          </div>
        ) : (
          <PublicProfileView
            student={student}
            myTeachSkills={myTeachSkills}
            myLearnSkills={myLearnSkills}
            initialLimits={limits}
            existingSwapId={existingSwap?.id ?? null}
            existingSwapStatus={existingSwap?.status ?? null}
          />
        )}
      </main>
    </div>
  );
}
