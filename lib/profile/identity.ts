/**
 * Shared identity formatting helpers for student display names, initials, and campus labels.
 */

const FALLBACK_DISPLAY_NAME = "Student";
const FALLBACK_CAMPUS_NAME = "Your Campus";
const FALLBACK_INITIALS = "PC";
const INITIALS_LENGTH = 2;

export interface NameFields {
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
}

/**
 * Resolves a student's display name from profile name fields with a safe fallback.
 */
export function getDisplayName(profile: NameFields | null | undefined): string {
  if (profile?.full_name) {
    return profile.full_name;
  }

  const combined = [profile?.first_name, profile?.last_name]
    .filter((part): part is string => Boolean(part))
    .join(" ");

  return combined || FALLBACK_DISPLAY_NAME;
}

/**
 * Computes two-letter uppercase initials from a display name string.
 */
export function getInitialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];

  if (!first) {
    return FALLBACK_INITIALS;
  }

  if (parts.length === 1) {
    return first.slice(0, INITIALS_LENGTH).toUpperCase();
  }

  const last = parts[parts.length - 1];
  const firstChar = first.charAt(0);
  const lastChar = last ? last.charAt(0) : "";

  return `${firstChar}${lastChar}`.toUpperCase();
}

/**
 * Computes uppercase initials from structured profile name fields.
 */
export function getProfileInitials(
  profile: NameFields | null | undefined,
  displayName?: string
): string {
  const firstChar = profile?.first_name?.charAt(0) ?? "";
  const lastChar = profile?.last_name?.charAt(0) ?? "";
  const combined = `${firstChar}${lastChar}`.trim().toUpperCase();

  if (combined) {
    return combined;
  }

  const resolvedName = displayName ?? getDisplayName(profile);
  return resolvedName.slice(0, INITIALS_LENGTH).toUpperCase();
}

/**
 * Returns the student's campus name or a safe default label.
 */
export function getCampusName(campusName: string | null | undefined): string {
  return campusName || FALLBACK_CAMPUS_NAME;
}
