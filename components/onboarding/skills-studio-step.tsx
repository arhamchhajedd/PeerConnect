"use client";

/**
 * Onboarding Step 3: Teach & learn skills studio and dashboard unlock CTA.
 */

import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import type { ReactElement } from "react";

import { SkillComposerForm } from "@/components/skills/skill-composer-form";
import { SkillPillCard } from "@/components/skills/skill-pill-card";
import { Button } from "@/components/ui/button";
import type { SkillsManagerState } from "@/hooks/use-skills-manager";

export interface SkillsStudioStepProps {
  skillsManager: SkillsManagerState;
  completeError: string | null;
  isCompleting: boolean;
  onBack: () => void;
  onComplete: () => void;
}

/**
 * Renders Step 3 of the onboarding wizard using the shared skills studio components.
 */
export function SkillsStudioStep({
  skillsManager,
  completeError,
  isCompleting,
  onBack,
  onComplete,
}: SkillsStudioStepProps): ReactElement {
  const isReadyToFinish =
    skillsManager.teachSkills.length > 0 && skillsManager.learnSkills.length > 0;

  return (
    <section aria-labelledby="step-3-heading" className="space-y-7">
      <div className="space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lavender px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[2px_2px_0_#141414]">
          <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
          Step 03 of 03
        </span>
        <h1
          id="step-3-heading"
          className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[42px]"
        >
          Build your skill stack
        </h1>
        <p className="max-w-xl text-base font-medium text-muted-foreground">
          Add at least 1 skill you can teach and 1 skill you want to learn to unlock
          campus matching.
        </p>
      </div>

      <SkillComposerForm
        inputId="onboarding-skill-name"
        skills={skillsManager.skills}
        skillName={skillsManager.skillName}
        skillType={skillsManager.skillType}
        proficiency={skillsManager.proficiency}
        skillError={skillsManager.skillError}
        isMutating={skillsManager.isMutatingSkill}
        showQuickSkills
        onSkillNameChange={skillsManager.setSkillName}
        onSkillTypeChange={skillsManager.setSkillType}
        onProficiencyChange={skillsManager.setProficiency}
        onSubmitSkill={skillsManager.submitSkill}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SkillPillCard
          variant="teach"
          skills={skillsManager.teachSkills}
          emptyMessage="Add at least one skill you can help peers with."
          isMutating={skillsManager.isMutatingSkill}
          onRemove={skillsManager.removeSkill}
        />
        <SkillPillCard
          variant="learn"
          skills={skillsManager.learnSkills}
          emptyMessage="Add at least one subject you want to improve."
          isMutating={skillsManager.isMutatingSkill}
          onRemove={skillsManager.removeSkill}
        />
      </div>

      {completeError ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
        >
          {completeError}
        </div>
      ) : null}

      <div className="flex flex-col-reverse gap-3 border-t-2 border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="secondary"
          size="lg"
          onClick={onBack}
          disabled={isCompleting}
          className="w-full sm:w-auto"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
          <span>Back</span>
        </Button>

        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
          <span
            className={`text-center text-xs font-extrabold sm:text-right ${
              isReadyToFinish ? "text-teal" : "text-muted-foreground"
            }`}
          >
            {isReadyToFinish
              ? "✓ Ready for campus dashboard"
              : "Add 1 teach + 1 learn skill"}
          </span>
          <Button
            type="button"
            variant="lavender"
            size="lg"
            onClick={onComplete}
            isLoading={isCompleting}
            loadingText="Finishing..."
            className="w-full sm:w-auto sm:min-w-[210px]"
          >
            <span>Go to dashboard</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </Button>
        </div>
      </div>
    </section>
  );
}
