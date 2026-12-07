export const SKILL_CATEGORIES = [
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

export const DASHBOARD_CATEGORIES: readonly DashboardCategoryFilter[] = [
  "All",
  ...SKILL_CATEGORIES,
];

export function isValidSkillCategory(value: string): value is SkillCategory {
  return (SKILL_CATEGORIES as readonly string[]).includes(value);
}

export function inferSkillCategory(skillName: string): SkillCategory {
  const normalized = skillName.toLowerCase();

  if (
    /(python|javascript|typescript|react|next|node|java|c\+\+|coding|programming|sql|web|app|data structure|algorithm|git|rust|go|html|css)/.test(
      normalized
    )
  ) {
    return "Coding";
  }
  if (
    /(math|calculus|algebra|geometry|statistic|probability|trigonometry|discrete)/.test(
      normalized
    )
  ) {
    return "Maths";
  }
  if (/(english|writing|essay|grammar|literature|reading|ielts|toefl)/.test(normalized)) {
    return "English";
  }
  if (
    /(physics|chemistry|biology|science|electronics|mechanics|thermodynamics)/.test(
      normalized
    )
  ) {
    return "Science";
  }
  if (/(design|figma|ui|ux|photoshop|illustrator|video|editing|art|drawing)/.test(normalized)) {
    return "Design";
  }
  if (/(speaking|presentation|debate|interview|communication|leadership)/.test(normalized)) {
    return "Communication";
  }
  if (/(finance|accounting|marketing|economics|excel|business|management)/.test(normalized)) {
    return "Business";
  }
  if (/(hindi|spanish|french|german|japanese|korean|marathi|tamil|language)/.test(normalized)) {
    return "Languages";
  }

  return "Other";
}
