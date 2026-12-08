/**
 * Hydration-safe date formatting using explicit locale & UTC timezone
 * so Server Components and Client Components always render identical strings.
 */

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Formats an ISO-8601 timestamp as a short UTC date string (e.g. `"Dec 7, 2026"`).
 * Returns an empty string when the input cannot be parsed as a valid date.
 */
export function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return SHORT_DATE_FORMATTER.format(parsed);
}
