/**
 * Shared profile, onboarding, and skill option constants used across forms.
 */

import type { Gender, SkillProficiency } from "@/types/database";

export interface SelectOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
}

/** Allowed gender options shown in onboarding and profile editing forms. */
export const GENDER_OPTIONS: readonly SelectOption<Gender>[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

/** Academic year options (1st Year through Postgrad). */
export const YEAR_OPTIONS: readonly SelectOption[] = [
  { value: "1", label: "1st Year" },
  { value: "2", label: "2nd Year" },
  { value: "3", label: "3rd Year" },
  { value: "4", label: "4th Year" },
  { value: "5", label: "5th Year" },
  { value: "6", label: "Postgrad" },
] as const;

/** Skill proficiency levels for teaching and learning entries. */
export const PROFICIENCY_OPTIONS: readonly SelectOption<SkillProficiency>[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
] as const;

/** Quick-pick skill suggestions for onboarding step 3. */
export const QUICK_SKILLS = [
  "Python",
  "JavaScript",
  "Data Structures",
  "Calculus",
  "Linear Algebra",
  "English Writing",
  "Public Speaking",
  "Physics",
  "UI Design",
  "Statistics",
] as const;

/** Indian states, union territories, and international option for address forms. */
export const STATE_OPTIONS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other / International",
] as const;
