"use client";

/**
 * Reusable Teach / Learn sticker card displaying removable student skill pills.
 */

import { BookOpen, Sparkles, X } from "lucide-react";
import type { ReactElement } from "react";

import type { SkillType, UserSkill } from "@/types/database";

export interface SkillPillCardProps {
  variant: SkillType;
  skills: readonly UserSkill[];
  emptyMessage: string;
  isMutating: boolean;
  onRemove: (skillId: string) => void;
  roundedClass?: string;
}

/**
 * Renders a pastel Teach or Learn skill card with count badge and remove controls.
 */
export function SkillPillCard({
  variant,
  skills,
  emptyMessage,
  isMutating,
  onRemove,
  roundedClass = "sticker-card-sm",
}: SkillPillCardProps): ReactElement {
  const isTeach = variant === "teach";
  const Icon = isTeach ? BookOpen : Sparkles;

  return (
    <div className={`${roundedClass} ${isTeach ? "bg-teal-soft" : "bg-peach"} p-4`}>
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
          <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
          {isTeach ? "Can teach" : "Wants to learn"}
        </h2>
        <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
          {skills.length}
        </span>
      </div>

      {skills.length === 0 ? (
        <p className="mt-3 text-xs font-medium text-ink/70">{emptyMessage}</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {skills.map((skill) => (
            <li
              key={skill.id}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink"
            >
              <span>{skill.skill_name}</span>
              <span className="text-muted-foreground">
                · {skill.proficiency}
              </span>
              <button
                type="button"
                onClick={() => onRemove(skill.id)}
                disabled={isMutating}
                aria-label={`Remove ${skill.skill_name}`}
                className="ml-0.5 rounded-full p-0.5 hover:bg-coral-soft cursor-pointer"
              >
                <X className="h-3 w-3 stroke-[2.5]" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
