export const BANNER_THEMES = ["sky", "pink", "peach", "mint", "lavender"] as const;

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
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return BANNER_THEMES[Math.abs(hash) % BANNER_THEMES.length];
}

export function getRandomOtherBannerTheme(current: BannerThemeId): BannerThemeId {
  const candidates = BANNER_THEMES.filter((t) => t !== current);
  return candidates[Math.floor(Math.random() * candidates.length)] ?? "sky";
}
