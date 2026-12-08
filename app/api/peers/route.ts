/**
 * Authenticated paginated peer discovery endpoint (`GET /api/peers`).
 */

import { NextResponse, type NextRequest } from "next/server";

import { logError } from "@/lib/logger";
import { getAuthenticatedContext } from "@/services/auth-context";
import { fetchCampusPeersPage, parsePeersQueryParams } from "@/services/peers";

const HTTP_STATUS = {
  ok: 200,
  badRequest: 400,
  unauthorized: 401,
  internalError: 500,
} as const;

/**
 * Returns a paginated slice of deduplicated campus peers for the authenticated student.
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const auth = await getAuthenticatedContext();
  if (!auth) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: HTTP_STATUS.unauthorized }
    );
  }

  const parsed = parsePeersQueryParams(new URL(request.url).searchParams);
  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: HTTP_STATUS.badRequest }
    );
  }

  const page = await fetchCampusPeersPage(
    auth.supabase,
    auth.user.id,
    parsed.params
  );

  if (page.errorMessage) {
    logError("api/peers", page.errorMessage);
    return NextResponse.json(
      { error: "Could not load students right now. Please try again." },
      { status: HTTP_STATUS.internalError }
    );
  }

  return NextResponse.json(
    {
      items: page.items,
      hasMore: page.hasMore,
      nextOffset: parsed.params.offset + page.items.length,
    },
    { status: HTTP_STATUS.ok }
  );
}
