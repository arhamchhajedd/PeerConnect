import { NextResponse, type NextRequest } from "next/server";

import {
  isValidSkillCategory,
  type DashboardCategoryFilter,
} from "@/lib/skills/categories";
import { normalizeCampusPeers } from "@/lib/skills/normalize-peers";
import { createClient } from "@/lib/supabase/server";
import type { SkillType } from "@/types/database";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 20;

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("type")?.trim() ?? "";
  const rawCategory = searchParams.get("category")?.trim() ?? "All";
  const rawScope = searchParams.get("scope")?.trim() ?? "all";
  const rawOffset = Number(searchParams.get("offset") ?? "0");
  const rawLimit = Number(searchParams.get("limit") ?? String(DEFAULT_LIMIT));

  if (rawType !== "teach" && rawType !== "learn") {
    return NextResponse.json(
      { error: "Invalid type parameter. Expected 'teach' or 'learn'." },
      { status: 400 }
    );
  }

  const category: DashboardCategoryFilter =
    rawCategory === "All" || isValidSkillCategory(rawCategory)
      ? rawCategory
      : "All";
  const scope: "campus" | "all" = rawScope === "campus" ? "campus" : "all";

  const offset = Number.isInteger(rawOffset) && rawOffset >= 0 ? rawOffset : 0;
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_LIMIT)
      : DEFAULT_LIMIT;

  // Try calling 0007 signature (with p_scope); fall back to 4-arg signature if 0007 isn't applied yet.
  let rpcResult = await supabase.rpc("list_campus_peers", {
    p_skill_type: rawType as SkillType,
    p_category: category === "All" ? null : category,
    p_limit: limit + 1,
    p_offset: offset,
    p_scope: scope,
  });

  if (rpcResult.error && rpcResult.error.code === "PGRST202") {
    rpcResult = await supabase.rpc("list_campus_peers", {
      p_skill_type: rawType as SkillType,
      p_category: category === "All" ? null : category,
      p_limit: limit + 1,
      p_offset: offset,
    });
  }

  if (rpcResult.error) {
    console.error("[api/peers]", rpcResult.error.message);
    return NextResponse.json(
      {
        error: "Could not load students right now. Please try again.",
      },
      { status: 500 }
    );
  }

  const rows = normalizeCampusPeers(rpcResult.data, user.id);
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;

  return NextResponse.json(
    {
      items,
      hasMore,
      nextOffset: offset + items.length,
    },
    { status: 200 }
  );
}
