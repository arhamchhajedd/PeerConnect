"use client";

/**
 * Header and skill-grid subcomponents for the public campus student profile.
 */

import {
  ArrowLeftRight,
  BadgeCheck,
  BookOpen,
  Check,
  GraduationCap,
  MapPin,
  MessageCircle,
  Sparkles,
  Star,
  Trophy,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { getInitialsFromName } from "@/lib/profile/identity";
import type {
  CampusPeerSkillTag,
  StudentPublicProfile,
  SwapStatus,
} from "@/types/database";

const AVATAR_IMAGE_SIZE = 112;

/**
 * Renders the overlapping avatar, rating/swap counters, name, and campus metadata.
 */
export function PublicProfileHeader({
  student,
  avatarBgClass,
  accentTextClass,
  yearLabel,
  avgRating,
  reviewsCount,
}: {
  student: StudentPublicProfile;
  avatarBgClass: string;
  accentTextClass: string;
  yearLabel: string | null;
  avgRating: number | null;
  reviewsCount: number;
}): ReactElement {
  return (
    <>
      <div className="flex items-end justify-between gap-3">
        <div
          className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-surface text-2xl font-extrabold shadow-sm ring-2 ring-ink/15 ${avatarBgClass}`}
        >
          {student.avatar_url ? (
            <Image
              src={student.avatar_url}
              alt={student.display_name}
              width={AVATAR_IMAGE_SIZE}
              height={AVATAR_IMAGE_SIZE}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>{getInitialsFromName(student.display_name)}</span>
          )}
        </div>

        <div className="mb-1 flex flex-wrap items-center justify-end gap-2">
          {avgRating !== null && reviewsCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mustard px-3 py-1 text-xs font-extrabold text-ink">
              <Star className="h-3.5 w-3.5 fill-ink stroke-[2.5]" />
              <span>{avgRating.toFixed(1)}</span>
              <span className="opacity-75">({reviewsCount})</span>
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-extrabold text-ink">
            <Trophy className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>
              {student.completed_swaps_count}{" "}
              {student.completed_swaps_count === 1 ? "swap" : "swaps"} done
            </span>
          </span>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
            {student.display_name}
          </h1>
          {student.has_id_card ? (
            <BadgeCheck
              aria-label="College ID uploaded"
              className={`h-6 w-6 shrink-0 ${accentTextClass}`}
            />
          ) : null}
          {yearLabel ? (
            <span className="rounded-full bg-mustard px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
              {yearLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
          {student.campus_name ? (
            <span className="inline-flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" />
              {student.campus_name}
              {student.department ? ` · ${student.department}` : ""}
            </span>
          ) : null}
          {student.city ? (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {student.city}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );
}

/**
 * Renders a read-only Teach or Learn skills card on a public student profile.
 */
export function PublicSkillColumn({
  variant,
  skills,
}: {
  variant: "teach" | "learn";
  skills: readonly CampusPeerSkillTag[];
}): ReactElement {
  const isTeach = variant === "teach";
  const Icon = isTeach ? BookOpen : Sparkles;

  return (
    <div className="rounded-2xl border-2 border-ink/15 bg-background p-4">
      <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
        <Icon
          className={`h-3.5 w-3.5 stroke-[2.5] ${isTeach ? "text-teal" : "text-coral"}`}
        />
        {isTeach
          ? `Can teach (${skills.length})`
          : `Wants to learn (${skills.length})`}
      </h2>
      {skills.length === 0 ? (
        <p className="mt-2.5 text-xs text-muted-foreground">
          {isTeach ? "No teaching skills listed." : "No learning goals listed."}
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill.id}
              className={`rounded-full border border-ink px-3 py-1 text-xs font-extrabold text-ink ${
                isTeach ? "bg-teal-soft" : "bg-peach"
              }`}
            >
              {skill.skill_name} · {skill.proficiency}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Renders the contextual swap action button (Message, Pending, or Request Swap).
 */
export function PublicSwapActionBar({
  studentName,
  swapStatus,
  existingSwapId,
  onOpenRequestModal,
}: {
  studentName: string;
  swapStatus: SwapStatus | null;
  existingSwapId: string | null;
  onOpenRequestModal: () => void;
}): ReactElement {
  if (swapStatus === "accepted" && existingSwapId) {
    return (
      <Link
        href={`/messages?swap=${existingSwapId}`}
        className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-charcoal text-sm font-extrabold text-white"
      >
        <MessageCircle className="h-4 w-4 stroke-[2.5]" />
        <span>Message {studentName.split(" ")[0]}</span>
      </Link>
    );
  }

  if (swapStatus === "pending") {
    return (
      <Link
        href="/swaps"
        className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-cream text-sm font-extrabold text-ink"
      >
        <Check className="h-4 w-4 stroke-[2.5]" />
        <span>Swap request pending — View in Swaps</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpenRequestModal}
      className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-charcoal text-sm font-extrabold text-white cursor-pointer"
    >
      <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
      <span>Request skill swap</span>
    </button>
  );
}
