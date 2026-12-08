"use client";

/**
 * Client state hook encapsulating onboarding wizard form fields, step transitions,
 * local ID card preview URL cleanup, and server action wiring.
 */

import {
  useActionState,
  useEffect,
  useState,
  useTransition,
  type ChangeEvent,
} from "react";

import {
  completeOnboardingAction,
  saveCollegeDetailsAction,
  savePersonalDetailsAction,
  type OnboardingActionState,
} from "@/app/onboarding/actions";
import type { CollegeStepValues } from "@/components/onboarding/college-details-step";
import type { OnboardingPreviewData } from "@/components/onboarding/live-campus-card";
import type { PersonalStepValues } from "@/components/onboarding/personal-details-step";
import { useSkillsManager, type SkillsManagerState } from "@/hooks/use-skills-manager";
import { YEAR_OPTIONS } from "@/lib/profile/constants";
import type { Profile, UserSkill } from "@/types/database";

export const ONBOARDING_STEP = {
  personal: 1,
  college: 2,
  skills: 3,
} as const;

const INITIAL_ACTION_STATE: OnboardingActionState = { status: "idle" };
const LEGACY_PLACEHOLDERS = new Set(["Student", "Campus Member"]);

function str(value: string | null | undefined): string {
  return value ?? "";
}

function cleanPlaceholder(value: string | null | undefined): string {
  const trimmed = str(value).trim();
  return LEGACY_PLACEHOLDERS.has(trimmed) ? "" : trimmed;
}

function resolveStartingStep(profile: Profile | null): number {
  const step = profile?.onboarding_step ?? ONBOARDING_STEP.personal;
  if (step >= ONBOARDING_STEP.personal && step <= ONBOARDING_STEP.skills) {
    return step;
  }
  return ONBOARDING_STEP.personal;
}

function buildInitialPersonalValues(profile: Profile | null): PersonalStepValues {
  const p = profile;
  return {
    firstName: cleanPlaceholder(p?.first_name),
    lastName: cleanPlaceholder(p?.last_name),
    gender: str(p?.gender),
    dateOfBirth: str(p?.date_of_birth),
    phone: str(p?.phone),
    streetAddress: str(p?.street_address),
    city: str(p?.city),
    stateRegion: str(p?.state),
    postalCode: str(p?.postal_code),
  };
}

function buildInitialCollegeValues(profile: Profile | null): CollegeStepValues {
  const p = profile;
  return {
    campusName: cleanPlaceholder(p?.campus_name),
    department: str(p?.department),
    yearOfStudy: p?.year_of_study ? String(p.year_of_study) : "",
    studentId: str(p?.student_id),
    bio: str(p?.bio),
  };
}

function buildPreviewData(input: {
  personal: PersonalStepValues;
  college: CollegeStepValues;
  hasIdCard: boolean;
  teachSkills: readonly UserSkill[];
  learnSkills: readonly UserSkill[];
}): OnboardingPreviewData {
  const first = input.personal.firstName.trim();
  const last = input.personal.lastName.trim();
  const previewName = [first, last].filter(Boolean).join(" ") || "Your Name";
  const initials =
    [first.charAt(0), last.charAt(0)].filter(Boolean).join("").toUpperCase() || "PC";
  const yearLabel =
    YEAR_OPTIONS.find((opt) => opt.value === input.college.yearOfStudy)?.label ?? null;
  const location = [input.personal.city.trim(), input.personal.stateRegion.trim()]
    .filter(Boolean)
    .join(", ");

  return {
    initials,
    previewName,
    campusLabel: input.college.campusName.trim() || location || "Your campus",
    academicSubline: [input.college.department.trim(), yearLabel]
      .filter(Boolean)
      .join(" · "),
    hasIdCard: input.hasIdCard,
    teachSkills: input.teachSkills,
    learnSkills: input.learnSkills,
  };
}

