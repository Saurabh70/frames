"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type {
  About,
  AboutUpdate,
  Category,
  ContactMessage,
  Photo,
  PhotoInsert,
  PhotoUpdate,
  Project,
  ProjectInsert,
  ProjectUpdate,
  SiteSettings,
  SiteSettingsUpdate,
} from "@/lib/types";

const sb = () => createClient();

export type AdminPhoto = Photo & {
  project: { id: string; title: string } | null;
};
export type AdminProject = Project & {
  category: Category | null;
  photos: { count: number }[] | null;
};

/* ------------------------------- photos -------------------------------- */

export function useAdminPhotos(params?: {
  projectId?: string | "unassigned" | "all";
  status?: "draft" | "published" | "all";
  featured?: boolean;
  orderBy?: "created" | "display";
}) {
  return useQuery({
    queryKey: ["admin", "photos", params ?? {}],
    queryFn: async (): Promise<AdminPhoto[]> => {
      let q = sb()
        .from("photos")
        .select("*, project:projects(id, title)");
      q =
        params?.orderBy === "display"
          ? q
              .order("display_order", { ascending: true })
              .order("created_at", { ascending: false })
          : q.order("created_at", { ascending: false });
      if (params?.projectId === "unassigned") q = q.is("project_id", null);
      else if (params?.projectId && params.projectId !== "all")
        q = q.eq("project_id", params.projectId);
      if (params?.status && params.status !== "all")
        q = q.eq("status", params.status);
      if (params?.featured) q = q.eq("featured", true);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as AdminPhoto[];
    },
  });
}

export function useAdminPhoto(id: string) {
  return useQuery({
    queryKey: ["admin", "photo", id],
    queryFn: async (): Promise<AdminPhoto | null> => {
      const { data, error } = await sb()
        .from("photos")
        .select("*, project:projects(id, title)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return (data ?? null) as AdminPhoto | null;
    },
  });
}

export function useCreatePhotoRow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: PhotoInsert) => {
      const { data, error } = await sb()
        .from("photos")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useUpdatePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: PhotoUpdate }) => {
      const { error } = await sb().from("photos").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useDeletePhoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await sb().from("photos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useBulkUpdatePhotos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ ids, patch }: { ids: string[]; patch: PhotoUpdate }) => {
      const { error } = await sb().from("photos").update(patch).in("id", ids);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useBulkDeletePhotos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await sb().from("photos").delete().in("id", ids);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

/* ------------------------------ projects ------------------------------- */

export function useAdminProjects() {
  return useQuery({
    queryKey: ["admin", "projects"],
    queryFn: async (): Promise<AdminProject[]> => {
      const { data, error } = await sb()
        .from("projects")
        .select("*, category:categories(*), photos(count)")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as AdminProject[];
    },
  });
}

export function useAdminProject(id: string) {
  return useQuery({
    queryKey: ["admin", "project", id],
    queryFn: async (): Promise<
      (Project & { category: Category | null }) | null
    > => {
      const { data, error } = await sb()
        .from("projects")
        .select("*, category:categories(*)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: ProjectInsert) => {
      const { data, error } = await sb()
        .from("projects")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useUpdateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: ProjectUpdate }) => {
      const { error } = await sb().from("projects").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await sb().from("projects").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

export function useReorder(kind: "projects" | "photos") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const { error } = await sb().rpc(
        kind === "projects" ? "reorder_projects" : "reorder_photos",
        { ids },
      );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin"] }),
  });
}

/* ----------------------------- categories ----------------------------- */

export function useCategories() {
  return useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async (): Promise<Category[]> => {
      const { data, error } = await sb()
        .from("categories")
        .select("*")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, slug }: { name: string; slug: string }) => {
      const { data, error } = await sb()
        .from("categories")
        .insert({ name, slug })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

/* -------------------------- about / settings ------------------------- */

export function useAbout() {
  return useQuery({
    queryKey: ["admin", "about"],
    queryFn: async (): Promise<About | null> => {
      const { data, error } = await sb()
        .from("about")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });
}

export function useSaveAbout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: AboutUpdate) => {
      const { error } = await sb()
        .from("about")
        .upsert({ singleton: true, ...patch }, { onConflict: "singleton" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "about"] }),
  });
}

export function useSettings() {
  return useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async (): Promise<SiteSettings | null> => {
      const { data, error } = await sb()
        .from("site_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });
}

export function useSaveSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: SiteSettingsUpdate) => {
      const { error } = await sb()
        .from("site_settings")
        .upsert({ singleton: true, ...patch }, { onConflict: "singleton" });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "settings"] }),
  });
}

/* ----------------------------- messages ----------------------------- */

export function useMessages() {
  return useQuery({
    queryKey: ["admin", "messages"],
    queryFn: async (): Promise<ContactMessage[]> => {
      const { data, error } = await sb()
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useUpdateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      patch,
    }: {
      id: string;
      patch: Partial<Pick<ContactMessage, "read" | "archived">>;
    }) => {
      const { error } = await sb()
        .from("contact_messages")
        .update(patch)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "messages"] }),
  });
}

export function useDeleteMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await sb()
        .from("contact_messages")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "messages"] }),
  });
}
