"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { inferSkillCategory, isValidSkillCategory } from "@/lib/skills/categories";
import { createClient } from "@/lib/supabase/server";
import {
  validateCollegeDetails,
  validateIdCardFile,
  validatePersonalDetails,
  validateSkillInput,
  type OnboardingFieldErrors,
} from "@/lib/validation/onboarding";
import type { UserSkill } from "@/types/database";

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

export async function savePersonalDetailsAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const validation = validatePersonalDetails({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    gender: formData.get("gender"),
    dateOfBirth: formData.get("dateOfBirth"),
    phone: formData.get("phone"),
    streetAddress: formData.get("streetAddress"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
  });

  if (!validation.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: validation.fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email) {
    redirect("/login?next=/onboarding");
  }

  const fullName = `${validation.data.firstName} ${validation.data.lastName}`.trim();

  const { error } = await supabase.from("profiles").upsert(
    {
      id: user.id,
      email: user.email.toLowerCase(),
      first_name: validation.data.firstName,
      last_name: validation.data.lastName,
      full_name: fullName,
      gender: validation.data.gender,
      date_of_birth: validation.data.dateOfBirth,
      phone: validation.data.phone,
      street_address: validation.data.streetAddress,
      city: validation.data.city,
      state: validation.data.state,
      postal_code: validation.data.postalCode,
      address: validation.data.formattedAddress,
      onboarding_step: 2,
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
  return { status: "success", nextStep: 2 };
}

export async function saveCollegeDetailsAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const validation = validateCollegeDetails({
    campusName: formData.get("campusName"),
    department: formData.get("department"),
    yearOfStudy: formData.get("yearOfStudy"),
    studentId: formData.get("studentId"),
    bio: formData.get("bio"),
  });

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/onboarding");
  }

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id_card_photo_path")
    .eq("id", user.id)
    .maybeSingle();

  const rawFile = formData.get("idCardPhoto");
  const file = rawFile instanceof File ? rawFile : null;
  const hasExistingIdCard = Boolean(existingProfile?.id_card_photo_path);
  const fileCheck = validateIdCardFile(file, hasExistingIdCard);

  if (!validation.success || !fileCheck.valid) {
    const fieldErrors: OnboardingFieldErrors = {
      ...(validation.success ? {} : validation.fieldErrors),
      ...(!fileCheck.valid ? { idCardPhoto: fileCheck.error } : {}),
    };
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  let idCardPhotoPath = existingProfile?.id_card_photo_path ?? null;

  if (file && file.size > 0 && fileCheck.extension) {
    const objectPath = `${user.id}/id-card.${fileCheck.extension}`;
    const arrayBuffer = await file.arrayBuffer();
    const { error: uploadError } = await supabase.storage
      .from("student-id-cards")
      .upload(objectPath, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });

    if (uploadError) {
      return {
        status: "error",
        message:
          "Could not upload your college ID card photo. Make sure migration 0003_structured_address_dob_and_id_card.sql has been run.",
        fieldErrors: {
          idCardPhoto: "Upload failed. Please try a JPG, PNG, or WebP under 5 MB.",
        },
      };
    }

    idCardPhotoPath = objectPath;
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      campus_name: validation.data.campusName,
      department: validation.data.department,
      year_of_study: validation.data.yearOfStudy,
      student_id: validation.data.studentId,
      id_card_photo_path: idCardPhotoPath,
      bio: validation.data.bio,
      onboarding_step: 3,
    })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message: "Could not save college details. Please try again.",
    };
  }

  revalidatePath("/onboarding");
  return { status: "success", nextStep: 3, idCardPhotoPath };
}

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

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/onboarding");
  }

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
    if (error.code === "23505") {
      return {
        status: "error",
        message: "You already added that skill under this category.",
      };
    }
    return {
      status: "error",
      message: "Could not add skill right now. Please try again.",
    };
  }

  revalidatePath("/onboarding");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { status: "success", skill: data };
}

export async function removeSkillAction(
  skillId: string
): Promise<{ status: "error" | "success"; message?: string }> {
  const trimmedId = skillId.trim();
  if (!trimmedId) {
    return { status: "error", message: "Invalid skill ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/onboarding");
  }

  const { error } = await supabase
    .from("user_skills")
    .delete()
    .eq("id", trimmedId)
    .eq("user_id", user.id);

  if (error) {
    return { status: "error", message: "Could not remove skill." };
  }

  revalidatePath("/onboarding");
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  return { status: "success" };
}

export async function completeOnboardingAction(): Promise<OnboardingActionState> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/onboarding");
  }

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

  const hasTeach = (skills ?? []).some((s) => s.skill_type === "teach");
  const hasLearn = (skills ?? []).some((s) => s.skill_type === "learn");

  if (!hasTeach || !hasLearn) {
    return {
      status: "error",
      message:
        "Add at least one skill you can teach and one skill you want to learn before finishing.",
    };
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      onboarding_completed: true,
      onboarding_step: 3,
    })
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
