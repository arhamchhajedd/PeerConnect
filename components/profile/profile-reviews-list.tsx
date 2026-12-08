"use client";

/**
 * Shared 5-star review card list used on both the personal Profile Reviews tab
 * and the public student profile page.
 */

import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { formatShortDate } from "@/lib/format/date";
import { getInitialsFromName } from "@/lib/profile/identity";
import type { ProfileReviewItem } from "@/types/database";

const MAX_STARS = 5;
const STAR_SLOTS = Array.from({ length: MAX_STARS }, (_, index) => index + 1);
const REVIEWER_AVATAR_SIZE = 32;

export interface ProfileReviewsListProps {
  reviews: readonly ProfileReviewItem[];
  emptyMessage: string;
  showReviewerAvatar?: boolean;
  cardClassName?: string;
}

function StarRow({
  rating,
  emptyFillClass,
}: {
  rating: number;
  emptyFillClass: string;
}): ReactElement {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {STAR_SLOTS.map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 stroke-[2] ${
            star <= rating
              ? "fill-mustard text-ink"
              : `${emptyFillClass} text-ink/25`
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Renders received 1–5 star peer swap reviews or an empty placeholder.
 */
export function ProfileReviewsList({
  reviews,
  emptyMessage,
  showReviewerAvatar = false,
  cardClassName = "sticker-card-sm bg-surface p-4",
}: ProfileReviewsListProps): ReactElement {
  if (reviews.length === 0) {
    return (
      <p className="rounded-2xl border-2 border-dashed border-ink/30 bg-surface px-5 py-10 text-center text-sm font-medium text-muted-foreground">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="space-y-3">
      {reviews.map((review) => (
        <li key={review.id} className={cardClassName}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Link
              href={`/students/${review.reviewer_id}`}
              className={
                showReviewerAvatar
                  ? "inline-flex items-center gap-2.5 hover:underline"
                  : "text-sm font-extrabold text-ink hover:underline"
              }
            >
              {showReviewerAvatar ? (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-lavender text-[11px] font-extrabold text-ink">
                  {review.reviewer_avatar_url ? (
                    <Image
                      src={review.reviewer_avatar_url}
                      alt={review.reviewer_name}
                      width={REVIEWER_AVATAR_SIZE}
                      height={REVIEWER_AVATAR_SIZE}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    getInitialsFromName(review.reviewer_name)
                  )}
                </span>
              ) : null}
              <span className="text-sm font-extrabold text-ink">
                {review.reviewer_name}
              </span>
            </Link>

            <StarRow
              rating={review.rating}
              emptyFillClass={
                showReviewerAvatar ? "fill-surface" : "fill-surface-muted"
              }
            />
          </div>

          <p className="mt-1.5 text-[11px] font-bold text-muted-foreground">
            Swap: {review.offered_skill} ⇄ {review.requested_skill} ·{" "}
            {formatShortDate(review.created_at)}
          </p>

          {review.review_text ? (
            <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
              {review.review_text}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
