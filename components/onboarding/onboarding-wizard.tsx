"use client";

/**
 * 3-step student onboarding wizard shell delegating state to `useOnboardingWizard`
 * and rendering focused step components.
 */

import type { ReactElement } from "react";

import { CollegeDetailsStep } from "@/components/onboarding/college-details-step";
import {
  OnboardingDesktopSidebar,
  OnboardingMobileHeader,
} from "@/components/onboarding/onboarding-sidebar";
import { PersonalDetailsStep } from "@/components/onboarding/personal-details-step";
import { SkillsStudioStep } from "@/components/onboarding/skills-studio-step";
import {
  ONBOARDING_STEP,
  useOnboardingWizard,
} from "@/hooks/use-onboarding-wizard";
import type { Profile, UserSkill } from "@/types/database";

interface OnboardingWizardProps {
  userEmail: string;
  initialProfile: Profile | null;
  initialSkills: UserSkill[];
}

/**
 * Renders the full 3-step guided student onboarding flow.
 */
export function OnboardingWizard({
  userEmail,
  initialProfile,
  initialSkills,
}: OnboardingWizardProps): ReactElement {
  const wizard = useOnboardingWizard(initialProfile, initialSkills);

  return (
    <div className="flex min-h-screen w-full flex-col bg-background lg:flex-row">
      <OnboardingMobileHeader step={wizard.step} />
      <OnboardingDesktopSidebar
        step={wizard.step}
        userEmail={userEmail}
        preview={wizard.preview}
        onSelectStep={wizard.setStep}
      />

      <div className="flex flex-1 flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 xl:px-20">
        <div className="animate-fade-up mx-auto w-full max-w-4xl">
          {wizard.step === ONBOARDING_STEP.personal ? (
            <PersonalDetailsStep
              values={wizard.personal}
              state={wizard.personalState}
              isSaving={wizard.isSavingPersonal}
              formAction={wizard.personalAction}
              onChange={wizard.updatePersonal}
            />
          ) : null}

          {wizard.step === ONBOARDING_STEP.college ? (
            <CollegeDetailsStep
              values={wizard.college}
              savedIdCardPath={wizard.savedIdCardPath}
              selectedFileName={wizard.selectedFileName}
              idPreviewUrl={wizard.idPreviewUrl}
              state={wizard.collegeState}
              isSaving={wizard.isSavingCollege}
              formAction={wizard.collegeAction}
              onChange={wizard.updateCollege}
              onIdCardChange={wizard.handleIdCardChange}
              onBack={() => wizard.setStep(ONBOARDING_STEP.personal)}
            />
          ) : null}

          {wizard.step === ONBOARDING_STEP.skills ? (
            <SkillsStudioStep
              skillsManager={wizard.skillsManager}
              completeError={wizard.completeError}
              isCompleting={wizard.isCompleting}
              onBack={() => wizard.setStep(ONBOARDING_STEP.college)}
              onComplete={wizard.handleCompleteOnboarding}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
