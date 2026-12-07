import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Complete your PeerConnect student profile.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/onboarding");
  }

  const [{ data: profileWithGender, error: profileErr }, { data: skills }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, email, full_name, first_name, last_name, gender, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, bio, onboarding_completed, onboarding_step, created_at, updated_at"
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
    ]);

  let profile: Profile | null = (profileWithGender as Profile | null) ?? null;
  if (profileErr) {
    const { data: fallbackProfile } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, first_name, last_name, date_of_birth, phone, address, street_address, city, state, postal_code, campus_name, department, year_of_study, student_id, id_card_photo_path, bio, onboarding_completed, onboarding_step, created_at, updated_at"
      )
      .eq("id", user.id)
      .maybeSingle();
    profile = (fallbackProfile as Profile | null) ?? null;
  }

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <main id="main-content" className="min-h-screen w-full bg-background">
      <OnboardingWizard
        userEmail={user.email ?? profile?.email ?? ""}
        initialProfile={profile ?? null}
        initialSkills={skills ?? []}
      />
    </main>
  );
}
