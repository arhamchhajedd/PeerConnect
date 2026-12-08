"use client";

/**
 * Reusable skill composer form for adding teach/learn skills with proficiency
 * selection and optional quick-add suggestion chips.
 */

import { Plus } from "lucide-react";
import type { FormEvent, ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { PROFICIENCY_OPTIONS, QUICK_SKILLS } from "@/lib/profile/constants";
import type { SkillProficiency, SkillType, UserSkill } from "@/types/database";

export interface SkillComposerFormProps {
  inputId: string;
  skills: readonly UserSkill[];
  skillName: string;
  skillType: SkillType;
  proficiency: SkillProficiency;
  skillError: string | null;
  isMutating: boolean;
  showQuickSkills?: boolean;
  onSkillNameChange: (value: string) => void;
  onSkillTypeChange: (value: SkillType) => void;
  onProficiencyChange: (value: SkillProficiency) => void;
  onSubmitSkill: (name: string) => void;
}

function SkillTypeToggle({
  skillType,
  onChange,
}: {
  skillType: SkillType;
  onChange: (value: SkillType) => void;
}): ReactElement {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <button
        type="button"
        onClick={() => onChange("teach")}
        className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
          skillType === "teach" ? "bg-teal text-white" : "bg-surface text-ink"
        }`}
      >
        I can teach
      </button>
      <button
        type="button"
        onClick={() => onChange("learn")}
        className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
          skillType === "learn" ? "bg-coral text-ink" : "bg-surface text-ink"
        }`}
      >
        I want to learn
      </button>
    </div>
  );
}

function ProficiencyRow({
  skillType,
  proficiency,
  onChange,
}: {
  skillType: SkillType;
  proficiency: SkillProficiency;
  onChange: (value: SkillProficiency) => void;
}): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        {skillType === "teach" ? "Proficiency" : "Current level"}
      </span>
      <div className="flex flex-wrap gap-1.5">
        {PROFICIENCY_OPTIONS.map((option) => {
          const isActive = proficiency === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold transition-colors cursor-pointer ${
                isActive
                  ? "bg-charcoal text-white"
                  : "bg-surface text-ink hover:bg-peach"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QuickSkillChips({
  skills,
  skillType,
  isMutating,
  onPick,
}: {
  skills: readonly UserSkill[];
  skillType: SkillType;
  isMutating: boolean;
  onPick: (name: string) => void;
}): ReactElement {
  return (
    <div className="border-t-2 border-ink/10 pt-3.5">
      <p className="mb-2 text-xs font-bold text-ink">
        Quick add to{" "}
        <span className="underline">
          {skillType === "teach" ? "Teach" : "Learn"}
        </span>
        :
      </p>
      <div className="flex flex-wrap gap-2">
        {QUICK_SKILLS.map((suggested) => {
          const alreadyAdded = skills.some(
            (skill) =>
              skill.skill_type === skillType &&
              skill.skill_name.toLowerCase() === suggested.toLowerCase()
          );
          return (
            <button
              key={suggested}
              type="button"
              disabled={isMutating || alreadyAdded}
              onClick={() => onPick(suggested)}
              className="sticker-pill inline-flex items-center gap-1 bg-surface px-3 py-1 text-xs font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <Plus className="h-3 w-3 stroke-[2.5]" />
              <span>{suggested}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Renders the skill input form with teach/learn mode switch and proficiency selector.
 */
export function SkillComposerForm({
  inputId,
  skills,
  skillName,
  skillType,
  proficiency,
  skillError,
  isMutating,
  showQuickSkills = false,
  onSkillNameChange,
  onSkillTypeChange,
  onProficiencyChange,
  onSubmitSkill,
}: SkillComposerFormProps): ReactElement {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmitSkill(skillName);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[24px] border-2 border-ink bg-cream p-5"
    >
      {skillError ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-3.5 py-2.5 text-xs font-bold text-ink"
        >
          {skillError}
        </div>
      ) : null}

      <SkillTypeToggle skillType={skillType} onChange={onSkillTypeChange} />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Skill name
          </label>
          <input
            id={inputId}
            type="text"
            placeholder={
              skillType === "teach"
                ? "e.g. English, Python, Calculus"
                : "e.g. Maths, Data Structures, Design"
            }
            value={skillName}
            onChange={(event) => onSkillNameChange(event.target.value)}
            disabled={isMutating}
            className="h-11 w-full rounded-full border-2 border-ink bg-surface px-4 text-sm font-semibold text-ink placeholder:text-muted-foreground/65 focus:shadow-[3px_3px_0_#141414]"
          />
        </div>
        <Button
          type="submit"
          size="md"
          isLoading={isMutating}
          loadingText="Adding..."
          className="sm:w-28"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add</span>
        </Button>
      </div>

      <ProficiencyRow
        skillType={skillType}
        proficiency={proficiency}
        onChange={onProficiencyChange}
      />

      {showQuickSkills ? (
        <QuickSkillChips
          skills={skills}
          skillType={skillType}
          isMutating={isMutating}
          onPick={onSubmitSkill}
        />
      ) : null}
    </form>
  );
}
