"use client";

import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  GraduationCap,
  IdCard,
  LogOut,
  Plus,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";

import { signOutAction } from "@/app/auth/actions";
import {
  addSkillAction,
  completeOnboardingAction,
  removeSkillAction,
  saveCollegeDetailsAction,
  savePersonalDetailsAction,
  type OnboardingActionState,
} from "@/app/onboarding/actions";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { StickerSelect } from "@/components/ui/select";
import type {
  Profile,
  SkillProficiency,
  SkillType,
  UserSkill,
} from "@/types/database";

const INITIAL_STATE: OnboardingActionState = { status: "idle" };

const STEPS = [
  {
    number: 1,
    title: "Personal details",
    subtitle: "Name, DOB, phone & address",
    accentBg: "bg-coral text-white",
    icon: UserRound,
  },
  {
    number: 2,
    title: "College & ID card",
    subtitle: "Campus, major & ID photo",
    accentBg: "bg-mustard text-ink",
    icon: GraduationCap,
  },
  {
    number: 3,
    title: "Skills to swap",
    subtitle: "Teach & learn tags",
    accentBg: "bg-lavender text-ink",
    icon: Sparkles,
  },
] as const;

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

const YEAR_OPTIONS = [
  { value: "1", label: "1st Year" },
  { value: "2", label: "2nd Year" },
  { value: "3", label: "3rd Year" },
  { value: "4", label: "4th Year" },
  { value: "5", label: "5th Year" },
  { value: "6", label: "Postgrad" },
] as const;

const PROFICIENCY_OPTIONS: { value: SkillProficiency; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const QUICK_SKILLS = [
  "Python",
  "JavaScript",
  "Data Structures",
  "Calculus",
  "Linear Algebra",
  "English Writing",
  "Public Speaking",
  "Physics",
  "UI Design",
  "Statistics",
] as const;

const STATE_OPTIONS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Other / International",
] as const;

const LEGACY_PLACEHOLDER_VALUES = new Set(["Student", "Campus Member"]);

function cleanInitialValue(value: string | null | undefined): string {
  if (!value) return "";
  const trimmed = value.trim();
  return LEGACY_PLACEHOLDER_VALUES.has(trimmed) ? "" : trimmed;
}

interface OnboardingWizardProps {
  userEmail: string;
  initialProfile: Profile | null;
  initialSkills: UserSkill[];
}

