/**
 * Skill category taxonomy, validation, and keyword-based category inference.
 */

const SKILL_CATEGORIES = [
  "Coding",
  "Maths",
  "English",
  "Science",
  "Design",
  "Communication",
  "Business",
  "Languages",
  "Other",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];
export type DashboardCategoryFilter = "All" | SkillCategory;

/** Category filter pills rendered on the peer discovery dashboard. */
export const DASHBOARD_CATEGORIES: readonly DashboardCategoryFilter[] = [
  "All",
  ...SKILL_CATEGORIES,
];

const CATEGORY_MATCHERS: readonly {
  readonly category: SkillCategory;
  readonly pattern: RegExp;
}[] = [
  {
    category: "Coding",
    pattern:
      /(python|javascript|typescript|react|next|node|java|c\+\+|coding|programming|sql|web|app|data structure|algorithm|git|rust|go|html|css)/,
  },
  {
    category: "Maths",
    pattern:
      /(math|calculus|algebra|geometry|statistic|probability|trigonometry|discrete)/,
  },
  {
    category: "English",
    pattern: /(english|writing|essay|grammar|literature|reading|ielts|toefl)/,
  },
  {
    category: "Science",
    pattern:
      /(physics|chemistry|biology|science|electronics|mechanics|thermodynamics)/,
  },
  {
    category: "Design",
    pattern:
      /(design|figma|ui|ux|photoshop|illustrator|video|editing|art|drawing)/,
  },
  {
    category: "Communication",
    pattern:
      /(speaking|presentation|debate|interview|communication|leadership)/,
  },
  {
    category: "Business",
    pattern:
      /(finance|accounting|marketing|economics|excel|business|management)/,
  },
  {
    category: "Languages",
    pattern:
      /(hindi|spanish|french|german|japanese|korean|marathi|tamil|language)/,
  },
];

/**
 * Type guard checking whether a string is a recognized skill category.
 */
export function isValidSkillCategory(value: string): value is SkillCategory {
  return (SKILL_CATEGORIES as readonly string[]).includes(value);
}

/**
 * Infers a skill category from a free-text skill name, defaulting to `"Other"`.
 */
export function inferSkillCategory(skillName: string): SkillCategory {
  const normalized = skillName.toLowerCase();
  const match = CATEGORY_MATCHERS.find(({ pattern }) =>
    pattern.test(normalized)
  );
  return match ? match.category : "Other";
}
