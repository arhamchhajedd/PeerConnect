"use client";

/**
 * Onboarding Step 2: College details, academic year, private student ID card upload, and bio.
 */

import { ArrowLeft, ArrowRight, GraduationCap } from "lucide-react";
import type { ChangeEvent, ReactElement } from "react";

import type { OnboardingActionState } from "@/app/onboarding/actions";
import { IdCardUploadField } from "@/components/onboarding/id-card-upload-field";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { YEAR_OPTIONS } from "@/lib/profile/constants";

const MAX_BIO_LENGTH = 500;

export interface CollegeStepValues {
  campusName: string;
  department: string;
  yearOfStudy: string;
  studentId: string;
  bio: string;
}

export interface CollegeDetailsStepProps {
  values: CollegeStepValues;
  savedIdCardPath: string | null;
  selectedFileName: string | null;
  idPreviewUrl: string | null;
  state: OnboardingActionState;
  isSaving: boolean;
  formAction: (formData: FormData) => void;
  onChange: <K extends keyof CollegeStepValues>(
    field: K,
    value: CollegeStepValues[K]
  ) => void;
  onIdCardChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBack: () => void;
}

function YearOfStudyFieldset({
  value,
  disabled,
  error,
  onSelect,
}: {
  value: string;
  disabled: boolean;
  error?: string;
  onSelect: (year: string) => void;
}): ReactElement {
  return (
    <fieldset className="space-y-2">
      <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
        Year of study
      </legend>
      <input type="hidden" name="yearOfStudy" value={value} />
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
        {YEAR_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => onSelect(option.value)}
              className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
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

function CollegeTextFields({
  values,
  isSaving,
  fieldErrors,
  onChange,
}: {
  values: CollegeStepValues;
  isSaving: boolean;
  fieldErrors?: OnboardingActionState["fieldErrors"];
  onChange: CollegeDetailsStepProps["onChange"];
}): ReactElement {
  return (
    <>
      <InputField
        id="onboarding-campus-name"
        name="campusName"
        type="text"
        label="College or university"
        autoComplete="off"
        placeholder="Enter your college or university name"
        value={values.campusName}
        onChange={(e) => onChange("campusName", e.target.value)}
        required
        disabled={isSaving}
        error={fieldErrors?.campusName}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="onboarding-department"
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
          id="onboarding-student-id"
          name="studentId"
          type="text"
          label="Student ID number (optional)"
          autoComplete="off"
          placeholder="Enter your roll or ID number"
          value={values.studentId}
          onChange={(e) => onChange("studentId", e.target.value)}
          disabled={isSaving}
          error={fieldErrors?.studentId}
        />
      </div>
    </>
  );
}

function BioTextareaField({
  bio,
  disabled,
  error,
  onChange,
}: {
  bio: string;
  disabled: boolean;
  error?: string;
  onChange: (value: string) => void;
}): ReactElement {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label
          htmlFor="onboarding-bio"
          className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
        >
          Short bio (optional)
        </label>
        <span className="font-mono text-xs font-bold text-muted-foreground">
          {bio.length}/{MAX_BIO_LENGTH}
        </span>
      </div>
      <textarea
        id="onboarding-bio"
        name="bio"
        rows={2}
        maxLength={MAX_BIO_LENGTH}
        placeholder="Tell campus peers what you enjoy studying or how you like to swap sessions"
        value={bio}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-medium text-ink placeholder:text-muted-foreground/65 transition-all focus:shadow-[3px_3px_0_#141414] disabled:cursor-not-allowed disabled:opacity-55"
      />
      {error ? (
        <p role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Renders Step 2 of the onboarding wizard.
 */
export function CollegeDetailsStep({
  values,
  savedIdCardPath,
  selectedFileName,
  idPreviewUrl,
  state,
  isSaving,
  formAction,
  onChange,
  onIdCardChange,
  onBack,
}: CollegeDetailsStepProps): ReactElement {
  return (
    <section aria-labelledby="step-2-heading">
      <div className="mb-9 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mustard px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[2px_2px_0_#141414]">
          <GraduationCap className="h-3.5 w-3.5 stroke-[2.5]" />
          Step 02 of 03
        </span>
        <h1
          id="step-2-heading"
          className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[42px]"
        >
          College &amp; student ID
        </h1>
        <p className="max-w-xl text-base font-medium text-muted-foreground">
          PeerConnect is strictly campus-only. Add your college info and upload a clear
          photo of your student ID card.
        </p>
      </div>

      <form action={formAction} noValidate className="space-y-7">
        {state.status === "error" && state.message ? (
          <div
            role="alert"
            className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
          >
            {state.message}
          </div>
        ) : null}

        <CollegeTextFields
          values={values}
          isSaving={isSaving}
          fieldErrors={state.fieldErrors}
          onChange={onChange}
        />
        <YearOfStudyFieldset
          value={values.yearOfStudy}
          disabled={isSaving}
          error={state.fieldErrors?.yearOfStudy}
          onSelect={(val) => onChange("yearOfStudy", val)}
        />
        <IdCardUploadField
          idPreviewUrl={idPreviewUrl}
          selectedFileName={selectedFileName}
          savedIdCardPath={savedIdCardPath}
          disabled={isSaving}
          error={state.fieldErrors?.idCardPhoto}
          onFileChange={onIdCardChange}
        />
        <BioTextareaField
          bio={values.bio}
          disabled={isSaving}
          error={state.fieldErrors?.bio}
          onChange={(val) => onChange("bio", val)}
        />

        <div className="flex flex-col-reverse gap-3 border-t-2 border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onBack}
            disabled={isSaving}
            className="w-full sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
            <span>Back</span>
          </Button>
          <Button
            type="submit"
            size="lg"
            isLoading={isSaving}
            loadingText="Uploading & saving..."
            className="w-full sm:w-auto sm:min-w-[220px]"
          >
            <span>Continue to skills</span>
            <ArrowRight className="h-4 w-4 stroke-[2.5]" />
          </Button>
        </div>
      </form>
    </section>
  );
}
