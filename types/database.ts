/**
 * Supabase Database schema definitions.
 * Keep strictly synchronized with SQL migrations under supabase/migrations/.
 */

import type { BannerThemeId } from "@/lib/profile/banners";
import type { SkillCategory } from "@/lib/skills/categories";
import type {
  CampusPeerItem,
  Gender,
  PreferredPeerGender,
  SkillProficiency,
  SkillType,
  StudentPublicProfile,
  SwapRequestWithPeer,
  SwapStatus,
} from "@/types/domain";

export type {
  CampusPeerItem,
  CampusPeerSkillTag,
  Gender,
  PreferredPeerGender,
  ProfileReviewItem,
  SkillProficiency,
  SkillType,
  StudentPublicProfile,
  SwapMessage,
  SwapRequestWithPeer,
  SwapStatus,
  SwapUsageLimits,
} from "@/types/domain";

// Using `type` aliases (not `interface`) is required so PostgREST GenericTable
// recognizes implicit index signatures for Row / Insert / Update types.
type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  first_name: string | null;
  last_name: string | null;
  gender?: Gender | null;
  preferred_peer_gender?: PreferredPeerGender;
  date_of_birth: string | null;
  phone: string | null;
  address: string | null;
  street_address: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  campus_name: string | null;
  department: string | null;
  year_of_study: number | null;
  student_id: string | null;
  id_card_photo_path: string | null;
  avatar_url?: string | null;
  banner_theme?: BannerThemeId | null;
  bio: string | null;
  onboarding_completed: boolean;
  onboarding_step: number;
  created_at: string;
  updated_at: string;
};

type ProfileInsert = Pick<ProfileRow, "id" | "email"> &
  Partial<Omit<ProfileRow, "id" | "email">>;

type UserSkillRow = {
  id: string;
  user_id: string;
  skill_name: string;
  category: SkillCategory;
  skill_type: SkillType;
  proficiency: SkillProficiency;
  created_at: string;
};

type UserSkillInsert = Pick<
  UserSkillRow,
  "user_id" | "skill_name" | "skill_type" | "proficiency"
> &
  Partial<Pick<UserSkillRow, "id" | "category" | "created_at">>;

type SwapRequestRow = {
  id: string;
  requester_id: string;
  recipient_id: string;
  offered_skill: string;
  requested_skill: string;
  cover_letter: string | null;
  status: SwapStatus;
  created_at: string;
  updated_at: string;
  responded_at: string | null;
};

type SwapRequestInsert = Pick<
  SwapRequestRow,
  "requester_id" | "recipient_id" | "offered_skill" | "requested_skill"
> &
  Partial<
    Omit<
      SwapRequestRow,
      "requester_id" | "recipient_id" | "offered_skill" | "requested_skill"
    >
  >;

type SwapMessageRow = {
  id: string;
  swap_id: string;
  sender_id: string;
  body: string;
  created_at: string;
};

type SwapMessageInsert = Pick<
  SwapMessageRow,
  "swap_id" | "sender_id" | "body"
> &
  Partial<Pick<SwapMessageRow, "id" | "created_at">>;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow;
        Insert: ProfileInsert;
        Update: Partial<ProfileRow>;
        Relationships: [];
      };
      user_skills: {
        Row: UserSkillRow;
        Insert: UserSkillInsert;
        Update: Partial<UserSkillRow>;
        Relationships: [
          {
            foreignKeyName: "user_skills_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      swap_requests: {
        Row: SwapRequestRow;
        Insert: SwapRequestInsert;
        Update: Partial<SwapRequestRow>;
        Relationships: [];
      };
      swap_messages: {
        Row: SwapMessageRow;
        Insert: SwapMessageInsert;
        Update: Partial<SwapMessageRow>;
        Relationships: [
          {
            foreignKeyName: "swap_messages_swap_id_fkey";
            columns: ["swap_id"];
            isOneToOne: false;
            referencedRelation: "swap_requests";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      list_campus_peers: {
        Args: {
          p_skill_type: SkillType;
          p_category?: string | null;
          p_limit?: number;
          p_offset?: number;
          p_scope?: "campus" | "all";
        };
        Returns: CampusPeerItem[];
      };
      create_swap_request: {
        Args: {
          p_recipient_id: string;
          p_offered_skill: string;
          p_requested_skill: string;
          p_cover_letter?: string | null;
        };
        Returns: string;
      };
      respond_to_swap_request: {
        Args: {
          p_request_id: string;
          p_action: "accept" | "decline" | "cancel" | "complete";
        };
        Returns: SwapStatus;
      };
      list_my_swaps: {
        Args: Record<string, never>;
        Returns: SwapRequestWithPeer[];
      };
      get_student_public_profile: {
        Args: {
          p_user_id: string;
        };
        Returns: StudentPublicProfile[];
      };
      complete_swap_and_review: {
        Args: {
          p_swap_id: string;
          p_rating: number;
          p_review_text?: string | null;
        };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type UserSkill = Database["public"]["Tables"]["user_skills"]["Row"];
