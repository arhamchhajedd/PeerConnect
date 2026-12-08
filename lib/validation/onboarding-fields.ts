/**
 * Focused field-level validation helpers for student onboarding and profile forms.
 */

import {
  MIN_BIRTH_DATE_ISO,
  ONBOARDING_LIMITS,
  type OnboardingFieldErrors,
} from "./onboarding-types.ts";

const PHONE_PATTERN = /^[+\d][\d\s\-()]{6,19}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9\s-]{3,20}$/;

export interface BoundsSpec {
  min: number;
  max: number;
  emptyMsg: string;
  rangeMsg: string;
}

/** Validates a trimmed text field against required and min/max length bounds. */
export function validateBounds(value: string, spec: BoundsSpec): string | undefined {
  if (!value) {
    return spec.emptyMsg;
  }
  if (value.length < spec.min || value.length > spec.max) {
    return spec.rangeMsg;
  }
  return undefined;
}

/** Assigns a validation message onto the field-errors map when non-empty. */
export function setFieldError(
  errors: OnboardingFieldErrors,
  key: keyof OnboardingFieldErrors,
  message: string | undefined
): void {
  if (message) {
    errors[key] = message;
  }
}

/** Validates ISO date of birth and enforces the 13+ minimum age policy. */
export function validateDateOfBirth(dateOfBirth: string): string | undefined {
  if (!dateOfBirth) {
    return "Date of birth is required.";
  }
  if (!DATE_PATTERN.test(dateOfBirth)) {
    return "Enter a valid date of birth.";
  }

  const parsedDob = new Date(`${dateOfBirth}T00:00:00Z`);
  const minDate = new Date(MIN_BIRTH_DATE_ISO);
  const maxDate = new Date();
  maxDate.setFullYear(maxDate.getFullYear() - ONBOARDING_LIMITS.minAgeYears);

  if (
    Number.isNaN(parsedDob.getTime()) ||
    parsedDob < minDate ||
    parsedDob > maxDate
  ) {
    return `You must be at least ${ONBOARDING_LIMITS.minAgeYears} years old to join PeerConnect.`;
  }

  return undefined;
}

/** Validates phone number length and allowed phone formatting characters. */
export function validatePhone(phone: string): string | undefined {
  if (!phone) {
    return "Phone number is required.";
  }
  const { phoneMin, phoneMax } = ONBOARDING_LIMITS;
  if (
    phone.length < phoneMin ||
    phone.length > phoneMax ||
    !PHONE_PATTERN.test(phone)
  ) {
    return "Enter a valid phone number (7–20 digits).";
  }
  return undefined;
}

/** Validates structured postal address fields (street, city, state, postal code). */
export function validateAddressFields(
  errors: OnboardingFieldErrors,
  address: {
    streetAddress: string;
    city: string;
    state: string;
    postalCode: string;
  }
): void {
  const { streetMin, streetMax, regionMin, regionMax } = ONBOARDING_LIMITS;

  setFieldError(
    errors,
    "streetAddress",
    validateBounds(address.streetAddress, {
      min: streetMin,
      max: streetMax,
      emptyMsg: "Street address is required.",
      rangeMsg: "Street address must be between 3 and 160 characters.",
    })
  );
  setFieldError(
    errors,
    "city",
    validateBounds(address.city, {
      min: regionMin,
      max: regionMax,
      emptyMsg: "City is required.",
      rangeMsg: "City must be between 2 and 80 characters.",
    })
  );
  setFieldError(
    errors,
    "state",
    validateBounds(address.state, {
      min: regionMin,
      max: regionMax,
      emptyMsg: "State / Province is required.",
      rangeMsg: "State must be between 2 and 80 characters.",
    })
  );

  if (!address.postalCode) {
    errors.postalCode = "Postal / ZIP code is required.";
  } else if (!POSTAL_PATTERN.test(address.postalCode)) {
    errors.postalCode = "Enter a valid postal or ZIP code.";
  }
}

/** Validates academic year (1–6), optional student ID, and optional bio length. */
export function validateAcademicMeta(
  errors: OnboardingFieldErrors,
  meta: { yearRaw: string; studentId: string; bio: string }
): number {
  const parsedYear = Number(meta.yearRaw);
  const { yearMin, yearMax, studentIdMin, studentIdMax, bioMax } =
    ONBOARDING_LIMITS;

  if (
    !meta.yearRaw ||
    !Number.isInteger(parsedYear) ||
    parsedYear < yearMin ||
    parsedYear > yearMax
  ) {
    errors.yearOfStudy = "Select your current year of study (1–6).";
  }

  if (
    meta.studentId &&
    (meta.studentId.length < studentIdMin ||
      meta.studentId.length > studentIdMax)
  ) {
    errors.studentId = "Student ID must be between 2 and 50 characters.";
  }

  if (meta.bio && meta.bio.length > bioMax) {
    errors.bio = "Bio must be 500 characters or fewer.";
  }

  return parsedYear;
}
