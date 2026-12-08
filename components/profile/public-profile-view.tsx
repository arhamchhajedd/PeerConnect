"use client";

/**
 * Public campus student profile coordinator displaying non-PII academic details,
 * teach/learn skills, swap CTA, and verified 5-star peer reviews.
 */

import { ArrowLeft, Star } from "lucide-react";
import Link from "next/link";
import { useState, type ReactElement } from "react";

import { ProfileReviewsList } from "@/components/profile/profile-reviews-list";
import {
  PublicProfileHeader,
  PublicSkillColumn,
  PublicSwapActionBar,
} from "@/components/profile/public-profile-header";
import { RequestSwapModal } from "@/components/swaps/request-swap-modal";
import {
  BANNER_PRESETS,
  getDefaultBannerTheme,
  isValidBannerTheme,
} from "@/lib/profile/banners";
import { YEAR_OPTIONS } from "@/lib/profile/constants";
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

function parseNumericRating(value: number | null | undefined): number | null {
  if (typeof value === "number") {
    return value;
  }
  return value ? Number(value) : null;
}

function resolveYearLabel(year: number | null): string | null {
  if (!year) {
    return null;
  }
  const match = YEAR_OPTIONS.find((opt) => opt.value === String(year));
  return match ? match.label : `Year ${year}`;
}

function toPeerModalItem(student: StudentPublicProfile): CampusPeerItem {
  return {
    user_id: student.user_id,
    display_name: student.display_name,
    campus_name: student.campus_name ?? "Campus",
    department: student.department,
    year_of_study: student.year_of_study,
    bio: student.bio,
    has_id_card: student.has_id_card,
    avatar_url: student.avatar_url,
    skill_type: "teach",
    skills: Array.isArray(student.teach_skills) ? student.teach_skills : [],
    latest_skill_at: student.joined_at,
  };
}

function PublicReviewsSection({
  studentName,
  reviews,
  avgRating,
  reviewsCount,
}: {
  studentName: string;
  reviews: NonNullable<StudentPublicProfile["reviews"]>;
  avgRating: number | null;
  reviewsCount: number;
}): ReactElement {
  const reviewWord = reviewsCount === 1 ? "review" : "reviews";
  return (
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
              {avgRating.toFixed(1)} avg · {reviewsCount} {reviewWord}
            </span>
          </span>
        ) : (
          <span className="text-xs font-bold text-muted-foreground">
            No reviews yet
          </span>
        )}
      </div>

      <div className="mt-4">
        <ProfileReviewsList
          reviews={reviews}
          showReviewerAvatar
          cardClassName="rounded-2xl border-2 border-ink bg-background p-4"
          emptyMessage={`Reviews appear here after ${studentName} completes skill swaps with campus peers.`}
        />
      </div>
    </section>
  );
}

/**
 * Renders the public campus profile page body for a peer student.
 */
export function PublicProfileView({
  student,
  myTeachSkills,
  myLearnSkills,
  initialLimits,
  existingSwapId,
  existingSwapStatus,
}: PublicProfileViewProps): ReactElement {
  const [swapStatus, setSwapStatus] = useState<SwapStatus | null>(
    existingSwapStatus
  );
  const [limits, setLimits] = useState<SwapUsageLimits>(initialLimits);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const bannerId = isValidBannerTheme(student.banner_theme)
    ? student.banner_theme
    : getDefaultBannerTheme(student.user_id);
  const preset = BANNER_PRESETS[bannerId];
  const teachSkills = Array.isArray(student.teach_skills)
    ? student.teach_skills
    : [];
  const learnSkills = Array.isArray(student.learn_skills)
    ? student.learn_skills
    : [];
  const reviews = Array.isArray(student.reviews) ? student.reviews : [];
  const reviewsCount = student.reviews_count ?? reviews.length;
  const avgRating = parseNumericRating(student.average_rating);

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

      <article className="animate-fade-up overflow-hidden rounded-[32px] border-2 border-ink bg-surface shadow-[6px_6px_0_#141414]">
        <div className={`relative z-0 h-40 w-full ${preset.gradientClass}`} />
        <div className="relative z-10 -mt-12 px-6 pb-7 sm:px-8">
          <PublicProfileHeader
            student={student}
            avatarBgClass={preset.avatarBgClass}
            accentTextClass={preset.accentTextClass}
            yearLabel={resolveYearLabel(student.year_of_study)}
            avgRating={avgRating}
            reviewsCount={reviewsCount}
          />

          {student.bio ? (
            <p className="mt-4 text-sm font-medium leading-relaxed text-muted-foreground">
              {student.bio}
            </p>
          ) : null}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <PublicSkillColumn variant="teach" skills={teachSkills} />
            <PublicSkillColumn variant="learn" skills={learnSkills} />
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <PublicSwapActionBar
              studentName={student.display_name}
              swapStatus={swapStatus}
              existingSwapId={existingSwapId}
              onOpenRequestModal={() => setIsModalOpen(true)}
            />
          </div>
        </div>
      </article>

      <PublicReviewsSection
        studentName={student.display_name}
        reviews={reviews}
        avgRating={avgRating}
        reviewsCount={reviewsCount}
      />

      <RequestSwapModal
        key={isModalOpen ? student.user_id : "closed"}
        peer={isModalOpen ? toPeerModalItem(student) : null}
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
