/**
 * Server- and client-safe validation for login, signup, and post-auth redirects.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export type AuthFieldErrors = Partial<
  Record<"email" | "password" | "confirmPassword", string>
>;

export interface LoginInput {
  email: string;
  password: string;
}

export interface SignupInput {
  email: string;
  password: string;
}

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; fieldErrors: AuthFieldErrors };

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function validateEmailAddress(
  email: string,
  allowedDomains: readonly string[] = []
): string | undefined {
  if (!email) {
    return "Email address is required.";
  }

  if (email.length > MAX_EMAIL_LENGTH || !EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address.";
  }

  if (allowedDomains.length === 0) {
    return undefined;
  }

  const emailDomain = email.split("@")[1] ?? "";
  const isAllowed = allowedDomains.some(
    (domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`)
  );

  if (!isAllowed) {
    return `Please use an approved campus email (${allowedDomains.join(", ")}).`;
  }

  return undefined;
}

function validateSignupPassword(password: string): string | undefined {
  if (!password) {
    return "Password is required.";
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    return `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`;
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }

  return undefined;
}

/**
 * Validates and normalizes email/password credentials for login.
 */
export function validateLoginInput(raw: {
  email: unknown;
  password: unknown;
}): ValidationResult<LoginInput> {
  const fieldErrors: AuthFieldErrors = {};
  const email = normalizeEmail(raw.email);
  const password = typeof raw.password === "string" ? raw.password : "";

  const emailError = validateEmailAddress(email);
  if (emailError) {
    fieldErrors.email = emailError;
  }

  if (!password) {
    fieldErrors.password = "Password is required.";
  } else if (password.length > MAX_PASSWORD_LENGTH) {
    fieldErrors.password = "Password is too long.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return { success: true, data: { email, password } };
}

/**
 * Validates signup email (with optional campus domain allowlist), strong password,
 * and password confirmation.
 */
export function validateSignupInput(
  raw: {
    email: unknown;
    password: unknown;
    confirmPassword: unknown;
  },
  allowedDomains: string[] = []
): ValidationResult<SignupInput> {
  const fieldErrors: AuthFieldErrors = {};
  const email = normalizeEmail(raw.email);
  const password = typeof raw.password === "string" ? raw.password : "";
  const confirmPassword =
    typeof raw.confirmPassword === "string" ? raw.confirmPassword : "";

  const emailError = validateEmailAddress(email, allowedDomains);
  if (emailError) {
    fieldErrors.email = emailError;
  }

  const passwordError = validateSignupPassword(password);
  if (passwordError) {
    fieldErrors.password = passwordError;
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return { success: true, data: { email, password } };
}

/**
 * Ensures post-auth redirect targets stay on-origin and prevents open redirects.
 */
export function sanitizeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextPath) {
    return fallback;
  }
  const trimmed = nextPath.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\")
  ) {
    return fallback;
  }
  return trimmed;
}
