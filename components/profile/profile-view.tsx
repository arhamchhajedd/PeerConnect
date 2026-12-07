"use client";

import {
  BadgeCheck,
  BookOpen,
  Camera,
  CheckCircle2,
  Pencil,
  Plus,
  Shuffle,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useState, useTransition } from "react";

import { addSkillAction, removeSkillAction } from "@/app/onboarding/actions";
import {
  updateBannerThemeAction,
  updateProfileAction,
  type ProfileUpdateState,
} from "@/app/profile/actions";
import { AvatarEditorModal } from "@/components/profile/avatar-editor-modal";
import { Button } from "@/components/ui/button";
import { InputField } from "@/components/ui/input";
import { StickerSelect } from "@/components/ui/select";
import { formatShortDate } from "@/lib/format/date";
import {
  BANNER_PRESETS,
  BANNER_THEMES,
  getRandomOtherBannerTheme,
  type BannerThemeId,
} from "@/lib/profile/banners";
import type {
  Profile,
  ProfileReviewItem,
  SkillProficiency,
  SkillType,
  UserSkill,
} from "@/types/database";

const INITIAL_UPDATE_STATE: ProfileUpdateState = { status: "idle" };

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

const PROFICIENCY_OPTIONS: { value: SkillProficiency; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

interface ProfileViewProps {
  profile: Profile;
  initialSkills: UserSkill[];
  initialBanner: BannerThemeId;
  averageRating?: number | null;
  reviewsCount?: number;
  reviews?: ProfileReviewItem[];
}

export function ProfileView({
  profile,
  initialSkills,
  initialBanner,
  averageRating = null,
  reviewsCount = 0,
  reviews = [],
}: ProfileViewProps) {
  const [bannerTheme, setBannerTheme] = useState<BannerThemeId>(initialBanner);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile.avatar_url ?? null
  );
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [activeEditorTab, setActiveEditorTab] = useState<
    "details" | "skills" | "reviews"
  >("details");
  const [, startBannerTransition] = useTransition();

  // Editable Profile fields (live-synced to preview card!)
  const [firstName, setFirstName] = useState(profile.first_name ?? "");
  const [lastName, setLastName] = useState(profile.last_name ?? "");
  const [gender, setGender] = useState(profile.gender ?? "");
  const [dateOfBirth, setDateOfBirth] = useState(profile.date_of_birth ?? "");
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [streetAddress, setStreetAddress] = useState(
    profile.street_address ?? ""
  );
  const [city, setCity] = useState(profile.city ?? "");
  const [stateRegion, setStateRegion] = useState(profile.state ?? "");
  const [postalCode, setPostalCode] = useState(profile.postal_code ?? "");
  const [campusName, setCampusName] = useState(profile.campus_name ?? "");
  const [department, setDepartment] = useState(profile.department ?? "");
  const [yearOfStudy, setYearOfStudy] = useState(
    profile.year_of_study ? String(profile.year_of_study) : ""
  );
  const [studentId, setStudentId] = useState(profile.student_id ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");

  // Skills editor state
  const [skills, setSkills] = useState<UserSkill[]>(initialSkills);
  const [skillName, setSkillName] = useState("");
  const [skillType, setSkillType] = useState<SkillType>("teach");
  const [proficiency, setProficiency] =
    useState<SkillProficiency>("intermediate");
  const [skillError, setSkillError] = useState<string | null>(null);
  const [isMutatingSkill, startSkillTransition] = useTransition();

  const [updateState, updateAction, isSavingProfile] = useActionState(
    updateProfileAction,
    INITIAL_UPDATE_STATE
  );

  const preset = BANNER_PRESETS[bannerTheme];
  const displayName =
    [firstName.trim(), lastName.trim()].filter(Boolean).join(" ") ||
    profile.full_name ||
    "Campus Student";
  const initials =
    [firstName.trim()[0], lastName.trim()[0]]
      .filter(Boolean)
      .join("")
      .toUpperCase() || displayName.slice(0, 2).toUpperCase();
  const handle = `@${profile.email.split("@")[0]}`;
  const yearLabel =
    YEAR_OPTIONS.find((y) => y.value === yearOfStudy)?.label ?? null;

  const teachSkills = skills.filter((s) => s.skill_type === "teach");
  const learnSkills = skills.filter((s) => s.skill_type === "learn");

  function handleSelectBanner(nextTheme: BannerThemeId) {
    setBannerTheme(nextTheme);
    startBannerTransition(async () => {
      await updateBannerThemeAction(nextTheme);
    });
  }

  function handleShuffleBanner() {
    const nextTheme = getRandomOtherBannerTheme(bannerTheme);
    handleSelectBanner(nextTheme);
  }

  function handleAddSkill(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = skillName.trim();
    if (!trimmed) {
      setSkillError("Enter a skill or subject name.");
      return;
    }
    setSkillError(null);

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

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      {/* Left Column: Reference-Inspired Airy Light-Gradient Profile Card */}
      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <article className="animate-fade-up overflow-hidden rounded-[32px] border-2 border-ink bg-surface shadow-[6px_6px_0_#141414]">
          {/* Soft Light Pastel Gradient Banner fading cleanly into white */}
          <div
            className={`relative z-0 h-36 w-full transition-all duration-300 ${preset.gradientClass}`}
          >
            {/* Banner Picker & Shuffle Controls */}
            <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/85 px-2.5 py-1.5 backdrop-blur-sm">
              {BANNER_THEMES.map((themeId) => {
                const item = BANNER_PRESETS[themeId];
                const active = bannerTheme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    aria-label={`Use ${item.label} banner`}
                    title={item.label}
                    onClick={() => handleSelectBanner(themeId)}
                    className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                      item.swatchClass
                    } ${
                      active
                        ? "scale-115 border-ink ring-2 ring-ink/20"
                        : "border-ink/25 hover:scale-110"
                    }`}
                  />
                );
              })}
              <button
                type="button"
                onClick={handleShuffleBanner}
                aria-label="Randomize banner gradient"
                title="Randomize banner"
                className="ml-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-ink/75 transition-colors hover:bg-ink/10 hover:text-ink cursor-pointer"
              >
                <Shuffle className="h-3 w-3 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Card Body — relative z-10 keeps avatar cleanly above the gradient banner */}
          <div className="relative z-10 -mt-12 px-6 pb-6">
            {/* Overlapping Circular Avatar with PFP Upload Button */}
            <div className="flex items-end justify-between">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  aria-label="Update profile photo"
                  className={`group relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-surface text-2xl font-extrabold shadow-sm ring-2 ring-ink/15 cursor-pointer ${preset.avatarBgClass}`}
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt={`${displayName} profile photo`}
                      width={112}
                      height={112}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Camera className="h-5 w-5 stroke-[2.5]" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAvatarModalOpen(true)}
                  aria-label="Change profile picture"
                  title="Change photo"
                  className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-[2px_2px_0_#141414] transition-transform hover:scale-105 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleShuffleBanner}
                className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-surface-muted/70 px-3 py-1 text-[11px] font-bold text-ink transition-colors hover:bg-cream cursor-pointer"
              >
                <Shuffle className="h-3 w-3" />
                <span>Shuffle banner</span>
              </button>
            </div>

            {/* Name + Verified Badge + Role Pills */}
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink">
                  {displayName}
                </h1>
                {profile.id_card_photo_path ? (
                  <BadgeCheck
                    aria-label="College ID uploaded"
                    className={`h-5 w-5 shrink-0 ${preset.accentTextClass}`}
                  />
                ) : null}
                {yearLabel ? (
                  <span className="rounded-full bg-mustard px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                    {yearLabel}
                  </span>
                ) : null}
                {averageRating !== null && reviewsCount > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-ink bg-cream px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                    <Star className="h-3 w-3 fill-mustard text-ink stroke-[2]" />
                    <span>{averageRating.toFixed(1)}</span>
                    <span className="opacity-70">({reviewsCount})</span>
                  </span>
                ) : null}
                <span className="rounded-full bg-coral px-2.5 py-0.5 text-[11px] font-extrabold text-ink">
                  Peer
                </span>
              </div>

              <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                {handle}
              </p>
            </div>

            {/* Academic Role & Bio */}
            <div className="mt-4 space-y-1.5">
              <p className="text-sm font-bold text-ink">
                {[department.trim(), campusName.trim()]
                  .filter(Boolean)
                  .join(" — ") || "Campus Student"}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {bio.trim()
                  ? bio.trim()
                  : "Add a short bio on the right so campus peers know how you like to swap skills."}
              </p>
            </div>

            {/* Skills Section — Soft Clean Chips like Reference */}
            <div className="mt-5 space-y-2.5">
              <p className="text-xs font-bold text-muted-foreground">Skills</p>
              {skills.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No skills added yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {teachSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-xl bg-[#F3F4F6] px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      {skill.skill_name}
                    </span>
                  ))}
                  {learnSkills.map((skill) => (
                    <span
                      key={skill.id}
                      className="rounded-xl bg-peach/65 px-3 py-1.5 text-xs font-semibold text-ink"
                    >
                      Learning: {skill.skill_name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Two-Button Bottom Action Row (matching reference) */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setActiveEditorTab("skills")}
                className={`h-11 rounded-2xl border-2 text-xs font-extrabold transition-colors cursor-pointer ${
                  activeEditorTab === "skills"
                    ? "border-ink bg-cream text-ink"
                    : "border-ink/20 bg-surface text-ink hover:border-ink"
                }`}
              >
                Manage skills
              </button>
              <button
                type="button"
                onClick={() => setActiveEditorTab("details")}
                className="h-11 rounded-2xl border-2 border-ink bg-charcoal text-xs font-extrabold text-white transition-colors hover:bg-[#2e2e2e] cursor-pointer"
              >
                Edit details
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* Right Column: Open, Spacious Profile & Skills Editor */}
      <div className="space-y-6 lg:col-span-7">
        {/* Editor Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/10 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveEditorTab("details")}
              className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
                activeEditorTab === "details"
                  ? "bg-lavender text-ink"
                  : "bg-surface text-ink"
              }`}
            >
              <Pencil className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Edit details</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEditorTab("skills")}
              className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
                activeEditorTab === "skills"
                  ? "bg-lavender text-ink"
                  : "bg-surface text-ink"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Edit skills ({skills.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveEditorTab("reviews")}
              className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
                activeEditorTab === "reviews"
                  ? "bg-lavender text-ink"
                  : "bg-surface text-ink"
              }`}
            >
              <Star className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Reviews ({reviewsCount})</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Edit Personal & College Details */}
        {activeEditorTab === "details" ? (
          <form action={updateAction} noValidate className="space-y-7">
            {updateState.status === "success" && updateState.message ? (
              <div
                role="status"
                className="flex items-center gap-2 rounded-2xl border-2 border-ink bg-mint px-4 py-3 text-sm font-extrabold text-ink"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[2.5]" />
                <span>{updateState.message}</span>
              </div>
            ) : null}

            {updateState.status === "error" && updateState.message ? (
              <div
                role="alert"
                className="rounded-2xl border-2 border-ink bg-coral-soft px-4 py-3 text-sm font-bold text-ink"
              >
                {updateState.message}
              </div>
            ) : null}

            {/* Personal Details */}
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
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.firstName}
                />
                <InputField
                  id="profile-last-name"
                  name="lastName"
                  type="text"
                  label="Last name"
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.lastName}
                />
              </div>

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
                        disabled={isSavingProfile}
                        onClick={() => setGender(option.value)}
                        className={`sticker-pill h-10 px-3 text-xs font-extrabold cursor-pointer ${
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
                {updateState.fieldErrors?.gender ? (
                  <p role="alert" className="text-xs font-bold text-coral">
                    {updateState.fieldErrors.gender}
                  </p>
                ) : null}
              </fieldset>

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="profile-dob"
                  name="dateOfBirth"
                  type="date"
                  label="Date of birth"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.dateOfBirth}
                />
                <InputField
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  label="Phone number"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.phone}
                />
              </div>

              <InputField
                id="profile-street-address"
                name="streetAddress"
                type="text"
                label="Street address"
                placeholder="Hostel / Street address"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                required
                disabled={isSavingProfile}
                error={updateState.fieldErrors?.streetAddress}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <InputField
                  id="profile-city"
                  name="city"
                  type="text"
                  label="City"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.city}
                />

                <StickerSelect
                  id="profile-state"
                  name="state"
                  label="State"
                  placeholder="Select state"
                  options={STATE_OPTIONS}
                  value={stateRegion}
                  onChange={setStateRegion}
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.state}
                />

                <InputField
                  id="profile-postal-code"
                  name="postalCode"
                  type="text"
                  label="Postal / ZIP code"
                  placeholder="Postal code"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.postalCode}
                />
              </div>
            </div>

            {/* College Details */}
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
                value={campusName}
                onChange={(e) => setCampusName(e.target.value)}
                required
                disabled={isSavingProfile}
                error={updateState.fieldErrors?.campusName}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <InputField
                  id="profile-department"
                  name="department"
                  type="text"
                  label="Department / Major"
                  autoComplete="off"
                  placeholder="Enter your branch or major"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  required
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.department}
                />

                <InputField
                  id="profile-student-id"
                  name="studentId"
                  type="text"
                  label="Student ID (optional)"
                  autoComplete="off"
                  placeholder="Enter your roll or ID number"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  disabled={isSavingProfile}
                  error={updateState.fieldErrors?.studentId}
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
                  Year of study
                </legend>
                <input type="hidden" name="yearOfStudy" value={yearOfStudy} />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
                  {YEAR_OPTIONS.map((option) => {
                    const isSelected = yearOfStudy === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={isSelected}
                        disabled={isSavingProfile}
                        onClick={() => setYearOfStudy(option.value)}
                        className={`sticker-pill h-10 text-xs font-extrabold cursor-pointer ${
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
                {updateState.fieldErrors?.yearOfStudy ? (
                  <p role="alert" className="text-xs font-bold text-coral">
                    {updateState.fieldErrors.yearOfStudy}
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
                    {bio.length}/500
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  name="bio"
                  rows={3}
                  maxLength={500}
                  placeholder="Share a short intro about your strengths and what you want to learn"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={isSavingProfile}
                  className="w-full rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/45 focus:shadow-[3px_3px_0_#141414]"
                />
              </div>
            </div>

            <div className="flex justify-end border-t-2 border-ink/10 pt-5">
              <Button
                type="submit"
                size="lg"
                isLoading={isSavingProfile}
                loadingText="Saving changes..."
                className="w-full sm:w-auto sm:min-w-[200px]"
              >
                Save profile changes
              </Button>
            </div>
          </form>
        ) : activeEditorTab === "skills" ? (
          /* Tab 2: Manage Teach & Learn Skills */
          <div className="space-y-6">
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
                      ? "bg-coral text-ink"
                      : "bg-surface text-ink"
                  }`}
                >
                  I want to learn
                </button>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  placeholder={
                    skillType === "teach"
                      ? "Add a skill you can teach"
                      : "Add a skill you want to learn"
                  }
                  value={skillName}
                  onChange={(e) => setSkillName(e.target.value)}
                  disabled={isMutatingSkill}
                  className="h-11 flex-1 rounded-full border-2 border-ink bg-surface px-4 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/45"
                />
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

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.06em] text-ink">
                  Level
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PROFICIENCY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setProficiency(option.value)}
                      className={`rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold cursor-pointer ${
                        proficiency === option.value
                          ? "bg-charcoal text-white"
                          : "bg-surface text-ink hover:bg-peach"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </form>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sticker-card-sm bg-teal-soft p-4">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                  <BookOpen className="h-3.5 w-3.5 stroke-[2.5]" />
                  Can teach ({teachSkills.length})
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {teachSkills.map((skill) => (
                    <li
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink"
                    >
                      <span>
                        {skill.skill_name} · {skill.proficiency}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill.id)}
                        disabled={isMutatingSkill}
                        aria-label={`Remove ${skill.skill_name}`}
                        className="rounded-full p-0.5 hover:bg-coral-soft cursor-pointer"
                      >
                        <X className="h-3 w-3 stroke-[2.5]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="sticker-card-sm bg-peach p-4">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.06em] text-ink">
                  <Sparkles className="h-3.5 w-3.5 stroke-[2.5]" />
                  Wants to learn ({learnSkills.length})
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {learnSkills.map((skill) => (
                    <li
                      key={skill.id}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 py-1 text-xs font-extrabold text-ink"
                    >
                      <span>
                        {skill.skill_name} · {skill.proficiency}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill.id)}
                        disabled={isMutatingSkill}
                        aria-label={`Remove ${skill.skill_name}`}
                        className="rounded-full p-0.5 hover:bg-coral-soft cursor-pointer"
                      >
                        <X className="h-3 w-3 stroke-[2.5]" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* Tab 3: Reviews Received */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-ink bg-cream px-5 py-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                  Your peer rating
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-ink">
                  {averageRating !== null && reviewsCount > 0
                    ? `${averageRating.toFixed(1)} / 5.0`
                    : "No ratings yet"}
                </p>
              </div>
              <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold text-ink">
                {reviewsCount} {reviewsCount === 1 ? "review" : "reviews"}
              </span>
            </div>

            {reviews.length === 0 ? (
              <p className="rounded-2xl border-2 border-dashed border-ink/30 bg-surface px-5 py-10 text-center text-sm font-medium text-muted-foreground">
                Complete skill swaps with campus peers to start collecting 5-star
                reviews.
              </p>
            ) : (
              <ul className="space-y-3">
                {reviews.map((rev) => (
                  <li
                    key={rev.id}
                    className="sticker-card-sm bg-surface p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Link
                        href={`/students/${rev.reviewer_id}`}
                        className="text-sm font-extrabold text-ink hover:underline"
                      >
                        {rev.reviewer_name}
                      </Link>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 stroke-[2] ${
                              star <= rev.rating
                                ? "fill-mustard text-ink"
                                : "fill-surface-muted text-ink/25"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-1 text-[11px] font-bold text-muted-foreground">
                      Swap: {rev.offered_skill} ⇄ {rev.requested_skill} ·{" "}
                      {formatShortDate(rev.created_at)}
                    </p>
                    {rev.review_text ? (
                      <p className="mt-2 text-sm font-medium leading-relaxed text-ink">
                        {rev.review_text}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <AvatarEditorModal
        isOpen={isAvatarModalOpen}
        currentAvatarUrl={avatarUrl}
        initials={initials}
        avatarBgClass={preset.avatarBgClass}
        onClose={() => setIsAvatarModalOpen(false)}
        onSaved={(nextUrl) => setAvatarUrl(nextUrl)}
      />
    </div>
  );
}
