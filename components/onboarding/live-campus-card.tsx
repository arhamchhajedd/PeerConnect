"use client";

/**
 * Live campus sticker card preview displayed in the onboarding sidebar.
 */

import { ShieldCheck } from "lucide-react";
import type { ReactElement } from "react";

import type { UserSkill } from "@/types/database";

const MAX_PREVIEW_SKILLS = 3;

export interface OnboardingPreviewData {
  initials: string;
  previewName: string;
  campusLabel: string;
  academicSubline: string;
  hasIdCard: boolean;
  teachSkills: readonly UserSkill[];
  learnSkills: readonly UserSkill[];
}

function PreviewSkillsChips({
  teachSkills,
  learnSkills,
}: {
  teachSkills: readonly UserSkill[];
  learnSkills: readonly UserSkill[];
}): ReactElement | null {
  if (teachSkills.length === 0 && learnSkills.length === 0) {
    return null;
  }

  return (
    <div className="mt-3.5 flex flex-wrap gap-1.5">
      {teachSkills.slice(0, MAX_PREVIEW_SKILLS).map((skill) => (
        <span
          key={skill.id}
          className="rounded-full border border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink"
        >
          Teach: {skill.skill_name}
        </span>
      ))}
      {learnSkills.slice(0, MAX_PREVIEW_SKILLS).map((skill) => (
        <span
          key={skill.id}
          className="rounded-full border border-ink bg-peach px-2.5 py-0.5 text-[11px] font-extrabold text-ink"
        >
          Learn: {skill.skill_name}
        </span>
      ))}
    </div>
  );
}

/**
 * Renders the live-updating campus profile preview sticker card.
 */
export function LiveCampusPreviewCard({
  preview,
}: {
  preview: OnboardingPreviewData;
}): ReactElement {
  return (
    <div className="sticker-card overflow-hidden bg-lavender">
      <div className="p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[18px] border-2 border-ink bg-mustard text-base font-extrabold text-ink shadow-[2px_2px_0_#141414]">
            {preview.initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-base font-extrabold text-white">
              {preview.previewName}
            </p>
            <p className="truncate text-xs font-semibold text-white/90">
              {preview.campusLabel}
            </p>
            {preview.academicSubline ? (
              <p className="truncate text-[11px] font-semibold text-white/80">
                {preview.academicSubline}
              </p>
            ) : null}
          </div>
        </div>

        {preview.hasIdCard ? (
          <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
            <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>College ID attached</span>
          </div>
        ) : null}

        <PreviewSkillsChips
          teachSkills={preview.teachSkills}
          learnSkills={preview.learnSkills}
        />
      </div>

      <div className="flex items-center justify-between border-t-2 border-ink bg-lavender-deep px-5 py-2.5 text-[11px] font-extrabold text-white">
        <span>Live campus card</span>
        <span>
          {preview.teachSkills.length} teach · {preview.learnSkills.length} learn
        </span>
      </div>
    </div>
  );
}
