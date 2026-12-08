/**
 * Personal profile studio page (`/profile`).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ProfileView } from "@/components/profile/profile-view";
import {
  getDefaultBannerTheme,
  isValidBannerTheme,
  type BannerThemeId,
} from "@/lib/profile/banners";
import {
  getCampusName,
  getDisplayName,
  getProfileInitials,
} from "@/lib/profile/identity";
import {
  countIncomingPendingSwaps,
  loadFullProfile,
  loadUserSkills,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import type {
  ProfileReviewItem,
  StudentPublicProfile,
  SwapRequestWithPeer,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Profile",
  description: "View and edit your PeerConnect campus profile.",
  robots: { index: false, follow: false },
};

function parseReviewSummary(publicMeta: StudentPublicProfile | null): {
  averageRating: number | null;
  reviewsCount: number;
  reviews: ProfileReviewItem[];
} {
  let averageRating: number | null = null;
  if (typeof publicMeta?.average_rating === "number") {
    averageRating = publicMeta.average_rating;
  } else if (publicMeta?.average_rating) {
    averageRating = Number(publicMeta.average_rating);
  }

  return {
    averageRating,
    reviewsCount: publicMeta?.reviews_count ?? 0,
    reviews: Array.isArray(publicMeta?.reviews) ? publicMeta.reviews : [],
  };
}

/**
 * Loads the authenticated student's editable profile, skills, banner theme, and received reviews.
 */
export default async function ProfilePage(): Promise<ReactElement> {
  const { supabase, user } = await requireAuthenticatedContext("/profile");
  const profile = await loadFullProfile(supabase, user.id);

  if (!profile || !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const [skills, { data: publicRows }, { data: swapsRows }] = await Promise.all([
    loadUserSkills(supabase, user.id),
    supabase.rpc("get_student_public_profile", { p_user_id: user.id }),
    supabase.rpc("list_my_swaps"),
  ]);

  const incomingCount = countIncomingPendingSwaps(
    (swapsRows ?? []) as SwapRequestWithPeer[],
    user.id
  );
  const publicMeta = ((publicRows ?? []) as StudentPublicProfile[])[0] ?? null;
  const { averageRating, reviewsCount, reviews } =
    parseReviewSummary(publicMeta);

  const displayName = getDisplayName(profile);
  const initialBanner: BannerThemeId = isValidBannerTheme(profile.banner_theme)
    ? profile.banner_theme
    : getDefaultBannerTheme(user.id);

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={displayName}
        campusName={getCampusName(profile.campus_name)}
        initials={getProfileInitials(profile, displayName)}
        avatarUrl={profile.avatar_url ?? null}
        activeTab="profile"
        incomingSwapsCount={incomingCount}
      />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 pt-8 sm:px-6 lg:px-8"
      >
        <ProfileView
          profile={profile}
          initialSkills={skills}
          initialBanner={initialBanner}
          averageRating={averageRating}
          reviewsCount={reviewsCount}
          reviews={reviews}
        />
      </main>
    </div>
  );
}
