/**
 * Shared validation primitives, string normalizers, and image upload helpers.
 */

const BYTES_PER_KILOBYTE = 1024;
const MAX_UPLOAD_MEGABYTES = 5;

/** RFC-4122 style UUID pattern used across route handlers and actions. */
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Allowed MIME types for student ID cards and profile avatar uploads. */
export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/** Maximum file size (5 MB) for image uploads across onboarding and profile. */
export const MAX_IMAGE_UPLOAD_BYTES =
  MAX_UPLOAD_MEGABYTES * BYTES_PER_KILOBYTE * BYTES_PER_KILOBYTE;

export type SupportedImageExtension = "jpg" | "png" | "webp";

const MIME_TO_EXTENSION: Record<string, SupportedImageExtension> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/**
 * Validates whether a string is a properly formatted UUID.
 */
export function isValidUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

/**
 * Trims and collapses repeated whitespace in single-line text input.
 */
export function cleanSingleLine(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

/**
 * Normalizes line endings and trims multi-line text input.
 */
export function cleanMultiline(value: unknown): string {
  return typeof value === "string"
    ? value.replace(/\r\n/g, "\n").trim()
    : "";
}

/**
 * Maps an allowed image MIME type to its canonical file extension.
 */
export function getImageExtension(
  mimeType: string
): SupportedImageExtension | null {
  return MIME_TO_EXTENSION[mimeType] ?? null;
}
