import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { HeroData, Photo, Project, SiteSettings } from "@/lib/types";
import { safeQuery } from "./guard";

/** Used when the database has not been seeded yet — the site still renders. */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "00000000-0000-0000-0000-000000000000",
  hero_photo_id: null,
  hero_project_id: null,
  hero_title: "SAURABH",
  hero_title_line2: "PHOTOGRAPHY",
  hero_subtitle: "LIGHT. PEOPLE. PLACES. MOMENTS.",
  hero_description: null,
  show_hero_metadata: true,
  hero_metadata_override: null,
  intro_enabled: true,
  intro_text_focusing: "FOCUSING...",
  intro_text_enter: "CLICK TO ENTER",
  intro_shutter_sound: false,
  contact_heading: "LET'S MAKE SOMETHING WORTH REMEMBERING.",
  contact_email: null,
  instagram_url: null,
  linkedin_url: null,
  singleton: true,
  updated_at: new Date(0).toISOString(),
};

export function getSiteSettings(): Promise<SiteSettings> {
  return safeQuery("site_settings", DEFAULT_SITE_SETTINGS, async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return data ?? DEFAULT_SITE_SETTINGS;
  });
}

export function getHeroData(): Promise<HeroData> {
  const fallback: HeroData = {
    settings: DEFAULT_SITE_SETTINGS,
    photo: null,
    project: null,
  };

  return safeQuery("hero", fallback, async () => {
    const supabase = await createClient();
    const settings = await getSiteSettings();

    let photo: Photo | null = null;

    if (settings.hero_photo_id) {
      const { data } = await supabase
        .from("photos")
        .select("*")
        .eq("id", settings.hero_photo_id)
        .maybeSingle();
      photo = data ?? null;
    }

    if (!photo) {
      const { data } = await supabase
        .from("photos")
        .select("*")
        .eq("status", "published")
        .eq("featured", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      photo = data ?? null;
    }

    if (!photo) {
      const { data } = await supabase
        .from("photos")
        .select("*")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      photo = data ?? null;
    }

    let project: Project | null = null;
    const projectId = settings.hero_project_id ?? photo?.project_id ?? null;
    if (projectId) {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .maybeSingle();
      project = data ?? null;
    }

    return { settings, photo, project };
  });
}
