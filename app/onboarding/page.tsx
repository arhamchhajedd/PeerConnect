/**
 * Guided 3-step student onboarding page (`/onboarding`).
 */

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactElement } from "react";

import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import {
  loadFullProfile,
  loadUserSkills,
  requireAuthenticatedContext,
} from "@/services/auth-context";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Complete your PeerConnect student profile.",
  robots: { index: false, follow: false },
};

/**
 * Loads existing onboarding progress and skills, redirecting completed students to `/dashboard`.
 */
export default async function OnboardingPage(): Promise<ReactElement> {
  const { supabase, user } = await requireAuthenticatedContext("/onboarding");
  const [profile, skills] = await Promise.all([
    loadFullProfile(supabase, user.id),
    loadUserSkills(supabase, user.id),
  ]);

  if (profile?.onboarding_completed) {
    redirect("/dashboard");
  }

  return (
    <main id="main-content" className="min-h-screen w-full bg-background">
      <OnboardingWizard
        userEmail={user.email ?? profile?.email ?? ""}
        initialProfile={profile}
        initialSkills={skills}
      />
    </main>
  );
}
