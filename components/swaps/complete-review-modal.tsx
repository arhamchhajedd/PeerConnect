"use client";

/**
 * Modal dialog for marking an accepted swap completed and submitting a 1–5 star review.
 */

import { CheckCircle2, Star, X } from "lucide-react";
import {
  useEffect,
  useState,
  useTransition,
  type FormEvent,
  type ReactElement,
} from "react";

import { completeAndReviewSwapAction } from "@/app/swaps/actions";
import { Button } from "@/components/ui/button";
import { SWAP_REVIEW_LIMITS } from "@/services/swaps";
import type { SwapRequestWithPeer } from "@/types/database";

const MAX_STARS = SWAP_REVIEW_LIMITS.maxRating;
const STAR_VALUES = Array.from({ length: MAX_STARS }, (_, index) => index + 1);

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Great",
  5: "Amazing!",
};

interface CompleteReviewModalProps {
  swap: SwapRequestWithPeer | null;
  onClose: () => void;
  onSuccess: (swapId: string) => void;
}

function StarRatingInput({
  rating,
  hoveredRating,
  onHover,
  onSelect,
}: {
  rating: number;
  hoveredRating: number;
  onHover: (value: number) => void;
  onSelect: (value: number) => void;
}): ReactElement {
  const displayStars = hoveredRating || rating;

  return (
    <div className="space-y-2 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        How was your experience?
      </p>
      <div
        role="radiogroup"
        aria-label="Star rating"
        className="flex items-center justify-center gap-2 py-1"
        onMouseLeave={() => onHover(0)}
      >
        {STAR_VALUES.map((starValue) => {
          const isFilled = starValue <= displayStars;
          return (
            <button
              key={starValue}
              type="button"
              role="radio"
              aria-checked={rating === starValue}
              aria-label={`${starValue} ${starValue === 1 ? "star" : "stars"}`}
              onMouseEnter={() => onHover(starValue)}
              onClick={() => onSelect(starValue)}
              className="rounded-xl p-1 transition-transform hover:scale-115 active:scale-95 cursor-pointer"
            >
              <Star
                className={`h-9 w-9 stroke-[2] transition-colors ${
                  isFilled
                    ? "fill-mustard text-ink"
                    : "fill-surface-muted text-ink/35"
                }`}
              />
            </button>
          );
        })}
      </div>
      <p className="text-xs font-extrabold text-ink">
        {displayStars} / {MAX_STARS} — {RATING_LABELS[displayStars]}
      </p>
    </div>
  );
}

/**
 * Renders the 5-star swap completion and review submission modal.
 */
export function CompleteReviewModal({
  swap,
  onClose,
  onSuccess,
}: CompleteReviewModalProps): ReactElement | null {
  const [rating, setRating] = useState<number>(MAX_STARS);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [reviewText, setReviewText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, startSubmitTransition] = useTransition();

  useEffect(() => {
    if (!swap) {
      return;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [swap, onClose]);

  if (!swap) {
    return null;
  }

  const isAlreadyCompleted = swap.status === "completed";

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!swap) {
      return;
    }
    setError(null);

    startSubmitTransition(async () => {
      const result = await completeAndReviewSwapAction({
        swapId: swap.id,
        rating,
        reviewText,
      });

      if (result.status === "error") {
        setError(result.message ?? "Could not submit review.");
        return;
      }

      onSuccess(swap.id);
      onClose();
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-review-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sticker-card animate-fade-up w-full max-w-md overflow-hidden bg-surface">
        <div className="flex items-start justify-between gap-3 border-b-2 border-ink bg-cream px-6 py-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mustard px-3 py-0.5 text-[11px] font-extrabold text-ink">
              <Star className="h-3 w-3 fill-ink stroke-[2.5]" />
              Rate your swap
            </span>
            <h2
              id="complete-review-title"
              className="mt-2 text-xl font-extrabold tracking-[-0.02em] text-ink"
            >
              {isAlreadyCompleted
                ? `Review ${swap.peer_name}`
                : `Complete swap with ${swap.peer_name}`}
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
              {swap.offered_skill} ⇄ {swap.requested_skill}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-coral-soft cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {error ? (
            <div
              role="alert"
              className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
            >
              {error}
            </div>
          ) : null}

          <StarRatingInput
            rating={rating}
            hoveredRating={hoveredRating}
            onHover={setHoveredRating}
            onSelect={setRating}
          />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="swap-short-review"
                className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
              >
                Short review (optional)
              </label>
              <span className="font-mono text-xs font-bold text-muted-foreground">
                {reviewText.length}/{SWAP_REVIEW_LIMITS.maxReviewLength}
              </span>
            </div>
            <textarea
              id="swap-short-review"
              rows={3}
              maxLength={SWAP_REVIEW_LIMITS.maxReviewLength}
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              disabled={isSubmitting}
              placeholder={`e.g. Super clear explanations and really patient during our ${swap.requested_skill} session!`}
              className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-medium text-ink placeholder:font-normal placeholder:text-muted-foreground/50 focus:shadow-[3px_3px_0_#141414]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t-2 border-ink/10 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              loadingText="Saving..."
            >
              <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
              <span>
                {isAlreadyCompleted ? "Submit review" : "Complete & rate"}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