export interface OnboardingWizardController {
  step: number;
  setStep: (step: number) => void;
  personal: PersonalStepValues;
  college: CollegeStepValues;
  savedIdCardPath: string | null;
  selectedFileName: string | null;
  idPreviewUrl: string | null;
  personalState: OnboardingActionState;
  personalAction: (formData: FormData) => void;
  isSavingPersonal: boolean;
  collegeState: OnboardingActionState;
  collegeAction: (formData: FormData) => void;
  isSavingCollege: boolean;
  skillsManager: SkillsManagerState;
  isCompleting: boolean;
  completeError: string | null;
  preview: OnboardingPreviewData;
  updatePersonal: <K extends keyof PersonalStepValues>(
    field: K,
    value: PersonalStepValues[K]
  ) => void;
  updateCollege: <K extends keyof CollegeStepValues>(
    field: K,
    value: CollegeStepValues[K]
  ) => void;
  handleIdCardChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleCompleteOnboarding: () => void;
}

/**
 * Manages full state and Server Actions for the 3-step onboarding wizard.
 */
export function useOnboardingWizard(
  initialProfile: Profile | null,
  initialSkills: UserSkill[]
): OnboardingWizardController {
  const [step, setStep] = useState<number>(() => resolveStartingStep(initialProfile));
  const [personal, setPersonal] = useState<PersonalStepValues>(() =>
    buildInitialPersonalValues(initialProfile)
  );
  const [college, setCollege] = useState<CollegeStepValues>(() =>
    buildInitialCollegeValues(initialProfile)
  );
  const [savedIdCardPath, setSavedIdCardPath] = useState<string | null>(
    initialProfile?.id_card_photo_path ?? null
  );
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [idPreviewUrl, setIdPreviewUrl] = useState<string | null>(null);
  const [isCompleting, startCompleteTransition] = useTransition();
  const [completeError, setCompleteError] = useState<string | null>(null);
  const skillsManager = useSkillsManager(initialSkills, () => setCompleteError(null));

  useEffect(() => {
    return () => {
      if (idPreviewUrl) {
        URL.revokeObjectURL(idPreviewUrl);
      }
    };
  }, [idPreviewUrl]);

  const [personalState, personalAction, isSavingPersonal] = useActionState(
    async (prev: OnboardingActionState, formData: FormData) => {
      const result = await savePersonalDetailsAction(prev, formData);
      if (result.status === "success" && result.nextStep === ONBOARDING_STEP.college) {
        setStep(ONBOARDING_STEP.college);
      }
      return result;
    },
    INITIAL_ACTION_STATE
  );

  const [collegeState, collegeAction, isSavingCollege] = useActionState(
    async (prev: OnboardingActionState, formData: FormData) => {
      const result = await saveCollegeDetailsAction(prev, formData);
      if (result.status === "success" && result.nextStep === ONBOARDING_STEP.skills) {
        if (result.idCardPhotoPath) {
          setSavedIdCardPath(result.idCardPhotoPath);
        }
        setStep(ONBOARDING_STEP.skills);
      }
      return result;
    },
    INITIAL_ACTION_STATE
  );

  function handleIdCardChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    if (idPreviewUrl) {
      URL.revokeObjectURL(idPreviewUrl);
    }
    setSelectedFileName(file ? file.name : null);
    setIdPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function handleCompleteOnboarding(): void {
    setCompleteError(null);
    startCompleteTransition(async () => {
      const result = await completeOnboardingAction();
      if (result?.status === "error") {
        setCompleteError(result.message ?? "Could not complete onboarding.");
      }
    });
  }

  const preview = buildPreviewData({
    personal,
    college,
    hasIdCard: Boolean(savedIdCardPath || selectedFileName),
    teachSkills: skillsManager.teachSkills,
    learnSkills: skillsManager.learnSkills,
  });

  return {
    step,
    setStep,
    personal,
    college,
    savedIdCardPath,
    selectedFileName,
    idPreviewUrl,
    personalState,
    personalAction,
    isSavingPersonal,
    collegeState,
    collegeAction,
    isSavingCollege,
    skillsManager,
    isCompleting,
    completeError,
    preview,
    updatePersonal: (field, value) =>
      setPersonal((prev) => ({ ...prev, [field]: value })),
    updateCollege: (field, value) => setCollege((prev) => ({ ...prev, [field]: value })),
    handleIdCardChange,
    handleCompleteOnboarding,
  };
}
