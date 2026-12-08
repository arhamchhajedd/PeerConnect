"use client";

/**
 * Personal and college fieldset sections for the `/profile` details form.
 */

import type { ReactElement } from "react";

import type { ProfileUpdateState } from "@/app/profile/actions";
import { GenderPillGroup } from "@/components/profile/gender-pill-group";
import { InputField } from "@/components/ui/input";
import { StickerSelect } from "@/components/ui/select";
import { STATE_OPTIONS } from "@/lib/profile/constants";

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

      <GenderPillGroup
        value={values.gender}
        disabled={isSaving}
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
