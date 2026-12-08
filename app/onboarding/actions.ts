"use server";

/**
 * Onboarding and skill-management Server Actions.
 */

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { inferSkillCategory, isValidSkillCategory } from "@/lib/skills/categories";
import {
  validateCollegeDetails,
  validateIdCardFile,
  validatePersonalDetails,
  validateSkillInput,
  type OnboardingFieldErrors,
} from "@/lib/validation/onboarding";
import { requireAuthenticatedContext } from "@/services/auth-context";
import {
  readCollegeDetailsForm,
  readPersonalDetailsForm,
  uploadStudentIdCard,
} from "@/services/profile";
import type { UserSkill } from "@/types/database";

const STEP_COLLEGE = 2;
const STEP_SKILLS = 3;
const PG_UNIQUE_VIOLATION = "23505";

export interface OnboardingActionState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: OnboardingFieldErrors;
  nextStep?: number;
  idCardPhotoPath?: string | null;
}

export interface SkillMutationResult {
  status: "error" | "success";
  message?: string;
  fieldErrors?: OnboardingFieldErrors;
  skill?: UserSkill;
}

function revalidateSkillViews(): void {
  revalidatePath("/onboarding");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
}

/**
 * Validates and saves Step 1 personal details, advancing onboarding to Step 2.
 */
export async function savePersonalDetailsAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const validation = validatePersonalDetails(readPersonalDetailsForm(formData));
  if (!validation.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const { supabase, user } = await requireAuthenticatedContext("/onboarding");
  if (!user.email) {
    redirect("/login?next=/onboarding");
  }

  const { data } = validation;
  const fullName = `${data.firstName} ${data.lastName}`.trim();

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email.toLowerCase(),
      first_name: data.firstName,
      last_name: data.lastName,
      full_name: fullName,
      gender: data.gender,
      date_of_birth: data.dateOfBirth,
      phone: data.phone,
      street_address: data.streetAddress,
      city: data.city,
      state: data.state,
      postal_code: data.postalCode,
      address: data.formattedAddress,
      onboarding_step: STEP_COLLEGE,
    },
    { onConflict: "id" }
  );

  if (error) {
    return {
      status: "error",
      message:
        "Could not save personal details. Make sure migration 0003_structured_address_dob_and_id_card.sql has been applied.",
    };
  }

  revalidatePath("/onboarding");
  return { status: "success", nextStep: STEP_COLLEGE };
}

/**
 * Validates Step 2 college details, uploads private student ID photo if provided,
 * and advances onboarding to Step 3.
 */
export async function saveCollegeDetailsAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const validation = validateCollegeDetails(readCollegeDetailsForm(formData));
  const { supabase, user } = await requireAuthenticatedContext("/onboarding");

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id_card_photo_path")
    .eq("id", user.id)
    .maybeSingle();

  const rawFile = formData.get("idCardPhoto");
  const file = rawFile instanceof File ? rawFile : null;
  const existingPath = existingProfile?.id_card_photo_path ?? null;
  const fileCheck = validateIdCardFile(file, Boolean(existingPath));

  if (!validation.success || !fileCheck.valid) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: {
        ...(validation.success ? {} : validation.fieldErrors),
        ...(!fileCheck.valid ? { idCardPhoto: fileCheck.error } : {}),
      },
    };
  }

  const uploaded = await uploadStudentIdCard(
    supabase,
    user.id,
    file,
    fileCheck.extension,
    existingPath
  );
  if (!uploaded.ok) {
    return {
      status: "error",
      message:
        "Could not upload your college ID card photo. Make sure migration 0003_structured_address_dob_and_id_card.sql has been run.",
      fieldErrors: {
        idCardPhoto:
          "Upload failed. Please try a JPG, PNG, or WebP under 5 MB.",
      },
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      campus_name: validation.data.campusName,
      department: validation.data.department,
      year_of_study: validation.data.yearOfStudy,
      student_id: validation.data.studentId,
      id_card_photo_path: uploaded.path,
      bio: validation.data.bio,
      onboarding_step: STEP_SKILLS,
    })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message: "Could not save college details. Please try again.",
    };
  }

  revalidatePath("/onboarding");
  return {
    status: "success",
    nextStep: STEP_SKILLS,
    idCardPhotoPath: uploaded.path,
  };
}

/**
 * Adds a validated teach or learn skill for the authenticated student.
 */
export async function addSkillAction(input: {
  skillName: string;
  skillType: string;
  proficiency: string;
  category?: string;
}): Promise<SkillMutationResult> {
  const validation = validateSkillInput(input);
  if (!validation.success) {
    return {
      status: "error",
      message: "Please check the skill details.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const { supabase, user } = await requireAuthenticatedContext("/onboarding");
  const resolvedCategory =
    input.category && isValidSkillCategory(input.category)
      ? input.category
      : inferSkillCategory(validation.data.skillName);

  const { data, error } = await supabase
    .from("user_skills")
    .insert({
      user_id: user.id,
      skill_name: validation.data.skillName,
      category: resolvedCategory,
      skill_type: validation.data.skillType,
      proficiency: validation.data.proficiency,
    })
    .select(
      "id, user_id, skill_name, category, skill_type, proficiency, created_at"
    )
    .single();

  if (error) {
    const message =
      error.code === PG_UNIQUE_VIOLATION
        ? "You already added that skill under this category."
        : "Could not add skill right now. Please try again.";
    return { status: "error", message };
  }

  revalidateSkillViews();
  return { status: "success", skill: data };
}

/**
 * Removes a skill owned by the authenticated student.
 */
export async function removeSkillAction(
  skillId: string
): Promise<{ status: "error" | "success"; message?: string }> {
  const trimmedId = skillId.trim();
  if (!trimmedId) {
    return { status: "error", message: "Invalid skill ID." };
  }

  const { supabase, user } = await requireAuthenticatedContext("/onboarding");
  const { error } = await supabase
    .from("user_skills")
    .delete()
    .eq("id", trimmedId)
    .eq("user_id", user.id);

  if (error) {
    return { status: "error", message: "Could not remove skill." };
  }

  revalidateSkillViews();
  return { status: "success" };
}

/**
 * Verifies the student has at least one teach and one learn skill, marks onboarding
 * complete, and redirects to `/dashboard`.
 */
export async function completeOnboardingAction(): Promise<OnboardingActionState> {
  const { supabase, user } = await requireAuthenticatedContext("/onboarding");
  const { data: skills, error: skillsError } = await supabase
    .from("user_skills")
    .select("skill_type")
    .eq("user_id", user.id);

  if (skillsError) {
    return {
      status: "error",
      message: "Could not verify your skills. Please try again.",
    };
  }

  const rows = skills ?? [];
  const hasTeach = rows.some((skill) => skill.skill_type === "teach");
  const hasLearn = rows.some((skill) => skill.skill_type === "learn");

  if (!hasTeach || !hasLearn) {
    return {
      status: "error",
      message:
        "Add at least one skill you can teach and one skill you want to learn before finishing.",
    };
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ onboarding_completed: true, onboarding_step: STEP_SKILLS })
    .eq("id", user.id);

  if (updateError) {
    return {
      status: "error",
      message: "Could not finalize onboarding. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}
