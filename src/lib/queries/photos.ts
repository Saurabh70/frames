import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Photo } from "@/lib/types";
import { safeQuery } from "./guard";

export type WallPhoto = Photo & {
  project: {
    slug: string;
    title: string;
    category: { name: string; slug: string } | null;
  } | null;
};

/**
 * Every published photograph for the home wall.
 * Featured frames float to the top, then manual drag order, then newest.
 */
export function getWallPhotos(): Promise<WallPhoto[]> {
  return safeQuery("photos.wall", [], async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("photos")
      .select(
        "*, project:projects(slug, title, category:categories(name, slug))",
      )
      .eq("status", "published")
      .order("featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as unknown as WallPhoto[];
  });
}

export function getFeaturedPhotos(limit = 12): Promise<Photo[]> {
  return safeQuery("photos.featured", [], async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .eq("status", "published")
      .eq("featured", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return data ?? [];
  });
}

export function getPhotoById(id: string): Promise<Photo | null> {
  return safeQuery<Photo | null>("photos.byId", null, async () => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("photos")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ?? null;
  });
}
