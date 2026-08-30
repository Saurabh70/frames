import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  Category,
  Project,
  ProjectWithCount,
  ProjectWithPhotos,
} from "@/lib/types";
import { safeQuery } from "./guard";

type CountRow = Project & {
  category: Category | null;
  photos: { count: number }[] | null;
};

function withCount(rows: CountRow[]): ProjectWithCount[] {
  return rows.map(({ photos, category, ...p }) => ({
    ...p,
    category: category ?? null,
    photo_count: photos?.[0]?.count ?? 0,
  }));
}

export function getPublishedProjects(): Promise<ProjectWithCount[]> {
  return safeQuery("projects.published", [], async () => {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*, category:categories(*), photos(count)")
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return withCount((data ?? []) as CountRow[]);
  });
}

export async function getFeaturedProjects(): Promise<ProjectWithCount[]> {
  const all = await getPublishedProjects();
  const featured = all.filter((p) => p.featured);
  return featured.length > 0 ? featured : all;
}

export function getProjectBySlug(
  slug: string,
): Promise<ProjectWithPhotos | null> {
  return safeQuery<ProjectWithPhotos | null>("projects.bySlug", null, async () => {
    const supabase = await createClient();

    const { data: project, error } = await supabase
      .from("projects")
      .select("*, category:categories(*)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!project) return null;

    const { data: photos } = await supabase
      .from("photos")
      .select("*")
      .eq("project_id", project.id)
      .eq("status", "published")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    const { category, ...rest } = project as Project & {
      category: Category | null;
    };

    return { ...rest, category: category ?? null, photos: photos ?? [] };
  });
}

/** Slugs of every published project — for generateStaticParams / sitemaps. */
export function getPublishedProjectSlugs(): Promise<string[]> {
  return safeQuery("projects.slugs", [], async () => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("slug")
      .eq("status", "published");
    return (data ?? []).map((r) => r.slug);
  });
}
