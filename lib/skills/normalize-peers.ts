import type { SkillCategory } from "@/lib/skills/categories";
import type {
  CampusPeerItem,
  CampusPeerSkillTag,
  SkillProficiency,
  SkillType,
} from "@/types/database";

interface LegacyFlatPeerRow {
  skill_id?: string;
  user_id: string;
  display_name: string;
  campus_name: string;
  department: string | null;
  year_of_study: number | null;
  bio: string | null;
  has_id_card: boolean;
  avatar_url?: string | null;
  skill_type: SkillType;
  skills?: CampusPeerSkillTag[] | null;
  skill_name?: string;
  category?: SkillCategory;
  proficiency?: SkillProficiency;
  latest_skill_at?: string;
  created_at?: string;
}

/**
 * Guarantees one unique entry per student (keyed by user_id) and merges all
 * skill tags cleanly — handles both 0005 grouped RPC rows and 0004 flat rows.
 */
export function normalizeCampusPeers(
  rawRows: readonly LegacyFlatPeerRow[] | null | undefined,
  excludeUserId?: string
): CampusPeerItem[] {
  if (!rawRows || rawRows.length === 0) {
    return [];
  }

  const byUserId = new Map<string, CampusPeerItem>();

  for (const row of rawRows) {
    if (!row?.user_id) continue;
    if (excludeUserId && row.user_id === excludeUserId) continue;

    const incomingSkills: CampusPeerSkillTag[] = [];

    if (Array.isArray(row.skills)) {
      for (const s of row.skills) {
        if (s?.id && s?.skill_name) {
          incomingSkills.push(s);
        }
      }
    } else if (row.skill_name) {
      incomingSkills.push({
        id: row.skill_id ?? `${row.user_id}-${row.skill_name}`,
        skill_name: row.skill_name,
        category: row.category ?? "Other",
        proficiency: row.proficiency ?? "intermediate",
      });
    }

    const existing = byUserId.get(row.user_id);
    if (!existing) {
      byUserId.set(row.user_id, {
        user_id: row.user_id,
        display_name: row.display_name,
        campus_name: row.campus_name,
        department: row.department,
        year_of_study: row.year_of_study,
        bio: row.bio,
        has_id_card: Boolean(row.has_id_card),
        avatar_url: row.avatar_url ?? null,
        skill_type: row.skill_type,
        skills: incomingSkills,
        latest_skill_at: row.latest_skill_at ?? row.created_at ?? "",
      });
    } else {
      for (const tag of incomingSkills) {
        if (!existing.skills.some((s) => s.id === tag.id)) {
          existing.skills.push(tag);
        }
      }
    }
  }

  return Array.from(byUserId.values());
}
