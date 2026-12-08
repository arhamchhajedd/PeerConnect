/**
 * Authenticated read-only message history endpoint (`GET /api/swaps/[id]/messages`).
 */

import { NextResponse, type NextRequest } from "next/server";

import { isValidUuid } from "@/lib/validation/common";
import { getAuthenticatedContext } from "@/services/auth-context";
import { loadSwapMessages } from "@/services/swaps";

const HTTP_STATUS = {
  ok: 200,
  badRequest: 400,
  unauthorized: 401,
  internalError: 500,
} as const;

/**
 * Returns chronological chat messages for an accepted or completed swap.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Invalid swap ID." },
      { status: HTTP_STATUS.badRequest }
    );
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: HTTP_STATUS.unauthorized }
    );
  }

  const { messages, hasError } = await loadSwapMessages(auth.supabase, id);
  if (hasError) {
    return NextResponse.json(
      {
        error:
          "Could not load messages. Make sure migration 0011_swap_messages.sql has been applied.",
      },
      { status: HTTP_STATUS.internalError }
    );
  }

  return NextResponse.json({ messages }, { status: HTTP_STATUS.ok });
}