export function OnboardingWizard({
  userEmail,
  initialProfile,
  initialSkills,
}: OnboardingWizardProps) {
  const startingStep =
    initialProfile?.onboarding_step &&
    initialProfile.onboarding_step >= 1 &&
    initialProfile.onboarding_step <= 3
      ? initialProfile.onboarding_step
      : 1;

  const [step, setStep] = useState<number>(startingStep);

  // Step 1 fields
  const [firstName, setFirstName] = useState(
    cleanInitialValue(initialProfile?.first_name)
  );
  const [lastName, setLastName] = useState(
    cleanInitialValue(initialProfile?.last_name)
  );
  const [gender, setGender] = useState(initialProfile?.gender ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(
    initialProfile?.date_of_birth ?? ""
  );
  const [phone, setPhone] = useState(initialProfile?.phone ?? "");
  const [streetAddress, setStreetAddress] = useState(
    initialProfile?.street_address ?? ""
  );
  const [city, setCity] = useState(initialProfile?.city ?? "");
  const [stateRegion, setStateRegion] = useState(initialProfile?.state ?? "");
  const [postalCode, setPostalCode] = useState(
    initialProfile?.postal_code ?? ""
  );

  // Step 2 fields
  const [campusName, setCampusName] = useState(
    cleanInitialValue(initialProfile?.campus_name)
  );
  const [department, setDepartment] = useState(
    initialProfile?.department ?? ""
  );
  const [yearOfStudy, setYearOfStudy] = useState(
    initialProfile?.year_of_study ? String(initialProfile.year_of_study) : ""
  );
  const [studentId, setStudentId] = useState(initialProfile?.student_id ?? "");
  const [bio, setBio] = useState(initialProfile?.bio ?? "");
  const [savedIdCardPath, setSavedIdCardPath] = useState<string | null>(
    initialProfile?.id_card_photo_path ?? null
  );
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [idPreviewUrl, setIdPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (idPreviewUrl) {
        URL.revokeObjectURL(idPreviewUrl);
      }
    };
  }, [idPreviewUrl]);

  // Step 3 fields
  const [skills, setSkills] = useState<UserSkill[]>(initialSkills);
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState<SkillType>("teach");
  const [proficiency, setProficiency] =
    useState<SkillProficiency>("intermediate");
  const [skillError, setSkillError] = useState<string | null>(null);
  const [isMutatingSkill, startSkillTransition] = useTransition();
  const [isCompleting, startCompleteTransition] = useTransition();
  const [completeError, setCompleteError] = useState<string | null>(null);

  const [personalState, personalAction, isSavingPersonal] = useActionState(
    async (prevState: OnboardingActionState, formData: FormData) => {
      const result = await savePersonalDetailsAction(prevState, formData);
      if (result.status === "success" && result.nextStep === 2) {
        setStep(2);
      }
      return result;
    },
    INITIAL_STATE
  );

  const [collegeState, collegeAction, isSavingCollege] = useActionState(
    async (prevState: OnboardingActionState, formData: FormData) => {
      const result = await saveCollegeDetailsAction(prevState, formData);
      if (result.status === "success" && result.nextStep === 3) {
        if (result.idCardPhotoPath) {
          setSavedIdCardPath(result.idCardPhotoPath);
        }
        setStep(3);
      }
      return result;
    },
    INITIAL_STATE
  );

  const teachSkills = skills.filter((s) => s.skill_type === "teach");
  const learnSkills = skills.filter((s) => s.skill_type === "learn");
  const isReadyToFinish = teachSkills.length > 0 && learnSkills.length > 0;

  const previewName =
    [firstName.trim(), lastName.trim()].filter(Boolean).join(" ") ||
    "Your Name";
  const initials =
    [firstName.trim()[0], lastName.trim()[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || "PC";
  const previewYearLabel =
    YEAR_OPTIONS.find((y) => y.value === yearOfStudy)?.label ?? null;
  const previewLocation = [city.trim(), stateRegion.trim()]
    .filter(Boolean)
    .join(", ");

  function handleIdCardChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (idPreviewUrl) {
      URL.revokeObjectURL(idPreviewUrl);
    }
    if (!file) {
      setSelectedFileName(null);
      setIdPreviewUrl(null);
      return;
    }
    setSelectedFileName(file.name);
    setIdPreviewUrl(URL.createObjectURL(file));
  }

  function submitSkill(nameToAdd: string) {
    const trimmed = nameToAdd.trim();
    if (!trimmed) {
      setSkillError("Enter a skill or subject name.");
      return;
    }
    setSkillError(null);
    setCompleteError(null);

    startSkillTransition(async () => {
      const result = await addSkillAction({
        skillName: trimmed,
        skillType,
        proficiency,
      });

      if (result.status === "error") {
        setSkillError(
          result.fieldErrors?.skillName ??
            result.message ??
            "Could not add skill."
        );
        return;
      }

      if (result.skill) {
        setSkills((prev) => [...prev, result.skill!]);
        setSkillName("");
      }
    });
  }

  function handleAddSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitSkill(skillName);
  }

  function handleRemoveSkill(skillId: string) {
    setSkillError(null);
    startSkillTransition(async () => {
      const result = await removeSkillAction(skillId);
      if (result.status === "success") {
        setSkills((prev) => prev.filter((item) => item.id !== skillId));
      } else {
        setSkillError(result.message ?? "Could not remove skill.");
      }
    });
  }

  function handleCompleteOnboarding() {
    setCompleteError(null);
    startCompleteTransition(async () => {
      const result = await completeOnboardingAction();
      if (result?.status === "error") {
        setCompleteError(result.message ?? "Could not complete onboarding.");
      }
    });
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background lg:flex-row">
      {/* Mobile / Tablet Header */}
      <header className="border-b-2 border-ink bg-cream px-4 py-4 sm:px-6 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-base font-extrabold tracking-[-0.02em] text-ink"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]">
              <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
            </span>
            <span>PeerConnect</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink">
              Step {step} / 3
            </span>
            <form action={signOutAction}>
              <button
                type="submit"
                aria-label="Log out"
                className="sticker-pill inline-flex h-8 w-8 items-center justify-center bg-surface text-ink cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </form>
          </div>
        </div>

        <ol className="mt-4 grid grid-cols-3 gap-2">
          {STEPS.map((item) => {
            const isActive = step === item.number;
            const isDone = step > item.number;
            return (
              <li
                key={item.number}
                className={`rounded-full border-2 border-ink px-2.5 py-1.5 text-center text-[11px] font-extrabold transition-colors ${
                  isActive
                    ? item.accentBg
                    : isDone
                      ? "bg-mint text-ink"
                      : "bg-surface text-muted-foreground"
                }`}
              >
                {isDone ? "✓ " : `0${item.number} `}
                {item.title.split(" ")[0]}
              </li>
            );
          })}
        </ol>
      </header>

      {/* Desktop Left Sidebar Rail — Butter Cream Sticker Rail */}
      <aside className="hidden w-[360px] shrink-0 flex-col justify-between border-r-[2.5px] border-ink bg-cream p-7 lg:flex xl:w-[410px] xl:p-9">
        <div className="space-y-7">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-[-0.03em] text-ink"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-[14px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]">
                <ArrowLeftRight className="h-5 w-5 stroke-[2.5]" />
              </span>
              <span>PeerConnect</span>
            </Link>
            <span className="rounded-full border-2 border-ink bg-surface px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink">
              Step {step}/3
            </span>
          </div>

          {/* Step Cards */}
          <nav aria-label="Onboarding steps">
            <ol className="space-y-3">
              {STEPS.map((item) => {
                const Icon = item.icon;
                const isActive = step === item.number;
                const isDone = step > item.number;

                return (
                  <li key={item.number} aria-current={isActive ? "step" : undefined}>
                    <button
                      type="button"
                      disabled={!isDone}
                      onClick={() => isDone && setStep(item.number)}
                      className={`flex w-full items-center gap-3.5 rounded-[20px] border-2 border-ink p-3.5 text-left transition-all ${
                        isActive
                          ? "bg-surface shadow-[4px_4px_0_#141414]"
                          : isDone
                            ? "bg-surface/80 hover:bg-surface cursor-pointer"
                            : "border-ink/25 bg-surface/40 opacity-70"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] border-2 border-ink ${
                          isDone
                            ? "bg-mint text-ink"
                            : isActive
                              ? item.accentBg
                              : "bg-surface text-muted-foreground"
                        }`}
                      >
                        {isDone ? (
                          <Check className="h-5 w-5 stroke-[2.5]" />
                        ) : (
                          <Icon className="h-5 w-5 stroke-[2.5]" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-extrabold text-ink">
                          {item.title}
                        </p>
                        <p className="truncate text-xs font-medium text-muted-foreground">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Live Hero Lavender Campus Sticker Card */}
          <div className="sticker-card overflow-hidden bg-lavender">
            <div className="p-5">
              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[18px] border-2 border-ink bg-mustard text-base font-extrabold text-ink shadow-[2px_2px_0_#141414]">
                  {initials}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-extrabold text-white">
                    {previewName}
                  </p>
                  <p className="truncate text-xs font-semibold text-white/90">
                    {campusName.trim() || previewLocation || "Your campus"}
                  </p>
                  {department.trim() || previewYearLabel ? (
                    <p className="truncate text-[11px] font-semibold text-white/80">
                      {[department.trim(), previewYearLabel]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>

              {savedIdCardPath || selectedFileName ? (
                <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                  <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>College ID attached</span>
                </div>
              ) : null}

              {teachSkills.length > 0 || learnSkills.length > 0 ? (
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {teachSkills.slice(0, 3).map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-ink bg-mint px-2.5 py-0.5 text-[11px] font-extrabold text-ink"
                    >
                      Teach: {s.skill_name}
                    </span>
                  ))}
                  {learnSkills.slice(0, 3).map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-ink bg-peach px-2.5 py-0.5 text-[11px] font-extrabold text-ink"
                    >
                      Learn: {s.skill_name}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between border-t-2 border-ink bg-lavender-deep px-5 py-2.5 text-[11px] font-extrabold text-white">
              <span>Live campus card</span>
              <span>
                {teachSkills.length} teach · {learnSkills.length} learn
              </span>
            </div>
          </div>
        </div>

        {/* Account Footer */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t-2 border-ink/15 pt-4 text-xs">
          <span
            className="truncate font-semibold text-muted-foreground"
            title={userEmail}
          >
            {userEmail}
          </span>
          <form action={signOutAction}>
            <button
              type="submit"
              className="sticker-pill inline-flex h-8 items-center gap-1.5 bg-surface px-3 text-xs font-extrabold text-ink cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Log out</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Main Full-Canvas Step Workspace — Free, open layout without boxed wrapper */}
      <div className="flex flex-1 flex-col justify-center px-6 py-8 sm:px-10 sm:py-12 lg:px-14 xl:px-20">
        <div className="animate-fade-up mx-auto w-full max-w-4xl">
          {/* Step 1: Personal Details */}
          {step === 1 ? (
            <section aria-labelledby="step-1-heading">
              <div className="mb-9 space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-coral px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-white shadow-[2px_2px_0_#141414]">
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

              <form action={personalAction} noValidate className="space-y-7">
                {personalState.status === "error" && personalState.message ? (
                  <div
                    role="alert"
                    className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
                  >
                    {personalState.message}
                  </div>
                ) : null}

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    id="onboarding-first-name"
                    name="firstName"
                    type="text"
                    label="First name"
                    autoComplete="given-name"
                    placeholder="Aarav"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    disabled={isSavingPersonal}
                    error={personalState.fieldErrors?.firstName}
                  />

                  <InputField
                    id="onboarding-last-name"
                    name="lastName"
                    type="text"
                    label="Last name"
                    autoComplete="family-name"
                    placeholder="Sharma"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    disabled={isSavingPersonal}
                    error={personalState.fieldErrors?.lastName}
                  />
                </div>

                {/* Gender Sticker Pill Selector */}
                <fieldset className="space-y-2">
                  <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
                    Gender
                  </legend>
                  <input type="hidden" name="gender" value={gender} />
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {GENDER_OPTIONS.map((option) => {
                      const isSelected = gender === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={isSavingPersonal}
                          onClick={() => setGender(option.value)}
                          className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSelected
                              ? "bg-lavender text-ink"
                              : "bg-surface text-ink"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                  {personalState.fieldErrors?.gender ? (
                    <p role="alert" className="text-xs font-bold text-coral">
                      {personalState.fieldErrors.gender}
                    </p>
                  ) : null}
                </fieldset>

                <div className="grid gap-5 sm:grid-cols-2">
                  <InputField
                    id="onboarding-dob"
                    name="dateOfBirth"
                    type="date"
                    label="Date of birth"
                    autoComplete="bday"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    required
                    disabled={isSavingPersonal}
                    error={personalState.fieldErrors?.dateOfBirth}
                  />

                  <InputField
                    id="onboarding-phone"
                    name="phone"
                    type="tel"
                    label="Phone number"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    disabled={isSavingPersonal}
                    error={personalState.fieldErrors?.phone}
                  />
                </div>

                {/* Structured Address Section — Open & Spacious */}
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
                    id="onboarding-street-address"
                    name="streetAddress"
                    type="text"
                    label="Street address / Hostel & Room"
                    autoComplete="street-address"
                    placeholder="e.g. Block B, Room 204, University Road"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    required
                    disabled={isSavingPersonal}
                    error={personalState.fieldErrors?.streetAddress}
                  />

                  <div className="grid gap-5 sm:grid-cols-3">
                    <InputField
                      id="onboarding-city"
                      name="city"
                      type="text"
                      label="City"
                      autoComplete="address-level2"
                      placeholder="e.g. Pune"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      disabled={isSavingPersonal}
                      error={personalState.fieldErrors?.city}
                    />

                    <StickerSelect
                      id="onboarding-state"
                      name="state"
                      label="State"
                      placeholder="Select state"
                      options={STATE_OPTIONS}
                      value={stateRegion}
                      onChange={setStateRegion}
                      disabled={isSavingPersonal}
                      error={personalState.fieldErrors?.state}
                    />

                    <InputField
                      id="onboarding-postal-code"
                      name="postalCode"
                      type="text"
                      label="Postal / ZIP code"
                      autoComplete="postal-code"
                      placeholder="e.g. 411001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      required
                      disabled={isSavingPersonal}
                      error={personalState.fieldErrors?.postalCode}
                    />
                  </div>
                </div>

                <div className="flex justify-end border-t-2 border-ink/10 pt-6">
                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isSavingPersonal}
                    loadingText="Saving..."
                    className="w-full sm:w-auto sm:min-w-[240px]"
                  >
                    <span>Continue to college</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </Button>
                </div>
              </form>
            </section>
          ) : null}

          {/* Step 2: College Details + ID Card Photo */}
          {step === 2 ? (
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
                  PeerConnect is strictly campus-only. Add your college info and
                  upload a clear photo of your student ID card.
                </p>
              </div>

              <form action={collegeAction} noValidate className="space-y-7">
                {collegeState.status === "error" && collegeState.message ? (
                  <div
                    role="alert"
                    className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
                  >
                    {collegeState.message}
                  </div>
                ) : null}

                <InputField
                  id="onboarding-campus-name"
                  name="campusName"
                  type="text"
                  label="College or university"
                  autoComplete="off"
                  placeholder="Enter your college or university name"
                  value={campusName}
                  onChange={(e) => setCampusName(e.target.value)}
                  required
                  disabled={isSavingCollege}
                  error={collegeState.fieldErrors?.campusName}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <InputField
                    id="onboarding-department"
                    name="department"
                    type="text"
                    label="Department / Major"
                    autoComplete="off"
                    placeholder="Enter your branch or major"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    required
                    disabled={isSavingCollege}
                    error={collegeState.fieldErrors?.department}
                  />

                  <InputField
                    id="onboarding-student-id"
                    name="studentId"
                    type="text"
                    label="Student ID number (optional)"
                    autoComplete="off"
                    placeholder="Enter your roll or ID number"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    disabled={isSavingCollege}
                    error={collegeState.fieldErrors?.studentId}
                  />
                </div>

                {/* Year of Study Sticker Pill Selector */}
                <fieldset className="space-y-2">
                  <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
                    Year of study
                  </legend>
                  <input type="hidden" name="yearOfStudy" value={yearOfStudy} />
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-6">
                    {YEAR_OPTIONS.map((option) => {
                      const isSelected = yearOfStudy === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={isSelected}
                          disabled={isSavingCollege}
                          onClick={() => setYearOfStudy(option.value)}
                          className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSelected
                              ? "bg-lavender text-ink"
                              : "bg-surface text-ink"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                  {collegeState.fieldErrors?.yearOfStudy ? (
                    <p role="alert" className="text-xs font-bold text-coral">
                      {collegeState.fieldErrors.yearOfStudy}
                    </p>
                  ) : null}
                </fieldset>

                {/* College ID Card Photo Upload */}
                <div className="space-y-2">
                  <label
                    htmlFor="onboarding-id-card"
                    className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
                  >
                    College ID card photo
                  </label>

                  <div
                    className={`rounded-[22px] border-2 border-dashed p-5 transition-colors ${
                      collegeState.fieldErrors?.idCardPhoto
                        ? "border-coral bg-coral-soft/40"
                        : "border-ink bg-cream/70"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      id="onboarding-id-card"
                      name="idCardPhoto"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleIdCardChange}
                      disabled={isSavingCollege}
                      className="sr-only"
                    />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        {idPreviewUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={idPreviewUrl}
                            alt="Selected college ID card preview"
                            className="h-16 w-24 shrink-0 rounded-xl border-2 border-ink object-cover shadow-[2px_2px_0_#141414]"
                          />
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border-2 border-ink bg-surface text-ink shadow-[2px_2px_0_#141414]">
                            <IdCard className="h-6 w-6 stroke-[2.2]" />
                          </span>
                        )}

                        <div className="space-y-0.5">
                          <p className="text-sm font-extrabold text-ink">
                            {selectedFileName
                              ? selectedFileName
                              : savedIdCardPath
                                ? "College ID card uploaded"
                                : "Upload a clear photo of your ID card"}
                          </p>
                          <p className="text-xs font-medium text-muted-foreground">
                            JPG, PNG, or WebP · Max 5 MB · Stored privately
                          </p>
                          {savedIdCardPath && !selectedFileName ? (
                            <p className="inline-flex items-center gap-1 text-xs font-extrabold text-teal">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Saved securely — you can replace it anytime
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        disabled={isSavingCollege}
                        onClick={() => fileInputRef.current?.click()}
                        className="shrink-0"
                      >
                        <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
                        <span>
                          {selectedFileName || savedIdCardPath
                            ? "Change photo"
                            : "Choose photo"}
                        </span>
                      </Button>
                    </div>
                  </div>

                  {collegeState.fieldErrors?.idCardPhoto ? (
                    <p role="alert" className="text-xs font-bold text-coral">
                      {collegeState.fieldErrors.idCardPhoto}
                    </p>
                  ) : null}
                </div>

                {/* Short Bio */}
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="onboarding-bio"
                      className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
                    >
                      Short bio (optional)
                    </label>
                    <span className="font-mono text-xs font-bold text-muted-foreground">
                      {bio.length}/500
                    </span>
                  </div>
                  <textarea
                    id="onboarding-bio"
                    name="bio"
                    rows={2}
                    maxLength={500}
                    placeholder="Tell campus peers what you enjoy studying or how you like to swap sessions"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    disabled={isSavingCollege}
                    className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-medium text-ink placeholder:text-muted-foreground/65 transition-all focus:shadow-[3px_3px_0_#141414] disabled:cursor-not-allowed disabled:opacity-55"
                  />
                  {collegeState.fieldErrors?.bio ? (
                    <p role="alert" className="text-xs font-bold text-coral">
                      {collegeState.fieldErrors.bio}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col-reverse gap-3 border-t-2 border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => setStep(1)}
                    disabled={isSavingCollege}
                    className="w-full sm:w-auto"
                  >
                    <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
                    <span>Back</span>
                  </Button>
                  <Button
                    type="submit"
                    size="lg"
                    isLoading={isSavingCollege}
                    loadingText="Uploading & saving..."
                    className="w-full sm:w-auto sm:min-w-[220px]"
                  >
                    <span>Continue to skills</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </Button>
                </div>
              </form>
            </section>
          ) : null}

          {/* Step 3: Skills Studio */}
          {step === 3 ? (
            <section aria-labelledby="step-3-heading" className="space-y-7">
              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-lavender px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.06em] text-ink shadow-[2px_2px_0_#141414]">
                  <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
                  Step 03 of 03
                </span>
                <h1
                  id="step-3-heading"
                  className="text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl lg:text-[42px]"
                >
                  Build your skill stack
                </h1>
                <p className="max-w-xl text-base font-medium text-muted-foreground">
                  Add at least 1 skill you can teach and 1 skill you want to
                  learn to unlock campus matching.
                </p>
              </div>

              {/* Composer */}
              <form
                onSubmit={handleAddSkill}
                className="space-y-4 rounded-[24px] border-2 border-ink bg-cream p-5"
              >
                {skillError ? (
                  <div
                    role="alert"
                    className="rounded-2xl border-2 border-ink bg-coral-soft px-3.5 py-2.5 text-xs font-bold text-ink"
                  >
                    {skillError}
                  </div>
                ) : null}

                {/* Teach / Learn Toggle */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSkillType("teach")}
                    className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
                      skillType === "teach"
                        ? "bg-teal text-white"
                        : "bg-surface text-ink"
                    }`}
                  >
                    I can teach
                  </button>
                  <button
                    type="button"
                    onClick={() => setSkillType("learn")}
                    className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
                      skillType === "learn"
                        ? "bg-coral text-white"
                        : "bg-surface text-ink"
                    }`}
                  >
                    I want to learn
                  </button>
                </div>

                {/* Input + Add */}
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="flex-1">
                    <label htmlFor="onboarding-skill-name" className="sr-only">
                      Skill name
                    </label>
                    <input
                      id="onboarding-skill-name"
                      type="text"
                      placeholder={
                        skillType === "teach"
                          ? "e.g. English, Python, Calculus"
                          : "e.g. Maths, Data Structures, Design"
                      }
                      value={skillName}
                      onChange={(e) => setSkillName(e.target.value)}
                      disabled={isMutatingSkill}
                      className="h-11 w-full rounded-full border-2 border-ink bg-surface px-4 text-sm font-semibold text-ink placeholder:text-muted-foreground/65 focus:shadow-[3px_3px_0_#141414]"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="md"
                    isLoading={isMutatingSkill}
                    loadingText="Adding..."
                    className="sm:w-28"
                  >
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                    <span>Add</span>
                  </Button>
                </div>

                {/* Proficiency Pills */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
                    {skillType === "teach" ? "Proficiency" : "Current level"}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {PROFICIENCY_OPTIONS.map((option) => {
                      const active = proficiency === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setProficiency(option.value)}
                          className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold transition-colors cursor-pointer ${
                            active
                              ? "bg-charcoal text-white"
                              : "bg-surface text-ink hover:bg-peach"
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Quick-pick Subject Chips */}
                <div className="border-t-2 border-ink/10 pt-3.5">
                  <p className="mb-2 text-xs font-bold text-ink">
                    Quick add to{" "}
                    <span className="underline">
                      {skillType === "teach" ? "Teach" : "Learn"}
                    </span>
                    :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_SKILLS.map((suggested) => {
                      const alreadyAdded = skills.some(
                        (s) =>
                          s.skill_type === skillType &&
                          s.skill_name.toLowerCase() === suggested.toLowerCase()
                      );
                      return (
                        <button
                          key={suggested}
                          type="button"
                          disabled={isMutatingSkill || alreadyAdded}
                          onClick={() => submitSkill(suggested)}
                          className="sticker-pill inline-flex items-center gap-1 bg-surface px-3 py-1 text-xs font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3 w-3 stroke-[2.5]" />
                          <span>{suggested}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>

              {/* Side-by-side Teach & Learn Sticker Cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sticker-card-sm bg-teal-soft p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                      <BookOpen className="h-3.5 w-3.5 stroke-[2.5]" />
                      Can teach
                    </h2>
                    <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
                      {teachSkills.length}
                    </span>
                  </div>
                  {teachSkills.length === 0 ? (
                    <p className="mt-3 text-xs font-medium text-ink/70">
                      Add at least one skill you can help peers with.
                    </p>
                  ) : (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {teachSkills.map((skill) => (
                        <li
                          key={skill.id}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink"
                        >
                          <span>{skill.skill_name}</span>
                          <span className="text-muted-foreground">
                            · {skill.proficiency}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill.id)}
                            disabled={isMutatingSkill}
                            aria-label={`Remove ${skill.skill_name}`}
                            className="ml-0.5 rounded-full p-0.5 hover:bg-coral-soft cursor-pointer"
                          >
                            <X className="h-3 w-3 stroke-[2.5]" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="sticker-card-sm bg-peach p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                      <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
                      Wants to learn
                    </h2>
                    <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
                      {learnSkills.length}
                    </span>
                  </div>
                  {learnSkills.length === 0 ? (
                    <p className="mt-3 text-xs font-medium text-ink/70">
                      Add at least one subject you want to improve.
                    </p>
                  ) : (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {learnSkills.map((skill) => (
                        <li
                          key={skill.id}
                          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink"
                        >
                          <span>{skill.skill_name}</span>
                          <span className="text-muted-foreground">
                            · {skill.proficiency}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill.id)}
                            disabled={isMutatingSkill}
                            aria-label={`Remove ${skill.skill_name}`}
                            className="ml-0.5 rounded-full p-0.5 hover:bg-coral-soft cursor-pointer"
                          >
                            <X className="h-3 w-3 stroke-[2.5]" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {completeError ? (
                <div
                  role="alert"
                  className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-xs font-bold text-ink"
                >
                  {completeError}
                </div>
              ) : null}

              <div className="flex flex-col-reverse gap-3 border-t-2 border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => setStep(2)}
                  disabled={isCompleting}
                  className="w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
                  <span>Back</span>
                </Button>

                <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
                  <span
                    className={`text-center text-xs font-extrabold sm:text-right ${
                      isReadyToFinish ? "text-teal" : "text-muted-foreground"
                    }`}
                  >
                    {isReadyToFinish
                      ? "✓ Ready for campus dashboard"
                      : "Add 1 teach + 1 learn skill"}
                  </span>
                  <Button
                    type="button"
                    variant="lavender"
                    size="lg"
                    onClick={handleCompleteOnboarding}
                    isLoading={isCompleting}
                    loadingText="Finishing..."
                    className="w-full sm:w-auto sm:min-w-[210px]"
                  >
                    <span>Go to dashboard</span>
                    <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                  </Button>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
