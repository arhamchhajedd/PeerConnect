export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

/**
 * Reads and validates the public Supabase environment variables.
 * Never place secret or service-role keys in NEXT_PUBLIC_* variables.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  if (!url) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. Copy .env.example to .env.local and configure your Supabase project URL."
    );
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(
      "Invalid environment variable: NEXT_PUBLIC_SUPABASE_URL must be a valid URL."
    );
  }

  if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
    throw new Error(
      "Invalid environment variable: NEXT_PUBLIC_SUPABASE_URL must use http or https."
    );
  }

  if (!publishableKey) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and configure your Supabase publishable key."
    );
  }

  return {
    url: parsedUrl.origin,
    publishableKey,
  };
}

/**
 * Non-throwing check for whether public Supabase environment variables are present.
 */
export function hasSupabasePublicEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();
  return Boolean(url && key);
}

/**
 * Returns the canonical public site origin for metadata, sitemap, and auth callbacks.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return "http://localhost:3000";
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    // Fall through to safe default
  }
  return "http://localhost:3000";
}

/**
 * Server-side optional allowlist of campus email domains (e.g. "mit.edu,iitb.ac.in").
 * Returns an empty array when unrestricted.
 */
export function getAllowedCampusDomains(): string[] {
  const raw = process.env.ALLOWED_CAMPUS_DOMAINS?.trim();
  if (!raw) {
    return [];
  }
  return raw
    .split(",")
    .map((domain) => domain.trim().toLowerCase().replace(/^@/, ""))
    .filter((domain) => domain.length > 0 && domain.includes("."));
}
