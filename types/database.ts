import type { BannerThemeId } from "@/lib/profile/banners";
import type { SkillCategory } from "@/lib/skills/categories";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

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

/**
 * Supabase Database schema types.
 * Keep this synchronized with SQL migrations under supabase/migrations/.
 */
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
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
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          gender?: Gender | null;
          preferred_peer_gender?: PreferredPeerGender;
          date_of_birth?: string | null;
          phone?: string | null;
          address?: string | null;
          street_address?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          campus_name?: string | null;
          department?: string | null;
          year_of_study?: number | null;
          student_id?: string | null;
          id_card_photo_path?: string | null;
          avatar_url?: string | null;
          banner_theme?: BannerThemeId | null;
          bio?: string | null;
          onboarding_completed?: boolean;
          onboarding_step?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          first_name?: string | null;
          last_name?: string | null;
          gender?: Gender | null;
          preferred_peer_gender?: PreferredPeerGender;
          date_of_birth?: string | null;
          phone?: string | null;
          address?: string | null;
          street_address?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          campus_name?: string | null;
          department?: string | null;
          year_of_study?: number | null;
          student_id?: string | null;
          id_card_photo_path?: string | null;
          avatar_url?: string | null;
          banner_theme?: BannerThemeId | null;
          bio?: string | null;
          onboarding_completed?: boolean;
          onboarding_step?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_skills: {
        Row: {
          id: string;
          user_id: string;
          skill_name: string;
          category: SkillCategory;
          skill_type: SkillType;
          proficiency: SkillProficiency;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          skill_name: string;
          category?: SkillCategory;
          skill_type: SkillType;
          proficiency: SkillProficiency;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          skill_name?: string;
          category?: SkillCategory;
          skill_type?: SkillType;
          proficiency?: SkillProficiency;
          created_at?: string;
        };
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
        Row: {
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
        Insert: {
          id?: string;
          requester_id: string;
          recipient_id: string;
          offered_skill: string;
          requested_skill: string;
          cover_letter?: string | null;
          status?: SwapStatus;
          created_at?: string;
          updated_at?: string;
          responded_at?: string | null;
        };
        Update: {
          id?: string;
          requester_id?: string;
          recipient_id?: string;
          offered_skill?: string;
          requested_skill?: string;
          cover_letter?: string | null;
          status?: SwapStatus;
          created_at?: string;
          updated_at?: string;
          responded_at?: string | null;
        };
        Relationships: [];
      };
      swap_messages: {
        Row: {
          id: string;
          swap_id: string;
          sender_id: string;
          body: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          swap_id: string;
          sender_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          swap_id?: string;
          sender_id?: string;
          body?: string;
          created_at?: string;
        };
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
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type UserSkill = Database["public"]["Tables"]["user_skills"]["Row"];
