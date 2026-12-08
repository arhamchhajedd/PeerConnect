/**
 * Pastel gradient banner presets and deterministic theme selection for student profiles.
 */

const HASH_MULTIPLIER = 31;
const DEFAULT_BANNER_THEME = "sky" as const;

export const BANNER_THEMES = [
  "sky",
  "pink",
  "peach",
  "mint",
  "lavender",
] as const;

export type BannerThemeId = (typeof BANNER_THEMES)[number];

export interface BannerPreset {
  id: BannerThemeId;
  label: string;
  gradientClass: string;
  avatarBgClass: string;
  accentTextClass: string;
  swatchClass: string;
}

export const BANNER_PRESETS: Record<BannerThemeId, BannerPreset> = {
  sky: {
    id: "sky",
    label: "Sky",
    gradientClass:
      "bg-[linear-gradient(180deg,#A6E1FF_0%,#DCF3FF_55%,#FFFFFF_100%)]",
    avatarBgClass: "bg-[#D9F1FF] text-[#0E4F78]",
    accentTextClass: "text-[#0EA5E9]",
    swatchClass: "bg-[#A6E1FF]",
  },
  pink: {
    id: "pink",
    label: "Rose",
    gradientClass:
      "bg-[linear-gradient(180deg,#FFB8D4_0%,#FFE3EE_55%,#FFFFFF_100%)]",
    avatarBgClass: "bg-[#FFE0EC] text-[#831843]",
    accentTextClass: "text-[#EC4899]",
    swatchClass: "bg-[#FFB8D4]",
  },
  peach: {
    id: "peach",
    label: "Peach",
    gradientClass:
      "bg-[linear-gradient(180deg,#FFC999_0%,#FFEBDA_55%,#FFFFFF_100%)]",
    avatarBgClass: "bg-[#FFE6D0] text-[#7C2D12]",
    accentTextClass: "text-[#F97316]",
    swatchClass: "bg-[#FFC999]",
  },
  mint: {
    id: "mint",
    label: "Mint",
    gradientClass:
      "bg-[linear-gradient(180deg,#9DF0DE_0%,#DCFBF4_55%,#FFFFFF_100%)]",
    avatarBgClass: "bg-[#D4F8F0] text-[#115E59]",
    accentTextClass: "text-[#14B8A6]",
    swatchClass: "bg-[#9DF0DE]",
  },
  lavender: {
    id: "lavender",
    label: "Lavender",
    gradientClass:
      "bg-[linear-gradient(180deg,#D2B5FF_0%,#F0E5FF_55%,#FFFFFF_100%)]",
    avatarBgClass: "bg-[#ECE0FF] text-[#4C1D95]",
    accentTextClass: "text-[#8B5CF6]",
    swatchClass: "bg-[#D2B5FF]",
  },
};

/**
 * Type guard validating whether an unknown value is a supported banner theme ID.
 */
export function isValidBannerTheme(value: unknown): value is BannerThemeId {
  return (
    typeof value === "string" &&
    (BANNER_THEMES as readonly string[]).includes(value)
  );
}

/**
 * Picks a deterministic default light-gradient banner for a user when none is saved yet.
 */
export function getDefaultBannerTheme(seed: string): BannerThemeId {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * HASH_MULTIPLIER + seed.charCodeAt(i)) | 0;
  }
  const index = Math.abs(hash) % BANNER_THEMES.length;
  return BANNER_THEMES[index] ?? DEFAULT_BANNER_THEME;
}

/**
 * Returns a random banner theme different from the current selection.
 */
export function getRandomOtherBannerTheme(
  current: BannerThemeId
): BannerThemeId {
  const candidates = BANNER_THEMES.filter((theme) => theme !== current);
  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index] ?? DEFAULT_BANNER_THEME;
}
