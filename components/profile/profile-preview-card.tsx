"use client";

/**
 * Sticky left-column pastel gradient profile preview card with live banner
 * customization and avatar upload trigger.
 */

import type { ReactElement } from "react";

import {
  BannerThemeStrip,
  PreviewAvatarRow,
  PreviewIdentityBadges,
  PreviewSkillsChips,
} from "@/components/profile/profile-preview-parts";
import { BANNER_PRESETS, type BannerThemeId } from "@/lib/profile/banners";
import type { UserSkill } from "@/types/database";

export type ProfileEditorTab = "details" | "skills" | "reviews";

export interface ProfilePreviewCardProps {
  displayName: string;
  handle: string;
  initials: string;
  avatarUrl: string | null;
  hasIdCard: boolean;
  yearLabel: string | null;
  department: string;
  campusName: string;
  bio: string;
  bannerTheme: BannerThemeId;
  averageRating: number | null;
  reviewsCount: number;
  teachSkills: readonly UserSkill[];
  learnSkills: readonly UserSkill[];
  activeTab: ProfileEditorTab;
  onSelectBanner: (theme: BannerThemeId) => void;
  onShuffleBanner: () => void;
  onOpenAvatarModal: () => void;
  onSelectTab: (tab: ProfileEditorTab) => void;
}

/**
 * Renders the live-updating sticky profile preview card on `/profile`.
 */
export function ProfilePreviewCard(props: ProfilePreviewCardProps): ReactElement {
  const preset = BANNER_PRESETS[props.bannerTheme];
  const academicHeadline =
    [props.department.trim(), props.campusName.trim()]
      .filter(Boolean)
      .join(" — ") || "Campus Student";

  return (
    <div className="lg:sticky lg:top-24 lg:col-span-5">
      <article className="animate-fade-up overflow-hidden rounded-[32px] border-2 border-ink bg-surface shadow-[6px_6px_0_#141414]">
        <BannerThemeStrip
          bannerTheme={props.bannerTheme}
          gradientClass={preset.gradientClass}
          onSelectBanner={props.onSelectBanner}
          onShuffleBanner={props.onShuffleBanner}
        />

        <div className="relative z-10 -mt-12 px-6 pb-6">
          <PreviewAvatarRow
            displayName={props.displayName}
            initials={props.initials}
            avatarUrl={props.avatarUrl}
            avatarBgClass={preset.avatarBgClass}
            onOpenAvatarModal={props.onOpenAvatarModal}
            onShuffleBanner={props.onShuffleBanner}
          />
          <PreviewIdentityBadges
            displayName={props.displayName}
            handle={props.handle}
            hasIdCard={props.hasIdCard}
            accentTextClass={preset.accentTextClass}
            yearLabel={props.yearLabel}
            averageRating={props.averageRating}
            reviewsCount={props.reviewsCount}
          />
          <div className="mt-4 space-y-1.5">
            <p className="text-sm font-bold text-ink">{academicHeadline}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {props.bio.trim() ||
                "Add a short bio on the right so campus peers know how you like to swap skills."}
            </p>
          </div>
          <PreviewSkillsChips
            teachSkills={props.teachSkills}
            learnSkills={props.learnSkills}
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => props.onSelectTab("skills")}
              className={`h-11 rounded-2xl border-2 text-xs font-extrabold transition-colors cursor-pointer ${
                props.activeTab === "skills"
                  ? "border-ink bg-cream text-ink"
                  : "border-ink/20 bg-surface text-ink hover:border-ink"
              }`}
            >
              Manage skills
            </button>
            <button
              type="button"
              onClick={() => props.onSelectTab("details")}
              className="h-11 rounded-2xl border-2 border-ink bg-charcoal text-xs font-extrabold text-white transition-colors hover:bg-[#2e2e2e] cursor-pointer"
            >
              Edit details
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
