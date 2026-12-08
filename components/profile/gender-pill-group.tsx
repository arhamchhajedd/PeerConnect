"use client";

/**
 * Shared accessible gender pill selector used in onboarding and profile editing.
 */

import type { ReactElement } from "react";

import { GENDER_OPTIONS } from "@/lib/profile/constants";

interface GenderPillGroupProps {
  value: string;
  disabled: boolean;
  error?: string;
  gapClass?: string;
  onSelect: (gender: string) => void;
}

/**
 * Renders an accessible pill fieldset for selecting student gender.
 */
export function GenderPillGroup({
  value,
  disabled,
  error,
  gapClass = "gap-2",
  onSelect,
}: GenderPillGroupProps): ReactElement {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        Gender
      </legend>
      <input type="hidden" name="gender" value={value} />
      <div className={`grid grid-cols-2 sm:grid-cols-4 ${gapClass}`}>
        {GENDER_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => onSelect(option.value)}
              className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected ? "bg-lavender text-ink" : "bg-surface text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
