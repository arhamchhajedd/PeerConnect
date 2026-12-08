"use client";

/**
 * Shared client hook managing teach/learn skill additions and removals
 * across the onboarding wizard and profile studio.
 */

import { useState, useTransition } from "react";

import { addSkillAction, removeSkillAction } from "@/app/onboarding/actions";
import type { SkillProficiency, SkillType, UserSkill } from "@/types/database";

export interface SkillsManagerState {
  skills: UserSkill[];
  teachSkills: UserSkill[];
  learnSkills: UserSkill[];
  skillName: string;
  skillType: SkillType;
  proficiency: SkillProficiency;
  skillError: string | null;
  isMutatingSkill: boolean;
  setSkillName: (value: string) => void;
  setSkillType: (value: SkillType) => void;
  setProficiency: (value: SkillProficiency) => void;
  submitSkill: (nameToAdd: string) => void;
  removeSkill: (skillId: string) => void;
}

/**
 * Manages client state and Server Action transitions for adding and removing user skills.
 */
export function useSkillsManager(
  initialSkills: UserSkill[],
  onBeforeSubmit?: () => void
): SkillsManagerState {
  const [skills, setSkills] = useState<UserSkill[]>(initialSkills);
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState<SkillType>("teach");
  const [proficiency, setProficiency] =
    useState<SkillProficiency>("intermediate");
  const [skillError, setSkillError] = useState<string | null>(null);
  const [isMutatingSkill, startSkillTransition] = useTransition();

  const teachSkills = skills.filter((skill) => skill.skill_type === "teach");
  const learnSkills = skills.filter((skill) => skill.skill_type === "learn");

  function submitSkill(nameToAdd: string): void {
    const trimmed = nameToAdd.trim();
    if (!trimmed) {
      setSkillError("Enter a skill or subject name.");
      return;
    }

    setSkillError(null);
    onBeforeSubmit?.();

    startSkillTransition(async () => {
      const result = await addSkillAction({
        skillName: trimmed,
        skillType,
        proficiency,
      });

      if (result.status === "error") {
        setSkillError(
          result.fieldErrors?.skillName ??
            result.message ??
            "Could not add skill."
        );
        return;
      }

      const createdSkill = result.skill;
      if (createdSkill) {
        setSkills((prev) => [...prev, createdSkill]);
        setSkillName("");
      }
    });
  }

  function removeSkill(skillId: string): void {
    setSkillError(null);
    startSkillTransition(async () => {
      const result = await removeSkillAction(skillId);
      if (result.status === "success") {
        setSkills((prev) => prev.filter((item) => item.id !== skillId));
      } else {
        setSkillError(result.message ?? "Could not remove skill.");
      }
    });
  }

  return {
    skills,
    teachSkills,
    learnSkills,
    skillName,
    skillType,
    proficiency,
    skillError,
    isMutatingSkill,
    setSkillName,
    setSkillType,
    setProficiency,
    submitSkill,
    removeSkill,
  };
}
