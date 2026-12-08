"use client";

/**
 * Editable personal and academic details form rendered under the Details tab of `/profile`.
 */

import { CheckCircle2 } from "lucide-react";
import type { ReactElement } from "react";

import type { ProfileUpdateState } from "@/app/profile/actions";
import {
  PersonalFieldsSection,
  type ProfileFieldChangeHandler,
  type ProfileFormValues,
} from "@/components/profile/profile-details-sections";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { YEAR_OPTIONS } from "@/lib/profile/constants";
import type { Profile } from "@/types/database";

const MAX_BIO_LENGTH = 500;

function str(value: string | null | undefined): string {
  return value ?? "";
}

/**
 * Maps a persisted profile row into controlled form values.
 */
export function buildInitialFormValues(profile: Profile): ProfileFormValues {
  return {
    firstName: str(profile.first_name),
    lastName: str(profile.last_name),
    gender: str(profile.gender),
    dateOfBirth: str(profile.date_of_birth),
    phone: str(profile.phone),
    streetAddress: str(profile.street_address),
    city: str(profile.city),
    stateRegion: str(profile.state),
    postalCode: str(profile.postal_code),
    campusName: str(profile.campus_name),
    department: str(profile.department),
    yearOfStudy: profile.year_of_study ? String(profile.year_of_study) : "",
    studentId: str(profile.student_id),
    bio: str(profile.bio),
  };
}

export type { ProfileFormValues };

export interface ProfileDetailsFormProps {
  values: ProfileFormValues;
  state: ProfileUpdateState;
  isSaving: boolean;
  formAction: (formData: FormData) => void;
  onChange: ProfileFieldChangeHandler;
}

/**
 * Renders the academic/college fields section for the profile edit form.
 */
function CollegeFieldsSection({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: ProfileFormValues;
  isSaving: boolean;
  fieldErrors?: ProfileUpdateState["fieldErrors"];
  onChange: ProfileFieldChangeHandler;
}): ReactElement {
  return (
    <div className="space-y-4 border-t-2 border-ink/10 pt-6">
      <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-ink">
        College details
      </h2>

      <InputField
        id="profile-campus-name"
        name="campusName"
        type="text"
        label="College or university"
        autoComplete="off"
        placeholder="Enter your college or university"
        value={values.campusName}
        onChange={(e) => onChange("campusName", e.target.value)}
        required
        disabled={isSaving}
        error={fieldErrors?.campusName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-department"
          name="department"
          type="text"
          label="Department / Major"
          autoComplete="off"
          placeholder="Enter your branch or major"
          value={values.department}
          onChange={(e) => onChange("department", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.department}
        />
        <InputField
          id="profile-student-id"
          name="studentId"
          type="text"
          label="Student ID (optional)"
          autoComplete="off"
          placeholder="Enter your roll or ID number"
          value={values.studentId}
          onChange={(e) => onChange("studentId", e.target.value)}
          disabled={isSaving}
          error={fieldErrors?.studentId}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
          Year of study
        </legend>
        <input type="hidden" name="yearOfStudy" value={values.yearOfStudy} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
          {YEAR_OPTIONS.map((option) => {
            const isSelected = values.yearOfStudy === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isSelected}
                disabled={isSaving}
                onClick={() => onChange("yearOfStudy", option.value)}
                className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
                  isSelected ? "bg-lavender text-ink" : "bg-surface text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {fieldErrors?.yearOfStudy ? (
          <p role="alert" className="text-xs font-bold text-coral">
            {fieldErrors.yearOfStudy}
          </p>
        ) : null}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="profile-bio"
            className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
          >
            Bio
          </label>
          <span className="font-mono text-xs font-bold text-muted-foreground">
            {values.bio.length}/{MAX_BIO_LENGTH}
          </span>
        </div>
        <textarea
          id="profile-bio"
          name="bio"
          rows={3}
          maxLength={MAX_BIO_LENGTH}
          placeholder="Share a short intro about your strengths and what you want to learn"
          value={values.bio}
          onChange={(e) => onChange("bio", e.target.value)}
          disabled={isSaving}
          className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/45 focus:shadow-[3px_3px_0_#141414]"
        />
      </div>
    </div>
  );
}

/**
 * Renders the full personal & college profile edit form.
 */
export function ProfileDetailsForm({
  values,
  state,
  isSaving,
  formAction,
  onChange,
}: ProfileDetailsFormProps): ReactElement {
  return (
    <form action={formAction} noValidate className="space-y-7">
      {state.status === "success" && state.message ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-4 py-3 text-sm font-extrabold text-ink"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[2.5]" />
          <span>{state.message}</span>
        </div>
      ) : null}

      {state.status === "error" && state.message ? (
        <div
          role="alert"
          className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
        >
          {state.message}
        </div>
      ) : null}

      <PersonalFieldsSection
        values={values}
        isSaving={isSaving}
        fieldErrors={state.fieldErrors}
        onChange={onChange}
      />
      <CollegeFieldsSection
        values={values}
        isSaving={isSaving}
        fieldErrors={state.fieldErrors}
        onChange={onChange}
      />

      <div className="flex justify-end border-t-2 border-ink/10 pt-5">
        <Button
          type="submit"
          size="lg"
          isLoading={isSaving}
          loadingText="Saving changes..."
          className="w-full sm:w-auto sm:min-w-[200px]"
        >
          Save profile changes
        </Button>
      </div>
    </form>
  );
}
