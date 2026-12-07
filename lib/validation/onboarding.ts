import type {
  Gender,
  PreferredPeerGender,
  SkillProficiency,
  SkillType,
} from "@/types/database";

export type OnboardingFieldErrors = Partial<
  Record<
    | "firstName"
    | "lastName"
    | "gender"
    | "dateOfBirth"
    | "phone"
    | "streetAddress"
    | "city"
    | "state"
    | "postalCode"
    | "campusName"
    | "department"
    | "yearOfStudy"
    | "studentId"
    | "idCardPhoto"
    | "bio"
    | "skillName"
    | "skillType"
    | "proficiency",
    string
  >
>;

export interface PersonalDetailsInput {
  firstName: string;
  lastName: string;
  gender: Gender;
  dateOfBirth: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  formattedAddress: string;
}

export interface CollegeDetailsInput {
  campusName: string;
  department: string;
  yearOfStudy: number;
  studentId: string | null;
  bio: string | null;
}

export interface SkillInput {
  skillName: string;
  skillType: SkillType;
  proficiency: SkillProficiency;
}

export type OnboardingValidationResult<T> =
  | { success: true; data: T }
  | { success: false; fieldErrors: OnboardingFieldErrors };

const PHONE_PATTERN = /^[+\d][\d\s\-()]{6,19}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9\s-]{3,20}$/;
const VALID_SKILL_TYPES: readonly SkillType[] = ["teach", "learn"];
const VALID_PROFICIENCIES: readonly SkillProficiency[] = [
  "beginner",
  "intermediate",
  "advanced",
];

const VALID_GENDERS: readonly Gender[] = [
  "male",
  "female",
  "other",
  "prefer_not_to_say",
];
const VALID_PREFERRED_GENDERS: readonly PreferredPeerGender[] = [
  "all",
  "male",
  "female",
];

export function isValidPreferredPeerGender(
  value: unknown
): value is PreferredPeerGender {
  return (
    typeof value === "string" &&
    (VALID_PREFERRED_GENDERS as readonly string[]).includes(value)
  );
}

export const ALLOWED_ID_CARD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_ID_CARD_BYTES = 5 * 1024 * 1024; // 5 MB

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
}

