"use client";

/**
 * Dashboard filter toolbar: keyword search, campus scope toggle,
 * safety preferences popover, and category pill strip.
 */

import {
  Atom,
  BookOpen,
  Briefcase,
  Calculator,
  Code2,
  Globe,
  Mic,
  Palette,
  Search,
  Shapes,
  Sparkles,
  X,
} from "lucide-react";
import type { ComponentType, ReactElement } from "react";

import { SafetyPreferencesMenu } from "@/components/dashboard/safety-preferences-menu";
import {
  DASHBOARD_CATEGORIES,
  type DashboardCategoryFilter,
} from "@/lib/skills/categories";
import type { CampusScope } from "@/lib/skills/peer-feed";
import type { PreferredPeerGender } from "@/types/database";

const CATEGORY_ICONS: Record<
  DashboardCategoryFilter,
  ComponentType<{ className?: string }>
> = {
  All: Sparkles,
  Coding: Code2,
  Maths: Calculator,
  English: BookOpen,
  Science: Atom,
  Design: Palette,
  Communication: Mic,
  Business: Briefcase,
  Languages: Globe,
  Other: Shapes,
};

export interface DiscoveryControlsProps {
  isLearningMode: boolean;
  searchQuery: string;
  selectedScope: CampusScope;
  selectedCategory: DashboardCategoryFilter;
  preferredGender: PreferredPeerGender;
  prefError: string | null;
  isUpdatingPref: boolean;
  onSearchChange: (value: string) => void;
  onSelectScope: (scope: CampusScope) => void;
  onSelectCategory: (category: DashboardCategoryFilter) => void;
  onClearPrefError: () => void;
  onSelectPreferredGender: (
    nextPref: PreferredPeerGender,
    onDone: () => void
  ) => void;
}

function getCategoryPillClass(isActive: boolean, isLearningMode: boolean): string {
  if (!isActive) {
    return "bg-surface text-ink hover:bg-cream";
  }
  return isLearningMode ? "bg-teal text-white" : "bg-coral text-ink";
}

function ScopeToggle({
  selectedScope,
  onSelectScope,
}: {
  selectedScope: CampusScope;
  onSelectScope: (scope: CampusScope) => void;
}): ReactElement {
  return (
    <div className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-surface p-1">
      <button
        type="button"
        aria-pressed={selectedScope === "all"}
        onClick={() => onSelectScope("all")}
        className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
          selectedScope === "all"
            ? "bg-charcoal text-white"
            : "text-muted-foreground hover:text-ink"
        }`}
      >
        All campuses
      </button>
      <button
        type="button"
        aria-pressed={selectedScope === "campus"}
        onClick={() => onSelectScope("campus")}
        className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
          selectedScope === "campus"
            ? "bg-charcoal text-white"
            : "text-muted-foreground hover:text-ink"
        }`}
      >
        My campus
      </button>
    </div>
  );
}

function PeerSearchInput({
  isLearningMode,
  searchQuery,
  onSearchChange,
}: {
  isLearningMode: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}): ReactElement {
  return (
    <div className="relative flex-1 md:max-w-md">
      <label htmlFor="dashboard-peer-search" className="sr-only">
        Search students by name, skill, or department
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 stroke-[2.5] text-muted-foreground"
      />
      <input
        id="dashboard-peer-search"
        type="search"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        placeholder={
          isLearningMode
            ? "Search teachers by skill, name, or major..."
            : "Search learners by skill, name, or major..."
        }
        className="h-11 w-full rounded-full border-2 border-ink bg-surface pr-10 pl-11 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/55 focus:shadow-[3px_3px_0_#141414]"
      />
      {searchQuery ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onSearchChange("")}
          className="absolute top-1/2 right-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-coral-soft cursor-pointer"
        >
          <X className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>
      ) : null}
    </div>
  );
}

/**
 * Renders the search input, campus scope switcher, safety preferences popover, and category tabs.
 */
export function DiscoveryControls({
  isLearningMode,
  searchQuery,
  selectedScope,
  selectedCategory,
  preferredGender,
  prefError,
  isUpdatingPref,
  onSearchChange,
  onSelectScope,
  onSelectCategory,
  onClearPrefError,
  onSelectPreferredGender,
}: DiscoveryControlsProps): ReactElement {
  return (
    <section aria-label="Filter and search controls" className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <PeerSearchInput
          isLearningMode={isLearningMode}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        <div className="flex flex-wrap items-center gap-2.5">
          <ScopeToggle
            selectedScope={selectedScope}
            onSelectScope={onSelectScope}
          />
          <SafetyPreferencesMenu
            preferredGender={preferredGender}
            prefError={prefError}
            isUpdatingPref={isUpdatingPref}
            onClearPrefError={onClearPrefError}
            onSelectPreferredGender={onSelectPreferredGender}
          />
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter by skill category"
        className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2"
      >
        {DASHBOARD_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category];
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category)}
              className={`sticker-pill snap-start inline-flex shrink-0 items-center gap-2 px-4 py-2 text-xs font-extrabold cursor-pointer ${getCategoryPillClass(isActive, isLearningMode)}`}
            >
              <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{category}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
