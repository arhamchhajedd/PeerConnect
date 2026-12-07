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

export function formatShortDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }
  return SHORT_DATE_FORMATTER.format(parsed);
}
