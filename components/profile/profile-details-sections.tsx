"use client";

/**
 * Personal and college fieldset sections for the `/profile` details form.
 */

import type { ReactElement } from "react";

import type { ProfileUpdateState } from "@/app/profile/actions";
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

export type ProfileFieldChangeHandler = <K extends keyof ProfileFormValues>(
  field: K,
  value: ProfileFormValues[K]
) => void;

function GenderPillFieldset({
  gender,
  isSaving,
  error,
  onSelect,
}: {
  gender: string;
  isSaving: boolean;
  error?: string;
  onSelect: (value: string) => void;
}): ReactElement {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        Gender
      </legend>
      <input type="hidden" name="gender" value={gender} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {GENDER_OPTIONS.map((option) => {
          const isSelected = gender === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={isSaving}
              onClick={() => onSelect(option.value)}
              className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer ${
                isSelected ? "bg-lavender text-ink" : "bg-surface text-ink"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function PersonalFieldsSection({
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
    <div className="space-y-4">
      <h2 className="text-sm font-extrabold uppercase tracking-[0.08em] text-ink">
        Personal details
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-first-name"
          name="firstName"
          type="text"
          label="First name"
          placeholder="First name"
          value={values.firstName}
          onChange={(e) => onChange("firstName", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.firstName}
        />
        <InputField
          id="profile-last-name"
          name="lastName"
          type="text"
          label="Last name"
          placeholder="Last name"
          value={values.lastName}
          onChange={(e) => onChange("lastName", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.lastName}
        />
      </div>

      <GenderPillFieldset
        gender={values.gender}
        isSaving={isSaving}
        error={fieldErrors?.gender}
        onSelect={(val) => onChange("gender", val)}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="profile-dob"
          name="dateOfBirth"
          type="date"
          label="Date of birth"
          value={values.dateOfBirth}
          onChange={(e) => onChange("dateOfBirth", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.dateOfBirth}
        />
        <InputField
          id="profile-phone"
          name="phone"
          type="tel"
          label="Phone number"
          placeholder="+91 98765 43210"
          value={values.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.phone}
        />
      </div>

      <InputField
        id="profile-street-address"
        name="streetAddress"
        type="text"
        label="Street address"
        placeholder="Hostel / Street address"
        value={values.streetAddress}
        onChange={(e) => onChange("streetAddress", e.target.value)}
        required
        disabled={isSaving}
        error={fieldErrors?.streetAddress}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <InputField
          id="profile-city"
          name="city"
          type="text"
          label="City"
          placeholder="City"
          value={values.city}
          onChange={(e) => onChange("city", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.city}
        />
        <StickerSelect
          id="profile-state"
          name="state"
          label="State"
          placeholder="Select state"
          options={STATE_OPTIONS}
          value={values.stateRegion}
          onChange={(val) => onChange("stateRegion", val)}
          disabled={isSaving}
          error={fieldErrors?.state}
        />
        <InputField
          id="profile-postal-code"
          name="postalCode"
          type="text"
          label="Postal / ZIP code"
          placeholder="Postal code"
          value={values.postalCode}
          onChange={(e) => onChange("postalCode", e.target.value)}
          required
          disabled={isSaving}
          error={fieldErrors?.postalCode}
        />
      </div>
    </div>
  );
}

export function CollegeFieldsSection({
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
