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

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validateLoginInput(raw: {
  email: unknown;
  password: unknown;
}): ValidationResult<LoginInput> {
  const fieldErrors: AuthFieldErrors = {};
  const email = normalizeEmail(raw.email);
  const password = typeof raw.password === "string" ? raw.password : "";

  if (!email) {
    fieldErrors.email = "Email address is required.";
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (!password) {
    fieldErrors.password = "Password is required.";
  } else if (password.length > 128) {
    fieldErrors.password = "Password is too long.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return { success: true, data: { email, password } };
}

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

  if (!email) {
    fieldErrors.email = "Email address is required.";
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = "Enter a valid email address.";
  } else if (allowedDomains.length > 0) {
    const emailDomain = email.split("@")[1] ?? "";
    const isAllowed = allowedDomains.some(
      (domain) => emailDomain === domain || emailDomain.endsWith(`.${domain}`)
    );
    if (!isAllowed) {
      fieldErrors.email = `Please use an approved campus email (${allowedDomains.join(", ")}).`;
    }
  }

  if (!password) {
    fieldErrors.password = "Password is required.";
  } else if (password.length < 8) {
    fieldErrors.password = "Password must be at least 8 characters long.";
  } else if (password.length > 128) {
    fieldErrors.password = "Password must be 128 characters or fewer.";
  } else if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    fieldErrors.password = "Password must include at least one letter and one number.";
  }

  if (!confirmPassword) {
    fieldErrors.confirmPassword = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: { email, password },
  };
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
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}
