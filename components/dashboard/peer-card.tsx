"use client";

/**
 * Individual campus peer card rendered on the dual-mode discovery dashboard.
 */

import { ArrowLeftRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactElement } from "react";

import { getInitialsFromName } from "@/lib/profile/identity";
import type { CampusPeerItem, SwapStatus } from "@/types/database";

const HASH_MULTIPLIER = 31;
const AVATAR_SIZE = 52;

const AVATAR_COLORS = [
  "bg-lavender text-ink",
  "bg-mustard text-ink",
  "bg-coral text-ink",
  "bg-teal text-white",
  "bg-peach text-ink",
] as const;

function getAvatarStyle(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * HASH_MULTIPLIER + seed.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index] ?? AVATAR_COLORS[0];
}

function PeerSwapActionButton({
  peer,
  swapStatus,
  onRequestSwap,
}: {
  peer: CampusPeerItem;
  swapStatus: SwapStatus | undefined;
  onRequestSwap: (peer: CampusPeerItem) => void;
}): ReactElement {
  if (swapStatus === "pending") {
    return (
      <Link
        href="/swaps"
        className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-ink bg-cream px-3.5 text-[11px] font-extrabold text-ink"
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Pending</span>
      </Link>
    );
  }

  if (swapStatus === "accepted") {
    return (
      <Link
        href="/swaps"
        className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-ink bg-mint px-3.5 text-[11px] font-extrabold text-ink"
      >
        <Check className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>Active swap</span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onRequestSwap(peer)}
      className="sticker-pill inline-flex h-8 items-center gap-1.5 bg-charcoal px-3.5 text-[11px] font-extrabold text-white cursor-pointer"
    >
      <ArrowLeftRight className="h-3 w-3 stroke-[2.5]" />
      <span>Request swap</span>
    </button>
  );
}

function PeerIdentityHeader({ peer }: { peer: CampusPeerItem }): ReactElement {
  const academicMeta = [
    peer.department,
    peer.year_of_study ? `Year ${peer.year_of_study}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex items-start gap-3.5">
      <Link
        href={`/students/${peer.user_id}`}
        className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border-2 border-ink text-base font-extrabold shadow-[2px_2px_0_#141414] transition-transform hover:scale-105 ${getAvatarStyle(peer.user_id)}`}
      >
        {peer.avatar_url ? (
          <Image
            src={peer.avatar_url}
            alt={peer.display_name}
            width={AVATAR_SIZE}
            height={AVATAR_SIZE}
            className="h-full w-full object-cover"
          />
        ) : (
          getInitialsFromName(peer.display_name)
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Link
            href={`/students/${peer.user_id}`}
            className="truncate text-base font-extrabold text-ink hover:underline"
          >
            {peer.display_name}
          </Link>
          {peer.has_id_card ? (
            <span
              title="College ID uploaded"
              className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-mint px-2 py-0.5 text-[10px] font-extrabold text-ink"
            >
              <ShieldCheck className="h-3 w-3 stroke-[2.5]" />
              ID
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs font-bold text-muted-foreground">
          {academicMeta}
        </p>
        <p className="truncate text-[11px] font-semibold text-muted-foreground/80">
          {peer.campus_name}
        </p>
      </div>
    </div>
  );
}

export interface PeerCardProps {
  peer: CampusPeerItem;
  isLearningMode: boolean;
  matchSet: ReadonlySet<string>;
  swapStatus: SwapStatus | undefined;
  onRequestSwap: (peer: CampusPeerItem) => void;
}

/**
 * Renders a peer discovery card with smart-match indicator, skill pills, and swap CTA.
 */
export function PeerCard({
  peer,
  isLearningMode,
  matchSet,
  swapStatus,
  onRequestSwap,
}: PeerCardProps): ReactElement {
  const peerSkills = Array.isArray(peer.skills) ? peer.skills : [];
  const matchedSkill = peerSkills.find((skill) =>
    matchSet.has(skill.skill_name.trim().toLowerCase())
  );

  return (
    <article className="sticker-card sticker-press flex flex-col justify-between overflow-hidden bg-surface">
      <div className="p-5">
        <PeerIdentityHeader peer={peer} />

        {matchedSkill ? (
          <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold text-ink">
            <Sparkles className="h-3 w-3 stroke-[2.5]" />
            <span>
              {isLearningMode
                ? `Teaches ${matchedSkill.skill_name} (your goal!)`
                : `Wants to learn ${matchedSkill.skill_name}!`}
            </span>
          </div>
        ) : null}

        <div className="mt-4">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            {isLearningMode ? "Can teach" : "Wants to learn"}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {peerSkills.map((skill) => (
              <span
                key={skill.id}
                className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold text-ink ${
                  isLearningMode ? "bg-teal-soft" : "bg-peach"
                }`}
              >
                <span>{skill.skill_name}</span>
                <span className="text-[10px] font-bold opacity-70">
                  · {skill.proficiency}
                </span>
              </span>
            ))}
          </div>
        </div>

        {peer.bio ? (
          <p className="mt-3.5 line-clamp-2 text-xs font-medium leading-relaxed text-muted-foreground">
            {peer.bio}
          </p>
        ) : null}
      </div>

      <div
        className={`flex items-center justify-between gap-2 border-t-2 border-ink px-5 py-3 text-xs font-extrabold text-ink ${
          isLearningMode ? "bg-teal-soft/60" : "bg-peach/60"
        }`}
      >
        <span className="text-[11px] text-ink/75">
          {peerSkills.length} {peerSkills.length === 1 ? "skill" : "skills"}
        </span>
        <PeerSwapActionButton
          peer={peer}
          swapStatus={swapStatus}
          onRequestSwap={onRequestSwap}
        />
      </div>
    </article>
  );
}
