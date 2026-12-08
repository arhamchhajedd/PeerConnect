/**
 * Profile and onboarding form parsing, storage upload, and cache revalidation helpers.
 */

import { revalidatePath } from "next/cache";

import type { ServerSupabaseClient } from "@/services/auth-context";

/** Extracts personal-details fields from a submitted `FormData` payload. */
export function readPersonalDetailsForm(
  formData: FormData
): Record<
  | "firstName"
  | "lastName"
  | "gender"
  | "dateOfBirth"
  | "phone"
  | "streetAddress"
  | "city"
  | "state"
  | "postalCode",
  FormDataEntryValue | null
> {
  return {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    gender: formData.get("gender"),
    dateOfBirth: formData.get("dateOfBirth"),
    phone: formData.get("phone"),
    streetAddress: formData.get("streetAddress"),
    city: formData.get("city"),
    state: formData.get("state"),
    postalCode: formData.get("postalCode"),
  };
}

/** Extracts college-details fields from a submitted `FormData` payload. */
export function readCollegeDetailsForm(
  formData: FormData
): Record<
  "campusName" | "department" | "yearOfStudy" | "studentId" | "bio",
  FormDataEntryValue | null
> {
  return {
    campusName: formData.get("campusName"),
    department: formData.get("department"),
    yearOfStudy: formData.get("yearOfStudy"),
    studentId: formData.get("studentId"),
    bio: formData.get("bio"),
  };
}

/** Uploads an image file to a Supabase Storage bucket with upsert enabled. */
export async function uploadStorageImage(
  supabase: ServerSupabaseClient,
  bucket: "avatars" | "student-id-cards",
  objectPath: string,
  file: File
): Promise<{ hasError: boolean }> {
  const arrayBuffer = await file.arrayBuffer();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(objectPath, arrayBuffer, {
      contentType: file.type,
      upsert: true,
    });

  return { hasError: Boolean(error) };
}

/** Uploads a student ID card image when provided, returning the resulting storage path or error. */
export async function uploadStudentIdCard(input: {
  supabase: ServerSupabaseClient;
  userId: string;
  file: File | null;
  extension: "jpg" | "png" | "webp" | undefined;
  existingPath: string | null;
}): Promise<{ ok: true; path: string | null } | { ok: false }> {
  const { supabase, userId, file, extension, existingPath } = input;
  if (!file || file.size === 0 || !extension) {
    return { ok: true, path: existingPath };
  }

  const objectPath = `${userId}/id-card.${extension}`;
  const upload = await uploadStorageImage(
    supabase,
    "student-id-cards",
    objectPath,
    file
  );

  return upload.hasError ? { ok: false } : { ok: true, path: objectPath };
}

/** Revalidates all authenticated routes that display profile identity or skills. */
export function revalidateProfileRoutes(): void {
  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/swaps");
  revalidatePath("/messages");
}
