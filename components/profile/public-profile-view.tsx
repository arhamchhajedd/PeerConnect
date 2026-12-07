"use client";

import {
  ArrowLeft,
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
import { useState } from "react";

import { RequestSwapModal } from "@/components/swaps/request-swap-modal";
import { formatShortDate } from "@/lib/format/date";
import {
  BANNER_PRESETS,
  getDefaultBannerTheme,
  isValidBannerTheme,
} from "@/lib/profile/banners";
import type {
  CampusPeerItem,
  StudentPublicProfile,
  SwapStatus,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

interface PublicProfileViewProps {
  student: StudentPublicProfile;
  myTeachSkills: UserSkill[];
  myLearnSkills: UserSkill[];
  initialLimits: SwapUsageLimits;
  existingSwapId: string | null;
  existingSwapStatus: SwapStatus | null;
}

const YEAR_LABELS: Record<number, string> = {
  1: "1st Year",
  2: "2nd Year",
  3: "3rd Year",
  4: "4th Year",
  5: "5th Year",
  6: "Postgrad",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function PublicProfileView({
  student,
  myTeachSkills,
  myLearnSkills,
  initialLimits,
  existingSwapId,
  existingSwapStatus,
}: PublicProfileViewProps) {
  const [swapStatus, setSwapStatus] = useState<SwapStatus | null>(
    existingSwapStatus
  );
  const [limits, setLimits] = useState<SwapUsageLimits>(initialLimits);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const bannerId = isValidBannerTheme(student.banner_theme)
    ? student.banner_theme
    : getDefaultBannerTheme(student.user_id);
  const preset = BANNER_PRESETS[bannerId];

  const initials = getInitials(student.display_name);
  const yearLabel = student.year_of_study
    ? YEAR_LABELS[student.year_of_study] ?? `Year ${student.year_of_study}`
    : null;
  const teachSkills = Array.isArray(student.teach_skills)
    ? student.teach_skills
    : [];
  const learnSkills = Array.isArray(student.learn_skills)
    ? student.learn_skills
    : [];
  const reviews = Array.isArray(student.reviews) ? student.reviews : [];
  const reviewsCount = student.reviews_count ?? reviews.length;
  const avgRating =
    typeof student.average_rating === "number"
      ? student.average_rating
      : student.average_rating
        ? Number(student.average_rating)
        : null;

  const peerForModal: CampusPeerItem = {
    user_id: student.user_id,
    display_name: student.display_name,
    campus_name: student.campus_name ?? "Campus",
    department: student.department,
    year_of_study: student.year_of_study,
    bio: student.bio,
    has_id_card: student.has_id_card,
    avatar_url: student.avatar_url,
    skill_type: "teach",
    skills: teachSkills,
    latest_skill_at: student.joined_at,
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted-foreground transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>Back to dashboard</span>
        </Link>
      </div>

      {/* Reference-Style Airy Light-Gradient Profile Card */}
      <article className="animate-fade-up overflow-hidden rounded-[32px] border-2 border-ink bg-surface shadow-[6px_6px_0_#141414]">
        {/* Soft Light Pastel Gradient Banner */}
        <div className={`relative z-0 h-40 w-full ${preset.gradientClass}`} />

        {/* Body */}
        <div className="relative z-10 -mt-12 px-6 pb-7 sm:px-8">
          {/* Overlapping Circular Avatar + Completed Swaps Pill */}
          <div className="flex items-end justify-between gap-3">
            <div
              className={`flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-surface text-2xl font-extrabold shadow-sm ring-2 ring-ink/15 ${preset.avatarBgClass}`}
            >
              {student.avatar_url ? (
                <Image
                  src={student.avatar_url}
                  alt={student.display_name}
                  width={112}
                  height={112}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{initials}</span>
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

          {/* Name + Verified Badge + Pills */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl">
                {student.display_name}
              </h1>
              {student.has_id_card ? (
                <BadgeCheck
                  aria-label="College ID uploaded"
                  className={`h-6 w-6 shrink-0 ${preset.accentTextClass}`}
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

          {/* Bio */}
          {student.bio ? (
            <p className="mt-4 text-sm font-medium leading-relaxed text-muted-foreground">
              {student.bio}
            </p>
          ) : null}

          {/* Skills: Can Teach & Wants to Learn */}
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-ink/15 bg-background p-4">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                <BookOpen className="h-3.5 w-3.5 stroke-[2.5] text-teal" />
                Can teach ({teachSkills.length})
              </h2>
              {teachSkills.length === 0 ? (
                <p className="mt-2.5 text-xs text-muted-foreground">
                  No teaching skills listed.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {teachSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full border border-ink bg-teal-soft px-3 py-1 text-xs font-extrabold text-ink"
                    >
                      {skill.skill_name} · {skill.proficiency}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border-2 border-ink/15 bg-background p-4">
              <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                <Sparkles className="h-3.5 w-3.5 stroke-[2.5] text-coral" />
                Wants to learn ({learnSkills.length})
              </h2>
              {learnSkills.length === 0 ? (
                <p className="mt-2.5 text-xs text-muted-foreground">
                  No learning goals listed.
                </p>
              ) : (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {learnSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-full border border-ink bg-peach px-3 py-1 text-xs font-extrabold text-ink"
                    >
                      {skill.skill_name} · {skill.proficiency}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {swapStatus === "accepted" && existingSwapId ? (
              <Link
                href={`/messages?swap=${existingSwapId}`}
                className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-charcoal text-sm font-extrabold text-white"
              >
                <MessageCircle className="h-4 w-4 stroke-[2.5]" />
                <span>Message {student.display_name.split(" ")[0]}</span>
              </Link>
            ) : swapStatus === "pending" ? (
              <Link
                href="/swaps"
                className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-cream text-sm font-extrabold text-ink"
              >
                <Check className="h-4 w-4 stroke-[2.5]" />
                <span>Swap request pending — View in Swaps</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="sticker-pill inline-flex h-12 flex-1 items-center justify-center gap-2 bg-charcoal text-sm font-extrabold text-white cursor-pointer"
              >
                <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
                <span>Request skill swap</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {/* Peer Reviews Section */}
      <section
        aria-labelledby="student-reviews-heading"
        className="sticker-card bg-surface p-6 sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="student-reviews-heading"
            className="text-lg font-extrabold tracking-[-0.02em] text-ink"
          >
            Peer reviews
          </h2>
          {avgRating !== null && reviewsCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-extrabold text-ink">
              <Star className="h-3.5 w-3.5 fill-mustard text-ink stroke-[2]" />
              <span>
                {avgRating.toFixed(1)} avg · {reviewsCount}{" "}
                {reviewsCount === 1 ? "review" : "reviews"}
              </span>
            </span>
          ) : (
            <span className="text-xs font-bold text-muted-foreground">
              No reviews yet
            </span>
          )}
        </div>

        {reviews.length === 0 ? (
          <p className="mt-4 rounded-2xl border-2 border-dashed border-ink/25 bg-background px-4 py-6 text-center text-xs font-medium text-muted-foreground">
            Reviews appear here after {student.display_name} completes skill
            swaps with campus peers.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {reviews.map((rev) => (
              <li
                key={rev.id}
                className="rounded-2xl border-2 border-ink bg-background p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/students/${rev.reviewer_id}`}
                    className="inline-flex items-center gap-2.5 hover:underline"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-lavender text-[11px] font-extrabold text-ink">
                      {rev.reviewer_avatar_url ? (
                        <Image
                          src={rev.reviewer_avatar_url}
                          alt={rev.reviewer_name}
                          width={32}
                          height={32}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        getInitials(rev.reviewer_name)
                      )}
                    </span>
                    <span className="text-sm font-extrabold text-ink">
                      {rev.reviewer_name}
                    </span>
                  </Link>

                  <div
                    className="flex items-center gap-0.5"
                    aria-label={`${rev.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-4 w-4 stroke-[2] ${
                          star <= rev.rating
                            ? "fill-mustard text-ink"
                            : "fill-surface text-ink/25"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-1.5 text-[11px] font-bold text-muted-foreground">
                  Swap: {rev.offered_skill} ⇄ {rev.requested_skill} ·{" "}
                  {formatShortDate(rev.created_at)}
                </p>

                {rev.review_text ? (
                  <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                    {rev.review_text}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <RequestSwapModal
        key={isModalOpen ? student.user_id : "closed"}
        peer={isModalOpen ? peerForModal : null}
        mode="learn"
        myTeachSkills={myTeachSkills}
        myLearnSkills={myLearnSkills}
        limits={limits}
        onClose={() => setIsModalOpen(false)}
        onSent={() => {
          setSwapStatus("pending");
          setLimits((prev) => ({
            ...prev,
            dailyUsed: prev.dailyUsed + 1,
            pendingUsed: prev.pendingUsed + 1,
          }));
        }}
      />
    </div>
  );
}
