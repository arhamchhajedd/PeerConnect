import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { ProfileView } from "@/components/profile/profile-view";
import {
  getDefaultBannerTheme,
  isValidBannerTheme,
  type BannerThemeId,
} from "@/lib/profile/banners";
import { createClient } from "@/lib/supabase/server";
import type {
  Profile,
  StudentPublicProfile,
  SwapRequestWithPeer,
} from "@/types/database";

export const metadata: Metadata = {
  title: "Profile",
  description: "View and edit your PeerConnect campus profile.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/profile");
  }

  // Try fetching with banner_theme & avatar_url; fall back gracefully if 0006/0008 aren't applied yet.
  let profile: Profile | null = null;
  const { data: fullProfile, error: fullError } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, first_name, last_name, gender, preferred_peer_gender, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, avatar_url, banner_theme, bio, onboarding_completed, onboarding_step, created_at, updated_at"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!fullError && fullProfile) {
    profile = fullProfile as Profile;
  } else {
    const { data: fallbackProfile } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, first_name, last_name, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, bio, onboarding_completed, onboarding_step, created_at, updated_at"
      )
      .eq("id", user.id)
      .maybeSingle();
    profile = (fallbackProfile as Profile | null) ?? null;
  }

  if (!profile || !profile.onboarding_completed) {
    redirect("/onboarding");
  }

  const [{ data: skills }, { data: publicRows }, { data: swapsRows }] =
    await Promise.all([
      supabase
        .from("user_skills")
        .select(
          "id, user_id, skill_name, category, skill_type, proficiency, created_at"
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: true }),
      supabase.rpc("get_student_public_profile", { p_user_id: user.id }),
      supabase.rpc("list_my_swaps"),
    ]);

  const incomingCount = ((swapsRows ?? []) as SwapRequestWithPeer[]).filter(
    (s) => s.recipient_id === user.id && s.status === "pending"
  ).length;

  const publicMeta = ((publicRows ?? []) as StudentPublicProfile[])[0] ?? null;
  const averageRating =
    typeof publicMeta?.average_rating === "number"
      ? publicMeta.average_rating
      : publicMeta?.average_rating
        ? Number(publicMeta.average_rating)
        : null;
  const reviewsCount = publicMeta?.reviews_count ?? 0;
  const reviews = Array.isArray(publicMeta?.reviews) ? publicMeta.reviews : [];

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

  const initialBanner: BannerThemeId = isValidBannerTheme(profile.banner_theme)
    ? profile.banner_theme
    : getDefaultBannerTheme(user.id);

  return (
    <div className="flex min-h-screen flex-col pb-16">
      <DashboardHeader
        displayName={displayName}
        campusName={campusName}
        initials={initials}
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
          initialSkills={skills ?? []}
          initialBanner={initialBanner}
          averageRating={averageRating}
          reviewsCount={reviewsCount}
          reviews={reviews}
        />
      </main>
    </div>
  );
}
