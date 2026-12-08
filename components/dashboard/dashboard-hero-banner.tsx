"use client";

/**
 * Dual-mode dashboard hero banner with Learning/Teaching tablist, campus badges,
 * and quick-filter chips for the student's own active skills.
 */

import { BookOpen, GraduationCap, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import type { ReactElement } from "react";

import type { DashboardMode } from "@/hooks/use-peer-discovery";
import {
  inferSkillCategory,
  type DashboardCategoryFilter,
} from "@/lib/skills/categories";
import type { PreferredPeerGender, UserSkill } from "@/types/database";

export interface DashboardHeroBannerProps {
  displayName: string;
  campusName: string;
  hasIdCard: boolean;
  preferredGender: PreferredPeerGender;
  isLearningMode: boolean;
  userActiveSkills: readonly UserSkill[];
  onChangeMode: (mode: DashboardMode) => void;
  onSelectCategory: (category: DashboardCategoryFilter) => void;
}

function ModeSwitcherTabs({
  isLearningMode,
  onChangeMode,
}: {
  isLearningMode: boolean;
  onChangeMode: (mode: DashboardMode) => void;
}): ReactElement {
  return (
    <div
      role="tablist"
      aria-label="Switch dashboard mode between Learning and Teaching"
      className="inline-grid w-full grid-cols-2 gap-1.5 rounded-full border-2 border-ink bg-surface p-1.5 shadow-[3px_3px_0_#141414] sm:w-auto"
    >
      <button
        type="button"
        role="tab"
        id="tab-learning-mode"
        aria-selected={isLearningMode}
        aria-controls="peer-feed-panel"
        onClick={() => onChangeMode("learn")}
        className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold transition-all cursor-pointer sm:gap-2 sm:px-5 sm:text-sm ${
          isLearningMode
            ? "border-2 border-ink bg-teal text-white shadow-[2px_2px_0_#141414]"
            : "text-muted-foreground hover:text-ink"
        }`}
      >
        <BookOpen className="h-4 w-4 shrink-0 stroke-[2.5]" />
        <span className="truncate">Learning mode</span>
      </button>

      <button
        type="button"
        role="tab"
        id="tab-teaching-mode"
        aria-selected={!isLearningMode}
        aria-controls="peer-feed-panel"
        onClick={() => onChangeMode("teach")}
        className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold transition-all cursor-pointer sm:gap-2 sm:px-5 sm:text-sm ${
          !isLearningMode
            ? "border-2 border-ink bg-coral text-ink shadow-[2px_2px_0_#141414]"
            : "text-muted-foreground hover:text-ink"
        }`}
      >
        <Sparkles className="h-4 w-4 shrink-0 stroke-[2.5]" />
        <span className="truncate">Teaching mode</span>
      </button>
    </div>
  );
}

function StatusBadges({
  campusName,
  hasIdCard,
  preferredGender,
}: {
  campusName: string;
  hasIdCard: boolean;
  preferredGender: PreferredPeerGender;
}): ReactElement {
  return (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold text-ink">
        <GraduationCap className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
        <span className="truncate">{campusName}</span>
      </span>
      {hasIdCard ? (
        <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint px-3 py-1 text-xs font-extrabold text-ink">
          <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5]" />
          ID uploaded
        </span>
      ) : null}
      {preferredGender !== "all" ? (
        <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-extrabold text-ink">
          <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5] text-teal" />
          {preferredGender === "female" ? "Female only" : "Male only"}
        </span>
      ) : null}
    </div>
  );
}

function ActiveSkillsQuickCard({
  isLearningMode,
  userActiveSkills,
  onSelectCategory,
}: {
  isLearningMode: boolean;
  userActiveSkills: readonly UserSkill[];
  onSelectCategory: (category: DashboardCategoryFilter) => void;
}): ReactElement {
  return (
    <div className="rounded-[22px] border-2 border-ink bg-surface p-4 shadow-[3px_3px_0_#141414] lg:col-span-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
          {isLearningMode ? "Your learning goals" : "Your teaching strengths"}
        </span>
        <Link
          href="/profile"
          className="text-[11px] font-extrabold text-ink underline underline-offset-4"
        >
          Edit skills
        </Link>
      </div>
      {userActiveSkills.length === 0 ? (
        <p className="mt-2 text-xs font-medium text-muted-foreground">
          Add skills in your profile to highlight smart matches.
        </p>
      ) : (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {userActiveSkills.map((skill) => {
            const category =
              skill.category ?? inferSkillCategory(skill.skill_name);
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onSelectCategory(category)}
                title={`Filter by ${category}`}
                className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink transition-transform hover:-translate-y-0.5 cursor-pointer ${
                  isLearningMode ? "bg-peach" : "bg-teal-soft"
                }`}
              >
                {skill.skill_name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Renders the mode-themed dashboard hero header and personal skill filter chips.
 */
export function DashboardHeroBanner({
  displayName,
  campusName,
  hasIdCard,
  preferredGender,
  isLearningMode,
  userActiveSkills,
  onChangeMode,
  onSelectCategory,
}: DashboardHeroBannerProps): ReactElement {
  return (
    <section
      aria-label="Dashboard mode and overview"
      className={`sticker-card overflow-hidden transition-colors duration-200 ${
        isLearningMode ? "bg-teal-soft" : "bg-peach"
      }`}
    >
      <div className="p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <ModeSwitcherTabs
            isLearningMode={isLearningMode}
            onChangeMode={onChangeMode}
          />
          <StatusBadges
            campusName={campusName}
            hasIdCard={hasIdCard}
            preferredGender={preferredGender}
          />
        </div>

        <div className="mt-6 grid items-end gap-6 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-7">
            <p className="font-mono text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/75">
              {isLearningMode
                ? `Learning hub · Hey ${displayName}`
                : `Teaching hub · Hey ${displayName}`}
            </p>
            <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl lg:text-4xl">
              {isLearningMode
                ? "Find a peer who can teach you"
                : "Help a peer learn what you know"}
            </h1>
            <p className="max-w-xl text-sm font-semibold text-ink/80">
              {isLearningMode
                ? "Showing students who can teach skills you want to master — free on campus."
                : "Showing students looking for help in subjects you are confident teaching."}
            </p>
          </div>

          <ActiveSkillsQuickCard
            isLearningMode={isLearningMode}
            userActiveSkills={userActiveSkills}
            onSelectCategory={onSelectCategory}
          />
        </div>
      </div>
    </section>
  );
}
