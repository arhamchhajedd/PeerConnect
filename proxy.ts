import type { NextRequest, NextResponse } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

/**
 * Next.js 16 request proxy refreshing Supabase Auth sessions and route guards.
 */
export async function proxy(request: NextRequest): Promise<NextResponse> {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets and image optimization files.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
