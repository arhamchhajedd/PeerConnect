"use client";

/**
 * Sticky left-column pastel gradient profile preview card with live banner
 * customization and avatar upload trigger.
 */

import { BadgeCheck, Camera, Shuffle, Star } from "lucide-react";
import Image from "next/image";
import type { ReactElement } from "react";

import {
  BANNER_PRESETS,
  BANNER_THEMES,
  type BannerThemeId,
} from "@/lib/profile/banners";
import type { UserSkill } from "@/types/database";

const AVATAR_IMAGE_SIZE = 112;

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

function BannerThemeStrip({
  bannerTheme,
  gradientClass,
  onSelectBanner,
  onShuffleBanner,
}: {
  bannerTheme: BannerThemeId;
  gradientClass: string;
  onSelectBanner: (theme: BannerThemeId) => void;
  onShuffleBanner: () => void;
}): ReactElement {
  return (
    <div
      className={`relative z-0 h-36 w-full transition-all duration-300 ${gradientClass}`}
    >
      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/85 px-2.5 py-1.5 backdrop-blur-sm">
        {BANNER_THEMES.map((themeId) => {
          const item = BANNER_PRESETS[themeId];
          const isActive = bannerTheme === themeId;
          return (
            <button
              key={themeId}
              type="button"
              aria-label={`Use ${item.label} banner`}
              title={item.label}
              onClick={() => onSelectBanner(themeId)}
              className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${item.swatchClass} ${
                isActive
                  ? "scale-115 border-ink ring-2 ring-ink/20"
                  : "border-ink/25 hover:scale-110"
              }`}
            />
          );
        })}
        <button
          type="button"
          onClick={onShuffleBanner}
          aria-label="Randomize banner gradient"
          title="Randomize banner"
          className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-ink/10 hover:text-ink cursor-pointer"
        >
          <Shuffle className="h-3 w-3 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}

function PreviewAvatarRow({
  displayName,
  initials,
  avatarUrl,
  avatarBgClass,
  onOpenAvatarModal,
  onShuffleBanner,
}: {
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  avatarBgClass: string;
  onOpenAvatarModal: () => void;
  onShuffleBanner: () => void;
}): ReactElement {
  return (
    <div className="flex items-end justify-between">
      <div className="relative">
        <button
          type="button"
          onClick={onOpenAvatarModal}
          aria-label="Update profile photo"
          className={`group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-surface text-2xl font-extrabold shadow-sm ring-2 ring-ink/15 cursor-pointer ${avatarBgClass}`}
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={`${displayName} profile photo`}
              width={AVATAR_IMAGE_SIZE}
              height={AVATAR_IMAGE_SIZE}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{initials}</span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
            <Camera className="h-5 w-5 stroke-[2.5]" />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenAvatarModal}
          aria-label="Change profile picture"
          title="Change photo"
          className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-[2px_2px_0_#141414] transition-transform hover:scale-105 cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>
      </div>

      <button
        type="button"
        onClick={onShuffleBanner}
        className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-surface-muted/70 px-3 py-1 text-[11px] font-bold text-ink transition-colors hover:bg-cream cursor-pointer"
      >
        <Shuffle className="h-3 w-3" />
        <span>Shuffle banner</span>
      </button>
    </div>
  );
}

function PreviewIdentityBadges({
  displayName,
  handle,
  hasIdCard,
  accentTextClass,
  yearLabel,
  averageRating,
  reviewsCount,
}: {
  displayName: string;
  handle: string;
  hasIdCard: boolean;
  accentTextClass: string;
  yearLabel: string | null;
  averageRating: number | null;
  reviewsCount: number;
}): ReactElement {
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
          {displayName}
        </h1>
        {hasIdCard ? (
          <BadgeCheck
            aria-label="College ID uploaded"
            className={`h-5 w-5 shrink-0 ${accentTextClass}`}
          />
        ) : null}
        {yearLabel ? (
          <span className="rounded-full bg-mustard px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
            {yearLabel}
          </span>
        ) : null}
        {averageRating !== null && reviewsCount > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-cream px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
            <Star className="h-3 w-3 fill-mustard text-ink stroke-[2]" />
            <span>{averageRating.toFixed(1)}</span>
            <span className="opacity-70">({reviewsCount})</span>
          </span>
        ) : null}
        <span className="rounded-full bg-coral px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
          Peer
        </span>
      </div>
      <p className="mt-0.5 text-sm font-medium text-muted-foreground">{handle}</p>
    </div>
  );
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
  const hasSkills =
    props.teachSkills.length > 0 || props.learnSkills.length > 0;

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

          <div className="mt-5 space-y-2.5">
            <p className="text-xs font-bold text-muted-foreground">Skills</p>
            {!hasSkills ? (
              <p className="text-xs text-muted-foreground">
                No skills added yet.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {props.teachSkills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-xl bg-[#F3F4F6] px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    {skill.skill_name}
                  </span>
                ))}
                {props.learnSkills.map((skill) => (
                  <span
                    key={skill.id}
                    className="rounded-xl bg-peach/65 px-3 py-1.5 text-xs font-semibold text-ink"
                  >
                    Learning: {skill.skill_name}
                  </span>
                ))}
              </div>
            )}
          </div>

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
