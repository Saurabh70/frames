"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  useCategories,
  useCreateCategory,
  useCreateProject,
  useUpdateProject,
} from "@/lib/admin/api";
import { uploadImageFile } from "@/lib/admin/storage";
import type { Project } from "@/lib/types";
import { slugify } from "@/lib/utils/slug";
import { Button, Card, Field, Input, Select, Textarea, Toggle } from "./ui";

type FormState = {
  title: string;
  slug: string;
  description: string;
  location: string;
  year: string;
  category_id: string;
  cover_image_url: string | null;
  cover_image_path: string | null;
  status: "draft" | "published";
  featured: boolean;
};

function initial(project?: Project): FormState {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    description: project?.description ?? "",
    location: project?.location ?? "",
    year: project?.year ? String(project.year) : "",
    category_id: project?.category_id ?? "",
    cover_image_url: project?.cover_image_url ?? null,
    cover_image_path: project?.cover_image_path ?? null,
    status: project?.status ?? "draft",
    featured: project?.featured ?? false,
  };
}

export function ProjectForm({
  project,
  onSaved,
}: {
  project?: Project;
  onSaved?: (id: string) => void;
}) {
  const isEdit = Boolean(project);
  const [form, setForm] = useState<FormState>(initial(project));
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const { data: categories = [] } = useCategories();
  const createCategory = useCreateCategory();
  const create = useCreateProject();
  const update = useUpdateProject();

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onTitle = (v: string) => {
    set("title", v);
    if (!slugTouched) set("slug", slugify(v));
  };

  const onCover = async (file: File) => {
    setUploading(true);
    try {
      const img = await uploadImageFile(file, "projects/covers", {
        id: project?.id ?? crypto.randomUUID(),
      });
      set("cover_image_url", img.imageUrl);
      set("cover_image_path", img.imagePath);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Cover upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addCategory = async () => {
    const name = window.prompt("New category name")?.trim();
    if (!name) return;
    try {
      const cat = await createCategory.mutateAsync({
        name,
        slug: slugify(name),
      });
      set("category_id", cat.id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add category");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      slug: slugify(form.slug || form.title),
      description: form.description.trim() || null,
      location: form.location.trim() || null,
      year: form.year ? Number(form.year) : null,
      category_id: form.category_id || null,
      cover_image_url: form.cover_image_url,
      cover_image_path: form.cover_image_path,
      status: form.status,
      featured: form.featured,
    };
    if (!payload.title || !payload.slug) {
      toast.error("Title and slug are required");
      return;
    }
    try {
      if (project) {
        await update.mutateAsync({ id: project.id, patch: payload });
        toast.success("Project saved");
        onSaved?.(project.id);
      } else {
        const created = await create.mutateAsync(payload);
        toast.success("Project created");
        onSaved?.(created.id);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    }
  };

  const busy = create.isPending || update.isPending;

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-4">
        <Field label="Title">
          <Input value={form.title} onChange={(e) => onTitle(e.target.value)} />
        </Field>
        <Field label="Slug" hint="/work/…">
          <Input
            value={form.slug}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value);
            }}
          />
        </Field>
        <Field label="Description">
          <Textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location">
            <Input
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
            />
          </Field>
          <Field label="Year">
            <Input
              type="number"
              value={form.year}
              onChange={(e) => set("year", e.target.value)}
            />
          </Field>
        </div>
        <Field label="Category">
          <div className="flex gap-2">
            <Select
              value={form.category_id}
              onChange={(e) => set("category_id", e.target.value)}
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Button type="button" variant="secondary" onClick={addCategory}>
              + New
            </Button>
          </div>
        </Field>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <p className="text-sm font-medium text-neutral-700">Cover image</p>
          <div className="mt-2 aspect-[4/3] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
            {form.cover_image_url ? (
              <div className="relative h-full w-full">
                <Image
                  src={form.cover_image_url}
                  alt=""
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                No cover
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) onCover(e.target.files[0]);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="secondary"
            className="mt-3 w-full"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? "Uploading…" : "Upload cover"}
          </Button>
        </Card>

        <Card className="space-y-3 p-4">
          <Toggle
            checked={form.status === "published"}
            onChange={(v) => set("status", v ? "published" : "draft")}
            label={form.status === "published" ? "Published" : "Draft"}
          />
          <Toggle
            checked={form.featured}
            onChange={(v) => set("featured", v)}
            label="Featured on homepage"
          />
        </Card>

        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Saving…" : isEdit ? "Save project" : "Create project"}
        </Button>
      </div>
    </form>
  );
}
