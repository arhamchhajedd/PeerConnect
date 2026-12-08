"use client";

/**
 * Onboarding Step 1: Personal details, gender, date of birth, phone, and address.
 */

import { ArrowRight, UserRound } from "lucide-react";
import type { ReactElement } from "react";

import type { OnboardingActionState } from "@/app/onboarding/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { StickerSelect } from "@/components/ui/select";
import { GENDER_OPTIONS, STATE_OPTIONS } from "@/lib/profile/constants";

export interface PersonalStepValues {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  phone: string;
  streetAddress: string;
  city: string;
  stateRegion: string;
  postalCode: string;
}

export interface PersonalDetailsStepProps {
  values: PersonalStepValues;
  state: OnboardingActionState;
  isSaving: boolean;
  formAction: (formData: FormData) => void;
  onChange: <K extends keyof PersonalStepValues>(
    field: K,
    value: PersonalStepValues[K]
  ) => void;
}

function GenderSelector({
  value,
  disabled,
  error,
  onSelect,
}: {
  value: string;
  disabled: boolean;
  error?: string;
  onSelect: (gender: string) => void;
}): ReactElement {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        Gender
      </legend>
      <input type="hidden" name="gender" value={value} />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {GENDER_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => onSelect(option.value)}
              className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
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

function AddressFieldsGroup({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: PersonalStepValues;
  isSaving: boolean;
  fieldErrors?: OnboardingActionState["fieldErrors"];
  onChange: PersonalDetailsStepProps["onChange"];
}): ReactElement {
  return (
    <div className="space-y-5 border-t-2 border-ink/10 pt-6">
      <div>
        <h2 className="text-sm font-extrabold uppercase tracking-[0.06em] text-ink">
          Address details
        </h2>
        <p className="mt-0.5 text-xs font-medium text-muted-foreground">
          Your hostel, dorm, or local campus address.
        </p>
      </div>

      <InputField
        id="onboarding-street-address" name="streetAddress" type="text"
        label="Street address / Hostel & Room" autoComplete="street-address"
        placeholder="e.g. Block B, Room 204, University Road"
        value={values.streetAddress}
        onChange={(e) => onChange("streetAddress", e.target.value)}
        required disabled={isSaving} error={fieldErrors?.streetAddress}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <InputField
          id="onboarding-city" name="city" type="text" label="City"
          autoComplete="address-level2" placeholder="e.g. Pune"
          value={values.city} onChange={(e) => onChange("city", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.city}
        />
        <StickerSelect
          id="onboarding-state" name="state" label="State"
          placeholder="Select state" options={STATE_OPTIONS}
          value={values.stateRegion}
          onChange={(val) => onChange("stateRegion", val)}
          disabled={isSaving} error={fieldErrors?.state}
        />
        <InputField
          id="onboarding-postal-code" name="postalCode" type="text"
          label="Postal / ZIP code" autoComplete="postal-code"
          placeholder="e.g. 411001" value={values.postalCode}
          onChange={(e) => onChange("postalCode", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.postalCode}
        />
      </div>
    </div>
  );
}

function IdentityFieldsGroup({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: PersonalStepValues;
  isSaving: boolean;
  fieldErrors?: OnboardingActionState["fieldErrors"];
  onChange: PersonalDetailsStepProps["onChange"];
}): ReactElement {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          id="onboarding-first-name" name="firstName" type="text"
          label="First name" autoComplete="given-name" placeholder="Aarav"
          value={values.firstName}
          onChange={(e) => onChange("firstName", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.firstName}
        />
        <InputField
          id="onboarding-last-name" name="lastName" type="text"
          label="Last name" autoComplete="family-name" placeholder="Sharma"
          value={values.lastName}
          onChange={(e) => onChange("lastName", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.lastName}
        />
      </div>

      <GenderSelector
        value={values.gender}
        disabled={isSaving}
        error={fieldErrors?.gender}
        onSelect={(val) => onChange("gender", val)}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <InputField
          id="onboarding-dob" name="dateOfBirth" type="date"
          label="Date of birth" autoComplete="bday" value={values.dateOfBirth}
          onChange={(e) => onChange("dateOfBirth", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.dateOfBirth}
        />
        <InputField
          id="onboarding-phone" name="phone" type="tel" label="Phone number"
          autoComplete="tel" placeholder="+91 98765 43210" value={values.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          required disabled={isSaving} error={fieldErrors?.phone}
        />
      </div>
    </>
  );
}

/**
 * Renders Step 1 of the onboarding wizard.
 */
export function PersonalDetailsStep({
  values,
  state,
  isSaving,
  formAction,
  onChange,
}: PersonalDetailsStepProps): ReactElement {
  return (
    <section aria-labelledby="step-1-heading">
      <div className="mb-9 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-coral px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[2px_2px_0_#141414]">
          <UserRound className="h-3.5 w-3.5 stroke-[2.5]" />
          Step 01 of 03
        </span>
        <h1
          id="step-1-heading"
          className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[42px]"
        >
          Personal details
        </h1>
        <p className="max-w-xl text-base font-medium text-muted-foreground">
          Tell us who you are and where you&apos;re based on campus.
        </p>
      </div>

      <form action={formAction} noValidate className="space-y-7">
        {state.status === "error" && state.message ? (
          <div
            role="alert"
            className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
          >
            {state.message}
          </div>
        ) : null}

        <IdentityFieldsGroup
          values={values}
          isSaving={isSaving}
          fieldErrors={state.fieldErrors}
          onChange={onChange}
        />
        <AddressFieldsGroup
          values={values}
          isSaving={isSaving}
          fieldErrors={state.fieldErrors}
          onChange={onChange}
        />

        <div className="flex justify-end border-t-2 border-ink/10 pt-6">
          <Button
            type="submit"
            size="lg"
            isLoading={isSaving}
            loadingText="Saving..."
            className="w-full sm:w-auto sm:min-w-[240px]"
          >
            <span>Continue to college</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </Button>
        </div>
      </form>
    </section>
  );
}
