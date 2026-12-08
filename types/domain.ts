/**
 * Shared domain types for PeerConnect skills, peers, swaps, messages, and reviews.
 * Kept separate from raw Supabase table definitions for clarity and maintainability.
 */

import type { BannerThemeId } from "@/lib/profile/banners";
import type { SkillCategory } from "@/lib/skills/categories";

export type SkillType = "teach" | "learn";
export type SkillProficiency = "beginner" | "intermediate" | "advanced";
export type Gender = "male" | "female" | "other" | "prefer_not_to_say";
export type PreferredPeerGender = "all" | "male" | "female";
export type SwapStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "completed";

export interface SwapRequestWithPeer {
  id: string;
  requester_id: string;
  recipient_id: string;
  offered_skill: string;
  requested_skill: string;
  cover_letter: string | null;
  status: SwapStatus;
  created_at: string;
  responded_at: string | null;
  peer_id: string;
  peer_name: string;
  peer_campus: string | null;
  peer_department: string | null;
  peer_year: number | null;
  peer_avatar_url: string | null;
  peer_has_id_card: boolean;
  has_reviewed?: boolean;
}

export interface ProfileReviewItem {
  id: string;
  rating: number;
  review_text: string | null;
  created_at: string;
  reviewer_id: string;
  reviewer_name: string;
  reviewer_avatar_url: string | null;
  offered_skill: string;
  requested_skill: string;
}

export interface SwapMessage {
  id: string;
  swap_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface StudentPublicProfile {
  user_id: string;
  display_name: string;
  campus_name: string | null;
  department: string | null;
  year_of_study: number | null;
  city: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_theme: BannerThemeId | null;
  has_id_card: boolean;
  completed_swaps_count: number;
  average_rating?: number | null;
  reviews_count?: number;
  reviews?: ProfileReviewItem[];
  teach_skills: CampusPeerSkillTag[];
  learn_skills: CampusPeerSkillTag[];
  joined_at: string;
}

export interface SwapUsageLimits {
  dailyUsed: number;
  dailyLimit: number;
  pendingUsed: number;
  pendingLimit: number;
  activeUsed: number;
  activeLimit: number;
}

export interface CampusPeerSkillTag {
  id: string;
  skill_name: string;
  category: SkillCategory;
  proficiency: SkillProficiency;
}

export interface CampusPeerItem {
  user_id: string;
  display_name: string;
  campus_name: string;
  department: string | null;
  year_of_study: number | null;
  bio: string | null;
  has_id_card: boolean;
  avatar_url?: string | null;
  skill_type: SkillType;
  skills: CampusPeerSkillTag[];
  latest_skill_at: string;
}
