/**
 * Validation rules for student onboarding, profile editing, ID uploads, and skills.
 */

import type {
  Gender,
  PreferredPeerGender,
  SkillProficiency,
  SkillType,
} from "@/types/database";

import {
  ALLOWED_IMAGE_MIME_TYPES,
  cleanSingleLine,
  getImageExtension,
  MAX_IMAGE_UPLOAD_BYTES,
} from "./common.ts";
import {
  setFieldError,
  validateAcademicMeta,
  validateAddressFields,
  validateBounds,
  validateDateOfBirth,
  validatePhone,
} from "./onboarding-fields.ts";
import {
  ONBOARDING_LIMITS,
  VALID_GENDERS,
  VALID_PREFERRED_GENDERS,
  VALID_PROFICIENCIES,
  VALID_SKILL_TYPES,
  type CollegeDetailsInput,
  type IdCardFileValidationResult,
  type OnboardingFieldErrors,
  type OnboardingValidationResult,
  type PersonalDetailsInput,
  type SkillInput,
} from "./onboarding-types.ts";

export { MAX_IMAGE_UPLOAD_BYTES as MAX_ID_CARD_BYTES };
export type {
  CollegeDetailsInput,
  IdCardFileValidationResult,
  OnboardingFieldErrors,
  OnboardingValidationResult,
  PersonalDetailsInput,
  SkillInput,
};

/**
 * Type guard verifying a preferred peer gender filter value.
 */
export function isValidPreferredPeerGender(value: unknown): value is PreferredPeerGender {
  return (
    typeof value === "string" &&
    (VALID_PREFERRED_GENDERS as readonly string[]).includes(value)
  );
}

function validatePersonalNames(
  errors: OnboardingFieldErrors,
  firstName: string,
  lastName: string
): void {
  setFieldError(
    errors,
    "firstName",
    validateBounds(firstName, {
      min: 1,
      max: ONBOARDING_LIMITS.nameMax,
      emptyMsg: "First name is required.",
      rangeMsg: "First name must be 50 characters or fewer.",
    })
  );
  setFieldError(
    errors,
    "lastName",
    validateBounds(lastName, {
      min: 1,
      max: ONBOARDING_LIMITS.nameMax,
      emptyMsg: "Last name is required.",
      rangeMsg: "Last name must be 50 characters or fewer.",
    })
  );
}

/**
 * Validates student personal details including gender, age check (13+), phone,
 * and structured postal address.
 */
export function validatePersonalDetails(
  raw: Record<
    | "firstName"
    | "lastName"
    | "gender"
    | "dateOfBirth"
    | "phone"
    | "streetAddress"
    | "city"
    | "state"
    | "postalCode",
    unknown
  >
): OnboardingValidationResult<PersonalDetailsInput> {
  const fieldErrors: OnboardingFieldErrors = {};
  const firstName = cleanSingleLine(raw.firstName);
  const lastName = cleanSingleLine(raw.lastName);
  const gender = cleanSingleLine(raw.gender) as Gender;
  const dateOfBirth = cleanSingleLine(raw.dateOfBirth);
  const phone = cleanSingleLine(raw.phone);
  const streetAddress = cleanSingleLine(raw.streetAddress);
  const city = cleanSingleLine(raw.city);
  const state = cleanSingleLine(raw.state);
  const postalCode = cleanSingleLine(raw.postalCode);

  validatePersonalNames(fieldErrors, firstName, lastName);
  if (!VALID_GENDERS.includes(gender)) {
    fieldErrors.gender = "Please select your gender.";
  }
  setFieldError(fieldErrors, "dateOfBirth", validateDateOfBirth(dateOfBirth));
  setFieldError(fieldErrors, "phone", validatePhone(phone));
  validateAddressFields(fieldErrors, { streetAddress, city, state, postalCode });

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  const formattedAddress = `${streetAddress}, ${city}, ${state} ${postalCode}`.slice(
    0,
    ONBOARDING_LIMITS.addressFormattedMax
  );

  return {
    success: true,
    data: {
      firstName,
      lastName,
      gender,
      dateOfBirth,
      phone,
      streetAddress,
      city,
      state,
      postalCode,
      formattedAddress,
    },
  };
}

/**
 * Validates college, department, academic year, optional student ID, and bio.
 */
export function validateCollegeDetails(
  raw: Record<"campusName" | "department" | "yearOfStudy" | "studentId" | "bio", unknown>
): OnboardingValidationResult<CollegeDetailsInput> {
  const fieldErrors: OnboardingFieldErrors = {};
  const campusName = cleanSingleLine(raw.campusName);
  const department = cleanSingleLine(raw.department);
  const yearRaw = cleanSingleLine(raw.yearOfStudy);
  const studentId = cleanSingleLine(raw.studentId);
  const bio = cleanSingleLine(raw.bio);

  setFieldError(
    fieldErrors,
    "campusName",
    validateBounds(campusName, {
      min: ONBOARDING_LIMITS.campusMin,
      max: ONBOARDING_LIMITS.campusMax,
      emptyMsg: "College or university name is required.",
      rangeMsg: "College name must be between 2 and 120 characters.",
    })
  );
  setFieldError(
    fieldErrors,
    "department",
    validateBounds(department, {
      min: ONBOARDING_LIMITS.departmentMin,
      max: ONBOARDING_LIMITS.departmentMax,
      emptyMsg: "Department or major is required.",
      rangeMsg: "Department must be between 2 and 100 characters.",
    })
  );

  const parsedYear = validateAcademicMeta(fieldErrors, { yearRaw, studentId, bio });

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: {
      campusName,
      department,
      yearOfStudy: parsedYear,
      studentId: studentId || null,
      bio: bio || null,
    },
  };
}

/**
 * Validates a college ID card image upload against allowed MIME types and the 5 MB limit.
 */
export function validateIdCardFile(
  file: File | null,
  hasExisting: boolean
): IdCardFileValidationResult {
  if (!file || file.size === 0) {
    return hasExisting
      ? { valid: true }
      : {
          valid: false,
          error: "Please upload a clear photo of your college ID card.",
        };
  }

  const extension = getImageExtension(file.type);
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type) || !extension) {
    return {
      valid: false,
      error: "ID card photo must be a JPG, PNG, or WebP image.",
    };
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return {
      valid: false,
      error: "ID card photo must be 5 MB or smaller.",
    };
  }

  return { valid: true, extension };
}

/**
 * Validates a skill entry (name, teach/learn type, and proficiency level).
 */
export function validateSkillInput(raw: {
  skillName: unknown;
  skillType: unknown;
  proficiency: unknown;
}): OnboardingValidationResult<SkillInput> {
  const fieldErrors: OnboardingFieldErrors = {};
  const skillName = cleanSingleLine(raw.skillName);
  const skillType = cleanSingleLine(raw.skillType) as SkillType;
  const proficiency = cleanSingleLine(raw.proficiency) as SkillProficiency;

  setFieldError(
    fieldErrors,
    "skillName",
    validateBounds(skillName, {
      min: ONBOARDING_LIMITS.skillMin,
      max: ONBOARDING_LIMITS.skillMax,
      emptyMsg: "Enter a skill or subject name.",
      rangeMsg: "Skill name must be between 2 and 60 characters.",
    })
  );

  if (!VALID_SKILL_TYPES.includes(skillType)) {
    fieldErrors.skillType = "Select whether you want to teach or learn this skill.";
  }
  if (!VALID_PROFICIENCIES.includes(proficiency)) {
    fieldErrors.proficiency = "Select a valid proficiency level.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return { success: true, data: { skillName, skillType, proficiency } };
}
