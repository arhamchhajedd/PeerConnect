/**
 * Public campus student profile page (`/students/[id]`).
 */

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import type { ReactElement } from "react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { PublicProfileView } from "@/components/profile/public-profile-view";
import { isValidUuid } from "@/lib/validation/common";
import { computeSwapLimits } from "@/lib/validation/swaps";
import {
  countIncomingPendingSwaps,
  loadHeaderProfile,
  loadUserSkills,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import type {
  StudentPublicProfile,
  SwapRequestWithPeer,
  UserSkill,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Student Profile",
  description: "View a campus peer's skills and profile on PeerConnect.",
  robots: { index: false, follow: false },
};

function findActiveOrPendingSwap(
  swaps: readonly SwapRequestWithPeer[],
  peerId: string
): SwapRequestWithPeer | null {
  return (
    swaps.find(
      (swap) =>
        swap.peer_id === peerId &&
        (swap.status === "accepted" || swap.status === "pending")
    ) ?? null
  );
}

function renderStudentProfileError(): ReactElement {
  return (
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
  );
}

function renderStudentProfileContent(args: {
  student: StudentPublicProfile | null;
  hasError: boolean;
  mySkills: readonly UserSkill[];
  mySwaps: readonly SwapRequestWithPeer[];
  userId: string;
  peerId: string;
}): ReactElement {
  if (args.hasError || !args.student) {
    return renderStudentProfileError();
  }

  const existingSwap = findActiveOrPendingSwap(args.mySwaps, args.peerId);
  return (
    <PublicProfileView
      student={args.student}
      myTeachSkills={args.mySkills.filter((skill) => skill.skill_type === "teach")}
      myLearnSkills={args.mySkills.filter((skill) => skill.skill_type === "learn")}
      initialLimits={computeSwapLimits(args.mySwaps, args.userId)}
      existingSwapId={existingSwap?.id ?? null}
      existingSwapStatus={existingSwap?.status ?? null}
    />
  );
}

/**
 * Loads a peer's non-PII public profile alongside the viewer's skills and swap limits.
 */
export default async function StudentProfilePage({
  params,
}: PageProps<"/students/[id]">): Promise<ReactElement> {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const { supabase, user } = await requireAuthenticatedContext(`/students/${id}`);
  if (id === user.id) {
    redirect("/profile");
  }

  const [myProfile, mySkills, mySwapsResult, studentResult] = await Promise.all([
    loadHeaderProfile(supabase, user.id),
    loadUserSkills(supabase, user.id),
    supabase.rpc("list_my_swaps"),
    supabase.rpc("get_student_public_profile", { p_user_id: id }),
  ]);

  if (!myProfile || !myProfile.onboardingCompleted) {
    redirect("/onboarding");
  }

  const student =
    ((studentResult.data ?? []) as StudentPublicProfile[])[0] ?? null;
  if (!student && !studentResult.error) {
    notFound();
  }

  const mySwaps = (mySwapsResult.data ?? []) as SwapRequestWithPeer[];

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={myProfile.displayName}
        campusName={myProfile.campusName}
        initials={myProfile.initials}
        avatarUrl={myProfile.avatarUrl}
        incomingSwapsCount={countIncomingPendingSwaps(mySwaps, user.id)}
      />

      <main
        id="main-content"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-8 sm:px-6 lg:px-8"
      >
        {renderStudentProfileContent({
          student,
          hasError: Boolean(studentResult.error),
          mySkills,
          mySwaps,
          userId: user.id,
          peerId: id,
        })}
      </main>
    </div>
  );
}
