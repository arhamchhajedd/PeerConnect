"use client";

/**
 * Safety and peer gender visibility preference popover for the discovery toolbar.
 */

import { Check, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { useCallback, useRef, useState, type ReactElement } from "react";

import { useDismissableLayer } from "@/hooks/use-dismissable-layer";
import type { PreferredPeerGender } from "@/types/database";

const PREFERENCE_OPTIONS: readonly {
  value: PreferredPeerGender;
  label: string;
  description: string;
}[] = [
  { value: "all", label: "Everyone", description: "Show all students" },
  {
    value: "female",
    label: "Female students only",
    description: "Safety filter: female peers only",
  },
  {
    value: "male",
    label: "Male students only",
    description: "Safety filter: male peers only",
  },
];

export interface SafetyPreferencesMenuProps {
  preferredGender: PreferredPeerGender;
  prefError: string | null;
  isUpdatingPref: boolean;
  onClearPrefError: () => void;
  onSelectPreferredGender: (
    nextPref: PreferredPeerGender,
    onDone: () => void
  ) => void;
}

function PreferenceOptionList({
  preferredGender,
  prefError,
  isUpdatingPref,
  onSelect,
}: {
  preferredGender: PreferredPeerGender;
  prefError: string | null;
  isUpdatingPref: boolean;
  onSelect: (value: PreferredPeerGender) => void;
}): ReactElement {
  return (
    <div className="space-y-1.5 p-2.5">
      {prefError ? (
        <p
          role="alert"
          className="rounded-xl border border-coral bg-coral-soft px-3 py-2 text-[11px] font-bold text-ink"
        >
          {prefError}
        </p>
      ) : null}

      {PREFERENCE_OPTIONS.map((option) => {
        const isActive = preferredGender === option.value;
        return (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            aria-checked={isActive}
            disabled={isUpdatingPref}
            onClick={() => onSelect(option.value)}
            className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-55 ${
              isActive
                ? "border-ink bg-lavender text-ink"
                : "border-transparent bg-surface text-ink hover:bg-cream/70"
            }`}
          >
            <div>
              <p className="text-xs font-extrabold">{option.label}</p>
              <p className="text-[11px] font-medium opacity-75">
                {option.description}
              </p>
            </div>
            {isActive ? (
              <Check className="h-4 w-4 shrink-0 stroke-[2.5]" />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Renders the Safety Preferences menu button and popover dialog.
 */
export function SafetyPreferencesMenu({
  preferredGender,
  prefError,
  isUpdatingPref,
  onClearPrefError,
  onSelectPreferredGender,
}: SafetyPreferencesMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  useDismissableLayer(containerRef, isOpen, closeMenu);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={() => {
          onClearPrefError();
          setIsOpen((prev) => !prev);
        }}
        className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
          preferredGender !== "all" ? "bg-mint text-ink" : "bg-surface text-ink"
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Safety preferences</span>
      </button>

      {isOpen ? (
        <div
          role="menu"
          aria-label="Safety and peer visibility preferences"
          className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-[22px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
        >
          <div className="border-b-2 border-ink/15 bg-cream px-4 py-3">
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
              <ShieldCheck className="h-4 w-4 stroke-[2.5] text-teal" />
              Safety preferences
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
              Choose which students appear on your dashboard.
            </p>
          </div>
          <PreferenceOptionList
            preferredGender={preferredGender}
            prefError={prefError}
            isUpdatingPref={isUpdatingPref}
            onSelect={(value) => onSelectPreferredGender(value, closeMenu)}
          />
        </div>
      ) : null}
    </div>
  );
}