export function validatePersonalDetails(raw: {
  firstName: unknown;
  lastName: unknown;
  gender: unknown;
  dateOfBirth: unknown;
  phone: unknown;
  streetAddress: unknown;
  city: unknown;
  state: unknown;
  postalCode: unknown;
}): OnboardingValidationResult<PersonalDetailsInput> {
  const fieldErrors: OnboardingFieldErrors = {};

  const firstName = cleanString(raw.firstName);
  const lastName = cleanString(raw.lastName);
  const genderRaw = cleanString(raw.gender) as Gender;
  const dateOfBirth = cleanString(raw.dateOfBirth);
  const phone = cleanString(raw.phone);
  const streetAddress = cleanString(raw.streetAddress);
  const city = cleanString(raw.city);
  const state = cleanString(raw.state);
  const postalCode = cleanString(raw.postalCode);

  if (!firstName) {
    fieldErrors.firstName = "First name is required.";
  } else if (firstName.length > 50) {
    fieldErrors.firstName = "First name must be 50 characters or fewer.";
  }

  if (!lastName) {
    fieldErrors.lastName = "Last name is required.";
  } else if (lastName.length > 50) {
    fieldErrors.lastName = "Last name must be 50 characters or fewer.";
  }

  if (!VALID_GENDERS.includes(genderRaw)) {
    fieldErrors.gender = "Please select your gender.";
  }

  if (!dateOfBirth) {
    fieldErrors.dateOfBirth = "Date of birth is required.";
  } else if (!DATE_PATTERN.test(dateOfBirth)) {
    fieldErrors.dateOfBirth = "Enter a valid date of birth.";
  } else {
    const parsedDob = new Date(`${dateOfBirth}T00:00:00Z`);
    const minDate = new Date("1920-01-01T00:00:00Z");
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() - 13);

    if (
      Number.isNaN(parsedDob.getTime()) ||
      parsedDob < minDate ||
      parsedDob > maxDate
    ) {
      fieldErrors.dateOfBirth =
        "You must be at least 13 years old to join PeerConnect.";
    }
  }

  if (!phone) {
    fieldErrors.phone = "Phone number is required.";
  } else if (phone.length < 7 || phone.length > 20 || !PHONE_PATTERN.test(phone)) {
    fieldErrors.phone = "Enter a valid phone number (7–20 digits).";
  }

  if (!streetAddress) {
    fieldErrors.streetAddress = "Street address is required.";
  } else if (streetAddress.length < 3 || streetAddress.length > 160) {
    fieldErrors.streetAddress =
      "Street address must be between 3 and 160 characters.";
  }

  if (!city) {
    fieldErrors.city = "City is required.";
  } else if (city.length < 2 || city.length > 80) {
    fieldErrors.city = "City must be between 2 and 80 characters.";
  }

  if (!state) {
    fieldErrors.state = "State / Province is required.";
  } else if (state.length < 2 || state.length > 80) {
    fieldErrors.state = "State must be between 2 and 80 characters.";
  }

  if (!postalCode) {
    fieldErrors.postalCode = "Postal / ZIP code is required.";
  } else if (!POSTAL_PATTERN.test(postalCode)) {
    fieldErrors.postalCode = "Enter a valid postal or ZIP code.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  const formattedAddress = `${streetAddress}, ${city}, ${state} ${postalCode}`.slice(
    0,
    300
  );

  return {
    success: true,
    data: {
      firstName,
      lastName,
      gender: genderRaw,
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

export function validateCollegeDetails(raw: {
  campusName: unknown;
  department: unknown;
  yearOfStudy: unknown;
  studentId: unknown;
  bio: unknown;
}): OnboardingValidationResult<CollegeDetailsInput> {
  const fieldErrors: OnboardingFieldErrors = {};

  const campusName = cleanString(raw.campusName);
  const department = cleanString(raw.department);
  const yearRaw = cleanString(raw.yearOfStudy);
  const studentIdRaw = cleanString(raw.studentId);
  const bioRaw = cleanString(raw.bio);

  if (!campusName) {
    fieldErrors.campusName = "College or university name is required.";
  } else if (campusName.length < 2 || campusName.length > 120) {
    fieldErrors.campusName = "College name must be between 2 and 120 characters.";
  }

  if (!department) {
    fieldErrors.department = "Department or major is required.";
  } else if (department.length < 2 || department.length > 100) {
    fieldErrors.department = "Department must be between 2 and 100 characters.";
  }

  const parsedYear = Number(yearRaw);
  if (!yearRaw || !Number.isInteger(parsedYear) || parsedYear < 1 || parsedYear > 6) {
    fieldErrors.yearOfStudy = "Select your current year of study (1–6).";
  }

  if (studentIdRaw && (studentIdRaw.length < 2 || studentIdRaw.length > 50)) {
    fieldErrors.studentId = "Student ID must be between 2 and 50 characters.";
  }

  if (bioRaw && bioRaw.length > 500) {
    fieldErrors.bio = "Bio must be 500 characters or fewer.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: {
      campusName,
      department,
      yearOfStudy: parsedYear,
      studentId: studentIdRaw || null,
      bio: bioRaw || null,
    },
  };
}

export function validateIdCardFile(file: File | null, hasExisting: boolean): {
  valid: true;
  extension?: "jpg" | "png" | "webp";
} | {
  valid: false;
  error: string;
} {
  if (!file || file.size === 0) {
    if (hasExisting) {
      return { valid: true };
    }
    return {
      valid: false,
      error: "Please upload a clear photo of your college ID card.",
    };
  }

  if (!ALLOWED_ID_CARD_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: "ID card photo must be a JPG, PNG, or WebP image.",
    };
  }

  if (file.size > MAX_ID_CARD_BYTES) {
    return {
      valid: false,
      error: "ID card photo must be 5 MB or smaller.",
    };
  }

  const extension =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";

  return { valid: true, extension };
}

export function validateSkillInput(raw: {
  skillName: unknown;
  skillType: unknown;
  proficiency: unknown;
}): OnboardingValidationResult<SkillInput> {
  const fieldErrors: OnboardingFieldErrors = {};

  const skillName = cleanString(raw.skillName);
  const skillTypeRaw = cleanString(raw.skillType) as SkillType;
  const proficiencyRaw = cleanString(raw.proficiency) as SkillProficiency;

  if (!skillName) {
    fieldErrors.skillName = "Enter a skill or subject name.";
  } else if (skillName.length < 2 || skillName.length > 60) {
    fieldErrors.skillName = "Skill name must be between 2 and 60 characters.";
  }

  if (!VALID_SKILL_TYPES.includes(skillTypeRaw)) {
    fieldErrors.skillType = "Select whether you want to teach or learn this skill.";
  }

  if (!VALID_PROFICIENCIES.includes(proficiencyRaw)) {
    fieldErrors.proficiency = "Select a valid proficiency level.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { success: false, fieldErrors };
  }

  return {
    success: true,
    data: {
      skillName,
      skillType: skillTypeRaw,
      proficiency: proficiencyRaw,
    },
  };
}
