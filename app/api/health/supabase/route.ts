import { NextResponse } from "next/server";

import { getSupabasePublicEnv, hasSupabasePublicEnv } from "@/lib/env";

const HEALTH_TIMEOUT_MS = 5_000;

export async function GET() {
  if (!hasSupabasePublicEnv()) {
    return NextResponse.json(
      {
        status: "unconfigured",
        message:
          "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  let env: ReturnType<typeof getSupabasePublicEnv>;
  try {
    env = getSupabasePublicEnv();
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Invalid Supabase environment configuration.";
    return NextResponse.json(
      { status: "invalid_config", message },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${env.url}/auth/v1/health`, {
      method: "GET",
      headers: {
        apikey: env.publishableKey,
      },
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
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        status: "ok",
        service: "supabase",
        checkedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        status: "unreachable",
        message: "Unable to reach the configured Supabase project.",
      },
      { status: 503 }
    );
  }
}
