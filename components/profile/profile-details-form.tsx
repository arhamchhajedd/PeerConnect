"use client";

/**
 * Editable personal and academic details form rendered under the Details tab of `/profile`.
 */

import { CheckCircle2 } from "lucide-react";
import type { ReactElement } from "react";

import type { ProfileUpdateState } from "@/app/profile/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { StickerSelect } from "@/components/ui/select";
import {
  GENDER_OPTIONS,
  STATE_OPTIONS,
  YEAR_OPTIONS,
} from "@/lib/profile/constants";

const MAX_BIO_LENGTH = 500;

export interface ProfileFormValues {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  streetAddress: string;
  city: string;
  stateRegion: string;
  postalCode: string;
  campusName: string;
  department: string;
  yearOfStudy: string;
  studentId: string;
  bio: string;
}

export interface ProfileDetailsFormProps {
  values: ProfileFormValues;
  state: ProfileUpdateState;
  isSaving: boolean;
  formAction: (formData: FormData) => void;
  onChange: <K extends keyof ProfileFormValues>(
    field: K,
    value: ProfileFormValues[K]
  ) => void;
}

function PersonalFieldsSection({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: ProfileFormValues;
  isSaving: boolean;
  fieldErrors?: ProfileUpdateState["fieldErrors"];
  onChange: ProfileDetailsFormProps["onChange"];
}): ReactElement {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-ink">
        Personal details
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-first-name" name="firstName" type="text" label="First name"
          placeholder="First name" value={values.firstName}
          onChange={(e) => onChange("firstName", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.firstName}
        />
        <InputField
          id="profile-last-name" name="lastName" type="text" label="Last name"
          placeholder="Last name" value={values.lastName}
          onChange={(e) => onChange("lastName", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.lastName}
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
          Gender
        </legend>
        <input type="hidden" name="gender" value={values.gender} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GENDER_OPTIONS.map((option) => {
            const isSelected = values.gender === option.value;
            return (
              <button
                key={option.value} type="button" aria-pressed={isSelected}
                disabled={isSaving} onClick={() => onChange("gender", option.value)}
                className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer ${
                  isSelected ? "bg-lavender text-ink" : "bg-surface text-ink"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {fieldErrors?.gender ? (
          <p role="alert" className="text-xs font-bold text-coral">
            {fieldErrors.gender}
          </p>
        ) : null}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-dob" name="dateOfBirth" type="date" label="Date of birth"
          value={values.dateOfBirth}
          onChange={(e) => onChange("dateOfBirth", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.dateOfBirth}
        />
        <InputField
          id="profile-phone" name="phone" type="tel" label="Phone number"
          placeholder="+91 98765 43210" value={values.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.phone}
        />
      </div>

      <InputField
        id="profile-street-address" name="streetAddress" type="text"
        label="Street address" placeholder="Hostel / Street address"
        value={values.streetAddress}
        onChange={(e) => onChange("streetAddress", e.target.value)}
        required disabled={isSaving} error={fieldErrors?.streetAddress}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          id="profile-city" name="city" type="text" label="City"
          placeholder="City" value={values.city}
          onChange={(e) => onChange("city", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.city}
        />
        <StickerSelect
          id="profile-state" name="state" label="State"
          placeholder="Select state" options={STATE_OPTIONS}
          value={values.stateRegion}
          onChange={(val) => onChange("stateRegion", val)}
          disabled={isSaving} error={fieldErrors?.state}
        />
        <InputField
          id="profile-postal-code" name="postalCode" type="text"
          label="Postal / ZIP code" placeholder="Postal code"
          value={values.postalCode}
          onChange={(e) => onChange("postalCode", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.postalCode}
        />
      </div>
    </div>
  );
}

function CollegeFieldsSection({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: ProfileFormValues;
  isSaving: boolean;
  fieldErrors?: ProfileUpdateState["fieldErrors"];
  onChange: ProfileDetailsFormProps["onChange"];
}): ReactElement {
  return (
    <div className="space-y-4 border-t-2 border-ink/10 pt-6">
      <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-ink">
        College details
      </h2>

      <InputField
        id="profile-campus-name" name="campusName" type="text"
        label="College or university" autoComplete="off"
        placeholder="Enter your college or university" value={values.campusName}
        onChange={(e) => onChange("campusName", e.target.value)}
        required disabled={isSaving} error={fieldErrors?.campusName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-department" name="department" type="text"
          label="Department / Major" autoComplete="off"
          placeholder="Enter your branch or major" value={values.department}
          onChange={(e) => onChange("department", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.department}
        />
        <InputField
          id="profile-student-id" name="studentId" type="text"
          label="Student ID (optional)" autoComplete="off"
          placeholder="Enter your roll or ID number" value={values.studentId}
          onChange={(e) => onChange("studentId", e.target.value)}
          disabled={isSaving} error={fieldErrors?.studentId}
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
                key={option.value} type="button" aria-pressed={isSelected}
                disabled={isSaving} onClick={() => onChange("yearOfStudy", option.value)}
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
          id="profile-bio" name="bio" rows={3} maxLength={MAX_BIO_LENGTH}
          placeholder="Share a short intro about your strengths and what you want to learn"
          value={values.bio} onChange={(e) => onChange("bio", e.target.value)}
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
