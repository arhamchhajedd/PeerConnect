/**
 * Pure peer-feed client helpers: `/api/peers` fetching, deduplication, and smart-match ranking.
 */

import type { DashboardCategoryFilter } from "@/lib/skills/categories";
import type { CampusPeerItem, SkillType } from "@/types/database";

const PAGE_SIZE = 12;

export type CampusScope = "all" | "campus";

export interface PeersApiResponse {
  items: CampusPeerItem[];
  hasMore: boolean;
  nextOffset: number;
}

/**
 * Fetches a paginated page of campus peers from `/api/peers`.
 */
export async function fetchPeersApi(params: {
  type: SkillType;
  category: DashboardCategoryFilter;
  scope: CampusScope;
  offset: number;
  signal?: AbortSignal;
}): Promise<PeersApiResponse> {
  const query = new URLSearchParams({
    type: params.type,
    category: params.category,
    scope: params.scope,
    offset: String(params.offset),
    limit: String(PAGE_SIZE),
  });

  const response = await fetch(`/api/peers?${query.toString()}`, {
    method: "GET",
    signal: params.signal,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as {
      error?: string;
    } | null;
    throw new Error(payload?.error ?? "Unable to load students.");
  }

  return (await response.json()) as PeersApiResponse;
}

/**
 * Appends incoming peers to an existing list while guaranteeing unique `user_id` entries.
 */
export function mergeUniquePeers(
  existing: readonly CampusPeerItem[],
  incoming: readonly CampusPeerItem[]
): CampusPeerItem[] {
  const seen = new Set(existing.map((peer) => peer.user_id));
  return [...existing, ...incoming.filter((peer) => !seen.has(peer.user_id))];
}

function matchesSearchQuery(peer: CampusPeerItem, query: string): boolean {
  const skillsText = (peer.skills ?? [])
    .map((skill) => `${skill.skill_name} ${skill.category}`)
    .join(" ")
    .toLowerCase();

  return (
    peer.display_name.toLowerCase().includes(query) ||
    (peer.department ?? "").toLowerCase().includes(query) ||
    peer.campus_name.toLowerCase().includes(query) ||
    skillsText.includes(query)
  );
}

/**
 * Filters peers by search keyword and prioritizes peers with direct reciprocal skill matches.
 */
export function filterAndRankPeers(
  items: readonly CampusPeerItem[],
  searchQuery: string,
  matchSet: ReadonlySet<string>
): CampusPeerItem[] {
  const query = searchQuery.trim().toLowerCase();
  const filtered = query
    ? items.filter((peer) => matchesSearchQuery(peer, query))
    : items;

  return [...filtered].sort((first, second) => {
    const firstMatches = (first.skills ?? []).some((skill) =>
      matchSet.has(skill.skill_name.trim().toLowerCase())
    );
    const secondMatches = (second.skills ?? []).some((skill) =>
      matchSet.has(skill.skill_name.trim().toLowerCase())
    );
    if (firstMatches === secondMatches) {
      return 0;
    }
    return firstMatches ? -1 : 1;
  });
}
