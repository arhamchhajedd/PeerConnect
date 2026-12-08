/**
 * Peer discovery data-access service and query parameter validation.
 */

import {
  isValidSkillCategory,
  type DashboardCategoryFilter,
} from "@/lib/skills/categories";
import { normalizeCampusPeers } from "@/lib/skills/normalize-peers";
import type { ServerSupabaseClient } from "@/services/auth-context";
import type { CampusPeerItem, SkillType } from "@/types/database";

export const PEER_PAGE_DEFAULTS = {
  apiDefaultLimit: 10,
  apiMaxLimit: 20,
  dashboardInitialLimit: 12,
} as const;

export type PeerScope = "campus" | "all";

export interface ParsedPeerQuery {
  skillType: SkillType;
  category: DashboardCategoryFilter;
  scope: PeerScope;
  offset: number;
  limit: number;
}

export type PeerQueryParseResult =
  | { ok: true; params: ParsedPeerQuery }
  | { ok: false; error: string };

export interface PeerFeedPage {
  items: CampusPeerItem[];
  hasMore: boolean;
  errorMessage: string | null;
}

function parseBoundedInt(
  raw: string | null,
  fallback: number,
  min: number,
  max?: number
): number {
  const parsed = Number(raw ?? String(fallback));
  if (!Number.isInteger(parsed) || parsed < min) {
    return fallback;
  }
  return max !== undefined ? Math.min(parsed, max) : parsed;
}

/**
 * Parses and bounds query parameters for `GET /api/peers`.
 */
export function parsePeersQueryParams(
  searchParams: URLSearchParams
): PeerQueryParseResult {
  const rawType = searchParams.get("type")?.trim() ?? "";
  if (rawType !== "teach" && rawType !== "learn") {
    return {
      ok: false,
      error: "Invalid type parameter. Expected 'teach' or 'learn'.",
    };
  }

  const rawCategory = searchParams.get("category")?.trim() ?? "All";
  const category: DashboardCategoryFilter = isValidSkillCategory(rawCategory)
    ? rawCategory
    : "All";
  const scope: PeerScope =
    searchParams.get("scope")?.trim() === "campus" ? "campus" : "all";
  const offset = parseBoundedInt(searchParams.get("offset"), 0, 0);
  const limit = parseBoundedInt(
    searchParams.get("limit"),
    PEER_PAGE_DEFAULTS.apiDefaultLimit,
    1,
    PEER_PAGE_DEFAULTS.apiMaxLimit
  );

  return {
    ok: true,
    params: { skillType: rawType, category, scope, offset, limit },
  };
}

/**
 * Queries `list_campus_peers` RPC (with 4-arg fallback if migration 0007 is not
 * yet applied), deduplicates rows, and slices pagination cleanly.
 */
export async function fetchCampusPeersPage(
  supabase: ServerSupabaseClient,
  currentUserId: string,
  params: ParsedPeerQuery
): Promise<PeerFeedPage> {
  const categoryArg = params.category === "All" ? null : params.category;

  let rpcResult = await supabase.rpc("list_campus_peers", {
    p_skill_type: params.skillType,
    p_category: categoryArg,
    p_limit: params.limit + 1,
    p_offset: params.offset,
    p_scope: params.scope,
  });

  if (rpcResult.error?.code === "PGRST202") {
    rpcResult = await supabase.rpc("list_campus_peers", {
      p_skill_type: params.skillType,
      p_category: categoryArg,
      p_limit: params.limit + 1,
      p_offset: params.offset,
    });
  }

  if (rpcResult.error) {
    return {
      items: [],
      hasMore: false,
      errorMessage: rpcResult.error.message,
    };
  }

  const normalized = normalizeCampusPeers(rpcResult.data, currentUserId);
  const hasMore = normalized.length > params.limit;
  const items = hasMore ? normalized.slice(0, params.limit) : normalized;

  return { items, hasMore, errorMessage: null };
}
