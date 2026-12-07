"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { isValidBannerTheme, type BannerThemeId } from "@/lib/profile/banners";
import { createClient } from "@/lib/supabase/server";
import {
  ALLOWED_ID_CARD_MIME_TYPES,
  MAX_ID_CARD_BYTES,
  validateCollegeDetails,
  validatePersonalDetails,
  type OnboardingFieldErrors,
} from "@/lib/validation/onboarding";

export interface ProfileUpdateState {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: OnboardingFieldErrors;
}

export async function updateProfileAction(
  _prevState: ProfileUpdateState,
  formData: FormData
): Promise<ProfileUpdateState> {
  const personal = validatePersonalDetails({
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

  const college = validateCollegeDetails({
    campusName: formData.get("campusName"),
    department: formData.get("department"),
    yearOfStudy: formData.get("yearOfStudy"),
    studentId: formData.get("studentId"),
    bio: formData.get("bio"),
  });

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

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/profile");
  }

  const fullName = `${personal.data.firstName} ${personal.data.lastName}`.trim();

  const { error } = await supabase
    .from("profiles")
    .update({
      first_name: personal.data.firstName,
      last_name: personal.data.lastName,
      full_name: fullName,
      gender: personal.data.gender,
      date_of_birth: personal.data.dateOfBirth,
      phone: personal.data.phone,
      street_address: personal.data.streetAddress,
      city: personal.data.city,
      state: personal.data.state,
      postal_code: personal.data.postalCode,
      address: personal.data.formattedAddress,
      campus_name: college.data.campusName,
      department: college.data.department,
      year_of_study: college.data.yearOfStudy,
      student_id: college.data.studentId,
      bio: college.data.bio,
    })
    .eq("id", user.id);

  if (error) {
    return {
      status: "error",
      message: "Could not save profile changes. Please try again.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/swaps");
  revalidatePath("/messages");

  return {
    status: "success",
    message: "Your profile changes have been saved.",
  };
}

export async function updateBannerThemeAction(
  theme: BannerThemeId
): Promise<{ status: "ok" | "error" }> {
  if (!isValidBannerTheme(theme)) {
    return { status: "error" };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ banner_theme: theme })
    .eq("id", user.id);

  if (error) {
    // Gracefully ignore if migration 0006 hasn't been applied yet
    return { status: "error" };
  }

  revalidatePath("/profile");
  return { status: "ok" };
}

export interface AvatarActionResult {
  status: "success" | "error";
  message?: string;
  avatarUrl?: string | null;
}

export async function uploadAvatarAction(
  formData: FormData
): Promise<AvatarActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Please log in to update your photo." };
  }

  const rawFile = formData.get("avatar");
  const file = rawFile instanceof File ? rawFile : null;

  if (!file || file.size === 0) {
    return { status: "error", message: "Please select an image to upload." };
  }

  if (!ALLOWED_ID_CARD_MIME_TYPES.has(file.type)) {
    return {
      status: "error",
      message: "Profile photo must be a JPG, PNG, or WebP image.",
    };
  }

  if (file.size > MAX_ID_CARD_BYTES) {
    return {
      status: "error",
      message: "Profile photo must be 5 MB or smaller.",
    };
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : "jpg";
  const objectPath = `${user.id}/avatar.${ext}`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(objectPath, arrayBuffer, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return {
      status: "error",
      message:
        "Upload failed. Make sure migration 0008_profile_avatars.sql has been run in Supabase SQL Editor.",
    };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("avatars").getPublicUrl(objectPath);

  const versionedUrl = `${publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await supabase
    .from("profiles")
    .update({ avatar_url: versionedUrl })
    .eq("id", user.id);

  if (updateError) {
    return {
      status: "error",
      message:
        "Uploaded photo, but could not save to profile. Make sure migration 0008_profile_avatars.sql has been applied.",
    };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/swaps");
  revalidatePath("/messages");

  return {
    status: "success",
    message: "Profile photo updated!",
    avatarUrl: versionedUrl,
  };
}

export async function removeAvatarAction(): Promise<AvatarActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "error", message: "Authentication required." };
  }

  // Clean up any existing avatar files in the user's folder
  await supabase.storage
    .from("avatars")
    .remove([
      `${user.id}/avatar.webp`,
      `${user.id}/avatar.png`,
      `${user.id}/avatar.jpg`,
    ]);

  const { error } = await supabase
    .from("profiles")
    .update({ avatar_url: null })
    .eq("id", user.id);

  if (error) {
    return { status: "error", message: "Could not remove profile photo." };
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/swaps");
  revalidatePath("/messages");

  return {
    status: "success",
    message: "Profile photo removed.",
    avatarUrl: null,
  };
}
