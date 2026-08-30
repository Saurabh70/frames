/**
 * Hand-written to mirror supabase/migrations. Regenerate from a linked project
 * any time with:  npm run db:types  (or `npx supabase gen types typescript`).
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_profiles: {
        Row: {
          id: string;
          user_id: string;
          display_name: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          display_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          display_name?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string | null;
          cover_image_url: string | null;
          cover_image_path: string | null;
          year: number | null;
          location: string | null;
          category_id: string | null;
          featured: boolean;
          display_order: number;
          status: "draft" | "published";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description?: string | null;
          cover_image_url?: string | null;
          cover_image_path?: string | null;
          year?: number | null;
          location?: string | null;
          category_id?: string | null;
          featured?: boolean;
          display_order?: number;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string | null;
          cover_image_url?: string | null;
          cover_image_path?: string | null;
          year?: number | null;
          location?: string | null;
          category_id?: string | null;
          featured?: boolean;
          display_order?: number;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "projects_category_id_fkey";
            columns: ["category_id"];
            referencedRelation: "categories";
            referencedColumns: ["id"];
          },
        ];
      };
      photos: {
        Row: {
          id: string;
          project_id: string | null;
          title: string | null;
          description: string | null;
          image_url: string;
          image_path: string;
          thumbnail_url: string | null;
          thumbnail_path: string | null;
          width: number | null;
          height: number | null;
          location: string | null;
          year: number | null;
          camera: string | null;
          lens: string | null;
          aperture: string | null;
          shutter_speed: string | null;
          iso: string | null;
          focal_length: string | null;
          orientation: "landscape" | "portrait" | "square";
          display_order: number;
          featured: boolean;
          status: "draft" | "published";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id?: string | null;
          title?: string | null;
          description?: string | null;
          image_url: string;
          image_path: string;
          thumbnail_url?: string | null;
          thumbnail_path?: string | null;
          width?: number | null;
          height?: number | null;
          location?: string | null;
          year?: number | null;
          camera?: string | null;
          lens?: string | null;
          aperture?: string | null;
          shutter_speed?: string | null;
          iso?: string | null;
          focal_length?: string | null;
          orientation?: "landscape" | "portrait" | "square";
          display_order?: number;
          featured?: boolean;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string | null;
          title?: string | null;
          description?: string | null;
          image_url?: string;
          image_path?: string;
          thumbnail_url?: string | null;
          thumbnail_path?: string | null;
          width?: number | null;
          height?: number | null;
          location?: string | null;
          year?: number | null;
          camera?: string | null;
          lens?: string | null;
          aperture?: string | null;
          shutter_speed?: string | null;
          iso?: string | null;
          focal_length?: string | null;
          orientation?: "landscape" | "portrait" | "square";
          display_order?: number;
          featured?: boolean;
          status?: "draft" | "published";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "photos_project_id_fkey";
            columns: ["project_id"];
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      about: {
        Row: {
          id: string;
          name: string | null;
          headline: string | null;
          biography: string | null;
          philosophy: string | null;
          profile_image_url: string | null;
          profile_image_path: string | null;
          camera_setup: string | null;
          favorite_focal_lengths: string | null;
          interests: string | null;
          email: string | null;
          instagram_url: string | null;
          linkedin_url: string | null;
          singleton: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name?: string | null;
          headline?: string | null;
          biography?: string | null;
          philosophy?: string | null;
          profile_image_url?: string | null;
          profile_image_path?: string | null;
          camera_setup?: string | null;
          favorite_focal_lengths?: string | null;
          interests?: string | null;
          email?: string | null;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          singleton?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string | null;
          headline?: string | null;
          biography?: string | null;
          philosophy?: string | null;
          profile_image_url?: string | null;
          profile_image_path?: string | null;
          camera_setup?: string | null;
          favorite_focal_lengths?: string | null;
          interests?: string | null;
          email?: string | null;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          singleton?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string;
          hero_photo_id: string | null;
          hero_project_id: string | null;
          hero_title: string;
          hero_title_line2: string;
          hero_subtitle: string;
          hero_description: string | null;
          show_hero_metadata: boolean;
          hero_metadata_override: string | null;
          intro_enabled: boolean;
          intro_text_focusing: string;
          intro_text_enter: string;
          intro_shutter_sound: boolean;
          contact_heading: string;
          contact_email: string | null;
          instagram_url: string | null;
          linkedin_url: string | null;
          singleton: boolean;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hero_photo_id?: string | null;
          hero_project_id?: string | null;
          hero_title?: string;
          hero_title_line2?: string;
          hero_subtitle?: string;
          hero_description?: string | null;
          show_hero_metadata?: boolean;
          hero_metadata_override?: string | null;
          intro_enabled?: boolean;
          intro_text_focusing?: string;
          intro_text_enter?: string;
          intro_shutter_sound?: boolean;
          contact_heading?: string;
          contact_email?: string | null;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          singleton?: boolean;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hero_photo_id?: string | null;
          hero_project_id?: string | null;
          hero_title?: string;
          hero_title_line2?: string;
          hero_subtitle?: string;
          hero_description?: string | null;
          show_hero_metadata?: boolean;
          hero_metadata_override?: string | null;
          intro_enabled?: boolean;
          intro_text_focusing?: string;
          intro_text_enter?: string;
          intro_shutter_sound?: boolean;
          contact_heading?: string;
          contact_email?: string | null;
          instagram_url?: string | null;
          linkedin_url?: string | null;
          singleton?: boolean;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "site_settings_hero_photo_id_fkey";
            columns: ["hero_photo_id"];
            referencedRelation: "photos";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "site_settings_hero_project_id_fkey";
            columns: ["hero_project_id"];
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      contact_messages: {
        Row: {
          id: string;
          name: string;
          email: string;
          message: string;
          created_at: string;
          read: boolean;
          archived: boolean;
        };
        Insert: {
          id?: string;
          name: string;
          email: string;
          message: string;
          created_at?: string;
          read?: boolean;
          archived?: boolean;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          message?: string;
          created_at?: string;
          read?: boolean;
          archived?: boolean;
        };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      reorder_projects: {
        Args: { ids: string[] };
        Returns: undefined;
      };
      reorder_photos: {
        Args: { ids: string[] };
        Returns: undefined;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
