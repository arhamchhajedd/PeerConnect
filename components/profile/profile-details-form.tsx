"use client";

/**
 * Editable personal and academic details form rendered under the Details tab of `/profile`.
 */

import { CheckCircle2 } from "lucide-react";
import type { ReactElement } from "react";

import type { ProfileUpdateState } from "@/app/profile/actions";
import {
  CollegeFieldsSection,
  PersonalFieldsSection,
  type ProfileFieldChangeHandler,
  type ProfileFormValues,
} from "@/components/profile/profile-details-sections";
import { Button } from "@/components/ui/button";

export type { ProfileFormValues };

export interface ProfileDetailsFormProps {
  values: ProfileFormValues;
  state: ProfileUpdateState;
  isSaving: boolean;
  formAction: (formData: FormData) => void;
  onChange: ProfileFieldChangeHandler;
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
