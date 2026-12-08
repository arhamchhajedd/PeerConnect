/**
 * Centralized, validated environment variable access for PeerConnect.
 * Never place secret or service-role keys in NEXT_PUBLIC_* variables.
 */

const DEFAULT_SITE_URL = "http://localhost:3000";

export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

function readRawSupabaseEnv(): { url?: string; publishableKey?: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey = (
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )?.trim();

  return { url, publishableKey };
}

function parseHttpOrigin(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Reads and validates the public Supabase environment variables.
 *
 * @throws {Error} When required URL or publishable key values are missing or invalid.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv {
  const { url, publishableKey } = readRawSupabaseEnv();

  if (!url) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_URL. Copy .env.example to .env.local and configure your Supabase project URL."
    );
  }

  const origin = parseHttpOrigin(url);
  if (!origin) {
    throw new Error(
      "Invalid environment variable: NEXT_PUBLIC_SUPABASE_URL must be a valid http or https URL."
    );
  }

  if (!publishableKey) {
    throw new Error(
      "Missing environment variable: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and configure your Supabase publishable key."
    );
  }

  return { url: origin, publishableKey };
}

/**
 * Non-throwing check for whether public Supabase environment variables are present.
 */
export function hasSupabasePublicEnv(): boolean {
  const { url, publishableKey } = readRawSupabaseEnv();
  return Boolean(url && publishableKey);
}

/**
 * Returns the canonical public site origin for metadata, sitemap, and auth callbacks.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return DEFAULT_SITE_URL;
  }

  return parseHttpOrigin(raw) ?? DEFAULT_SITE_URL;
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
