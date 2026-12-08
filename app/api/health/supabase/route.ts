/**
 * Health check endpoint verifying Supabase Auth reachability and env configuration.
 */

import { NextResponse } from "next/server";

import {
  getSupabasePublicEnv,
  hasSupabasePublicEnv,
  type SupabasePublicEnv,
} from "@/lib/env";

const HEALTH_TIMEOUT_MS = 5_000;
const HTTP_STATUS = {
  ok: 200,
  internalError: 500,
  badGateway: 502,
  serviceUnavailable: 503,
} as const;

function resolveHealthEnv():
  | { ok: true; env: SupabasePublicEnv }
  | { ok: false; response: NextResponse } {
  if (!hasSupabasePublicEnv()) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          status: "unconfigured",
          message:
            "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
        },
        { status: HTTP_STATUS.serviceUnavailable }
      ),
    };
  }

  try {
    return { ok: true, env: getSupabasePublicEnv() };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Invalid Supabase environment configuration.";
    return {
      ok: false,
      response: NextResponse.json(
        { status: "invalid_config", message },
        { status: HTTP_STATUS.internalError }
      ),
    };
  }
}

/**
 * Checks connectivity to the configured Supabase Auth health endpoint.
 */
export async function GET(): Promise<NextResponse> {
  const envResult = resolveHealthEnv();
  if (!envResult.ok) {
    return envResult.response;
  }

  try {
    const response = await fetch(`${envResult.env.url}/auth/v1/health`, {
      method: "GET",
      headers: { apikey: envResult.env.publishableKey },
      cache: "no-store",
      signal: AbortSignal.timeout(HEALTH_TIMEOUT_MS),
    });

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "degraded",
          message: "Supabase Auth health endpoint returned a non-OK status.",
          upstreamStatus: response.status,
        },
        { status: HTTP_STATUS.badGateway }
      );
    }

    return NextResponse.json(
      {
        status: "ok",
        service: "supabase",
        checkedAt: new Date().toISOString(),
      },
      { status: HTTP_STATUS.ok }
    );
  } catch {
    return NextResponse.json(
      {
        status: "unreachable",
        message: "Unable to reach the configured Supabase project.",
      },
      { status: HTTP_STATUS.serviceUnavailable }
    );
  }
}
