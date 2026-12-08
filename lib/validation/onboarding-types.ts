/**
 * Shared types and validation bounds for student onboarding and profile editing.
 */

import type {
  Gender,
  PreferredPeerGender,
  SkillProficiency,
  SkillType,
} from "@/types/database";

import type { SupportedImageExtension } from "./common.ts";

export const ONBOARDING_LIMITS = {
  nameMax: 50,
  minAgeYears: 13,
  phoneMin: 7,
  phoneMax: 20,
  streetMin: 3,
  streetMax: 160,
  regionMin: 2,
  regionMax: 80,
  addressFormattedMax: 300,
  campusMin: 2,
  campusMax: 120,
  departmentMin: 2,
  departmentMax: 100,
  yearMin: 1,
  yearMax: 6,
  studentIdMin: 2,
  studentIdMax: 50,
  bioMax: 500,
  skillMin: 2,
  skillMax: 60,
} as const;

export const MIN_BIRTH_DATE_ISO = "1920-01-01T00:00:00Z";

export const VALID_SKILL_TYPES: readonly SkillType[] = ["teach", "learn"];
export const VALID_PROFICIENCIES: readonly SkillProficiency[] = [
  "beginner",
  "intermediate",
  "advanced",
];
export const VALID_GENDERS: readonly Gender[] = [
  "male",
  "female",
  "other",
  "prefer_not_to_say",
];
export const VALID_PREFERRED_GENDERS: readonly PreferredPeerGender[] = [
  "all",
  "male",
  "female",
];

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

export type IdCardFileValidationResult =
  | { valid: true; extension?: SupportedImageExtension }
  | { valid: false; error: string };
