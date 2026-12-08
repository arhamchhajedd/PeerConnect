/**
 * Centralized application logger for server and client error boundaries.
 * Keeps structured diagnostics in one place and avoids ad-hoc console calls.
 */

/**
 * Logs an operational error without exposing raw user PII or secrets.
 */
export function logError(scope: string, detail: string): void {
  // eslint-disable-next-line no-console -- centralized structured error sink
  console.error(`[${scope}]`, detail);
}
