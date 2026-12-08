"use server";

/**
 * Profile editing, banner theme customization, and avatar upload Server Actions.
 */

import { revalidatePath } from "next/cache";

import { isValidBannerTheme, type BannerThemeId } from "@/lib/profile/banners";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  getImageExtension,
  MAX_IMAGE_UPLOAD_BYTES,
  type SupportedImageExtension,
} from "@/lib/validation/common";
import {
  validateCollegeDetails,
  validatePersonalDetails,
  type OnboardingFieldErrors,
} from "@/lib/validation/onboarding";
import {
  getAuthenticatedContext,
  requireAuthenticatedContext,
} from "@/services/auth-context";
import {
  readCollegeDetailsForm,
  readPersonalDetailsForm,
  revalidateProfileRoutes,
  uploadStorageImage,
} from "@/services/profile";

export interface ProfileUpdateState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: OnboardingFieldErrors;
}

export interface AvatarActionResult {
  status: "success" | "error";
  message?: string;
  avatarUrl?: string | null;
}

function validateAvatarFile(
  rawFile: FormDataEntryValue | null
):
  | { valid: true; file: File; extension: SupportedImageExtension }
  | { valid: false; message: string } {
  const file = rawFile instanceof File ? rawFile : null;
  if (!file || file.size === 0) {
    return { valid: false, message: "Please select an image to upload." };
  }

  const extension = getImageExtension(file.type);
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type) || !extension) {
    return {
      valid: false,
      message: "Profile photo must be a JPG, PNG, or WebP image.",
    };
  }

  if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
    return {
      valid: false,
      message: "Profile photo must be 5 MB or smaller.",
    };
  }

  return { valid: true, file, extension };
}

/**
 * Validates and persists personal + academic profile updates for the authenticated student.
 */
export async function updateProfileAction(
  _prevState: ProfileUpdateState,
  formData: FormData
): Promise<ProfileUpdateState> {
  const personal = validatePersonalDetails(readPersonalDetailsForm(formData));
  const college = validateCollegeDetails(readCollegeDetailsForm(formData));

  if (!personal.success || !college.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields before saving.",
      fieldErrors: {
        ...(personal.success ? {} : personal.fieldErrors),
        ...(college.success ? {} : college.fieldErrors),
      },
    };
  }

  const { supabase, user } = await requireAuthenticatedContext("/profile");
  const { data: p } = personal;
  const { data: c } = college;

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: p.firstName,
      last_name: p.lastName,
      full_name: `${p.firstName} ${p.lastName}`.trim(),
      gender: p.gender,
      date_of_birth: p.dateOfBirth,
      phone: p.phone,
      street_address: p.streetAddress,
      city: p.city,
      state: p.state,
      postal_code: p.postalCode,
      address: p.formattedAddress,
      campus_name: c.campusName,
      department: c.department,
      year_of_study: c.yearOfStudy,
      student_id: c.studentId,
      bio: c.bio,
    })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message: "Could not save profile changes. Please try again.",
    };
  }

  revalidateProfileRoutes();
  return {
    status: "success",
    message: "Your profile changes have been saved.",
  };
}

/**
 * Persists the user's selected pastel profile banner theme.
 */
export async function updateBannerThemeAction(
  theme: BannerThemeId
): Promise<{ status: "ok" | "error" }> {
  if (!isValidBannerTheme(theme)) {
    return { status: "error" };
  }

  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error" };
  }

  const { error } = await auth.supabase
    .from("profiles")
    .update({ banner_theme: theme })
    .eq("id", auth.user.id);

  if (error) {
    return { status: "error" };
  }

  revalidatePath("/profile");
  return { status: "ok" };
}

/**
 * Validates and uploads a cropped profile avatar to Supabase Storage and updates `avatar_url`.
 */
export async function uploadAvatarAction(
  formData: FormData
): Promise<AvatarActionResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Please log in to update your photo." };
  }

  const fileCheck = validateAvatarFile(formData.get("avatar"));
  if (!fileCheck.valid) {
    return { status: "error", message: fileCheck.message };
  }

  const objectPath = `${auth.user.id}/avatar.${fileCheck.extension}`;
  const upload = await uploadStorageImage(
    auth.supabase,
    "avatars",
    objectPath,
    fileCheck.file
  );

  if (upload.hasError) {
    return {
      status: "error",
      message:
        "Upload failed. Make sure migration 0008_profile_avatars.sql has been run in Supabase SQL Editor.",
    };
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from("avatars").getPublicUrl(objectPath);
  const versionedUrl = `${publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await auth.supabase
    .from("profiles")
    .update({ avatar_url: versionedUrl })
    .eq("id", auth.user.id);

  if (updateError) {
    return {
      status: "error",
      message:
        "Uploaded photo, but could not save to profile. Make sure migration 0008_profile_avatars.sql has been applied.",
    };
  }

  revalidateProfileRoutes();
  return {
    status: "success",
    message: "Profile photo updated!",
    avatarUrl: versionedUrl,
  };
}

/**
 * Deletes the authenticated user's stored avatar files and clears `avatar_url`.
 */
export async function removeAvatarAction(): Promise<AvatarActionResult> {
  const auth = await getAuthenticatedContext();
  if (!auth) {
    return { status: "error", message: "Authentication required." };
  }

  await auth.supabase.storage
    .from("avatars")
    .remove([
      `${auth.user.id}/avatar.webp`,
      `${auth.user.id}/avatar.png`,
      `${auth.user.id}/avatar.jpg`,
    ]);

  const { error } = await auth.supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", auth.user.id);

  if (error) {
    return { status: "error", message: "Could not remove profile photo." };
  }

  revalidateProfileRoutes();
  return {
    status: "success",
    message: "Profile photo removed.",
    avatarUrl: null,
  };
}
