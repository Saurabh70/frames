import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { DashboardStats, Photo } from "@/lib/types";

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient();

  const [
    totalPhotos,
    publishedPhotos,
    featuredPhotos,
    totalProjects,
    publishedProjects,
    totalMessages,
    unreadMessages,
  ] = await Promise.all([
    supabase.from("photos").select("*", { count: "exact", head: true }),
    supabase
      .from("photos")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("photos")
      .select("*", { count: "exact", head: true })
      .eq("featured", true),
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase
      .from("projects")
      .select("*", { count: "exact", head: true })
      .eq("status", "published"),
    supabase.from("contact_messages").select("*", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*", { count: "exact", head: true })
      .eq("read", false),
  ]);

  const total = totalPhotos.count ?? 0;
  const published = publishedPhotos.count ?? 0;

  return {
    totalPhotos: total,
    publishedPhotos: published,
    draftPhotos: total - published,
    totalProjects: totalProjects.count ?? 0,
    publishedProjects: publishedProjects.count ?? 0,
    featuredPhotos: featuredPhotos.count ?? 0,
    totalMessages: totalMessages.count ?? 0,
    unreadMessages: unreadMessages.count ?? 0,
  };
}

export async function getRecentPhotos(limit = 8): Promise<Photo[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("photos")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}
