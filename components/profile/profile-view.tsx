"use client";

/**
 * Personal Profile Studio coordinator managing live preview sync, banner themes,
 * editable details, shared skills studio, received reviews, and avatar modal.
 */

import { Pencil, Sparkles, Star } from "lucide-react";
import {
  useActionState,
  useState,
  useTransition,
  type ReactElement,
} from "react";

import {
  updateBannerThemeAction,
  updateProfileAction,
  type ProfileUpdateState,
} from "@/app/profile/actions";
import { AvatarEditorModal } from "@/components/profile/avatar-editor-modal";
import {
  ProfileDetailsForm,
  type ProfileFormValues,
} from "@/components/profile/profile-details-form";
import {
  ProfilePreviewCard,
  type ProfileEditorTab,
} from "@/components/profile/profile-preview-card";
import { ProfileReviewsList } from "@/components/profile/profile-reviews-list";
import { SkillComposerForm } from "@/components/skills/skill-composer-form";
import { SkillPillCard } from "@/components/skills/skill-pill-card";
import { useSkillsManager } from "@/hooks/use-skills-manager";
import {
  BANNER_PRESETS,
  getRandomOtherBannerTheme,
  type BannerThemeId,
} from "@/lib/profile/banners";
import { YEAR_OPTIONS } from "@/lib/profile/constants";
import { getProfileInitials } from "@/lib/profile/identity";
import type { Profile, ProfileReviewItem, UserSkill } from "@/types/database";

const INITIAL_UPDATE_STATE: ProfileUpdateState = { status: "idle" };

function str(value: string | null | undefined): string {
  return value ?? "";
}

function buildInitialFormValues(profile: Profile): ProfileFormValues {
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

interface ProfileViewProps {
  profile: Profile;
  initialSkills: UserSkill[];
  initialBanner: BannerThemeId;
  averageRating?: number | null;
  reviewsCount?: number;
  reviews?: ProfileReviewItem[];
}

function EditorTabStrip({
  activeTab,
  skillsCount,
  reviewsCount,
  onSelectTab,
}: {
  activeTab: ProfileEditorTab;
  skillsCount: number;
  reviewsCount: number;
  onSelectTab: (tab: ProfileEditorTab) => void;
}): ReactElement {
  const tabs: {
    id: ProfileEditorTab;
    label: string;
    icon: typeof Pencil;
  }[] = [
    { id: "details", label: "Edit details", icon: Pencil },
    { id: "skills", label: `Edit skills (${skillsCount})`, icon: Sparkles },
    { id: "reviews", label: `Reviews (${reviewsCount})`, icon: Star },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink/10 pb-4">
      <div className="flex items-center gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
              activeTab === id
                ? "bg-lavender text-ink"
                : "bg-surface text-ink"
            }`}
          >
            <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function ProfileReviewsTab({
  averageRating,
  reviewsCount,
  reviews,
}: {
  averageRating: number | null;
  reviewsCount: number;
  reviews: readonly ProfileReviewItem[];
}): ReactElement {
  return (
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

      <ProfileReviewsList
        reviews={reviews}
        emptyMessage="Complete skill swaps with campus peers to start collecting 5-star reviews."
      />
    </div>
  );
}

/**
 * Renders the interactive Profile Studio page workspace.
 */
export function ProfileView({
  profile,
  initialSkills,
  initialBanner,
  averageRating = null,
  reviewsCount = 0,
  reviews = [],
}: ProfileViewProps): ReactElement {
  const [bannerTheme, setBannerTheme] = useState<BannerThemeId>(initialBanner);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile.avatar_url ?? null
  );
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileEditorTab>("details");
  const [formValues, setFormValues] = useState<ProfileFormValues>(() =>
    buildInitialFormValues(profile)
  );
  const [, startBannerTransition] = useTransition();

  const skillsManager = useSkillsManager(initialSkills);
  const [updateState, updateAction, isSavingProfile] = useActionState(
    updateProfileAction,
    INITIAL_UPDATE_STATE
  );

  const preset = BANNER_PRESETS[bannerTheme];
  const displayName =
    [formValues.firstName.trim(), formValues.lastName.trim()]
      .filter(Boolean)
      .join(" ") ||
    profile.full_name ||
    "Campus Student";
  const initials = getProfileInitials(
    { first_name: formValues.firstName.trim(), last_name: formValues.lastName.trim() },
    displayName
  );
  const yearLabel =
    YEAR_OPTIONS.find((opt) => opt.value === formValues.yearOfStudy)?.label ??
    null;

  function handleSelectBanner(nextTheme: BannerThemeId): void {
    setBannerTheme(nextTheme);
    startBannerTransition(async () => {
      await updateBannerThemeAction(nextTheme);
    });
  }

  return (
    <div className="grid items-start gap-8 lg:grid-cols-12">
      <ProfilePreviewCard
        displayName={displayName}
        handle={`@${profile.email.split("@")[0]}`}
        initials={initials}
        avatarUrl={avatarUrl}
        hasIdCard={Boolean(profile.id_card_photo_path)}
        yearLabel={yearLabel}
        department={formValues.department}
        campusName={formValues.campusName}
        bio={formValues.bio}
        bannerTheme={bannerTheme}
        averageRating={averageRating}
        reviewsCount={reviewsCount}
        teachSkills={skillsManager.teachSkills}
        learnSkills={skillsManager.learnSkills}
        activeTab={activeTab}
        onSelectBanner={handleSelectBanner}
        onShuffleBanner={() =>
          handleSelectBanner(getRandomOtherBannerTheme(bannerTheme))
        }
        onOpenAvatarModal={() => setIsAvatarModalOpen(true)}
        onSelectTab={setActiveTab}
      />

      <div className="space-y-6 lg:col-span-7">
        <EditorTabStrip
          activeTab={activeTab}
          skillsCount={skillsManager.skills.length}
          reviewsCount={reviewsCount}
          onSelectTab={setActiveTab}
        />

        {activeTab === "details" ? (
          <ProfileDetailsForm
            values={formValues}
            state={updateState}
            isSaving={isSavingProfile}
            formAction={updateAction}
            onChange={(field, value) =>
              setFormValues((prev) => ({ ...prev, [field]: value }))
            }
          />
        ) : null}

        {activeTab === "skills" ? (
          <div className="space-y-6">
            <SkillComposerForm
              inputId="profile-skill-name"
              skills={skillsManager.skills}
              skillName={skillsManager.skillName}
              skillType={skillsManager.skillType}
              proficiency={skillsManager.proficiency}
              skillError={skillsManager.skillError}
              isMutating={skillsManager.isMutatingSkill}
              onSkillNameChange={skillsManager.setSkillName}
              onSkillTypeChange={skillsManager.setSkillType}
              onProficiencyChange={skillsManager.setProficiency}
              onSubmitSkill={skillsManager.submitSkill}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <SkillPillCard
                variant="teach"
                skills={skillsManager.teachSkills}
                emptyMessage="No teaching skills added yet."
                isMutating={skillsManager.isMutatingSkill}
                onRemove={skillsManager.removeSkill}
              />
              <SkillPillCard
                variant="learn"
                skills={skillsManager.learnSkills}
                emptyMessage="No learning goals added yet."
                isMutating={skillsManager.isMutatingSkill}
                onRemove={skillsManager.removeSkill}
              />
            </div>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <ProfileReviewsTab
            averageRating={averageRating}
            reviewsCount={reviewsCount}
            reviews={reviews}
          />
        ) : null}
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
