"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  useAdminPhoto,
  useAdminProjects,
  useDeletePhoto,
  useUpdatePhoto,
} from "@/lib/admin/api";
import { removeStorageForBase } from "@/lib/admin/storage";
import type { PhotoUpdate } from "@/lib/types";
import { Button, Card, Field, Input, Select, Textarea, Toggle } from "./ui";

const FIELDS: { key: keyof PhotoUpdate; label: string; placeholder?: string }[] =
  [
    { key: "camera", label: "Camera", placeholder: "Leica M10-R" },
    { key: "lens", label: "Lens", placeholder: "35mm Summicron f/2" },
    { key: "focal_length", label: "Focal length", placeholder: "35mm" },
    { key: "aperture", label: "Aperture", placeholder: "f/2.0" },
    { key: "shutter_speed", label: "Shutter", placeholder: "1/500" },
    { key: "iso", label: "ISO", placeholder: "400" },
  ];

export function PhotoEditor({ id }: { id: string }) {
  const router = useRouter();
  const { data: photo, isLoading } = useAdminPhoto(id);
  const { data: projects = [] } = useAdminProjects();
  const update = useUpdatePhoto();
  const del = useDeletePhoto();

  const [form, setForm] = useState<PhotoUpdate>({});
  const [syncedId, setSyncedId] = useState<string | null>(null);

  if (photo && syncedId !== photo.id) {
    setSyncedId(photo.id);
    setForm({
      title: photo.title ?? "",
      description: photo.description ?? "",
      project_id: photo.project_id,
      location: photo.location ?? "",
      year: photo.year,
      camera: photo.camera ?? "",
      lens: photo.lens ?? "",
      focal_length: photo.focal_length ?? "",
      aperture: photo.aperture ?? "",
      shutter_speed: photo.shutter_speed ?? "",
      iso: photo.iso ?? "",
      orientation: photo.orientation,
      display_order: photo.display_order,
      featured: photo.featured,
      status: photo.status,
    });
  }

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (!photo)
    return (
      <div>
        <p className="text-sm text-neutral-500">Photo not found.</p>
        <Link href="/admin/photos" className="text-sm underline">
          Back to photos
        </Link>
      </div>
    );

  const set = <K extends keyof PhotoUpdate>(key: K, value: PhotoUpdate[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    try {
      await update.mutateAsync({
        id,
        patch: {
          ...form,
          title: form.title?.toString().trim() || null,
          description: form.description?.toString().trim() || null,
          location: form.location?.toString().trim() || null,
          year: form.year ? Number(form.year) : null,
          display_order: Number(form.display_order ?? 0),
        },
      });
      toast.success("Saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    }
  };

  const remove = async () => {
    if (!confirm("Delete this photograph permanently?")) return;
    try {
      await removeStorageForBase(photo.image_path);
      await del.mutateAsync(id);
      toast.success("Photo deleted");
      router.push("/admin/photos");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        <Field label="Title">
          <Input
            value={(form.title as string) ?? ""}
            onChange={(e) => set("title", e.target.value)}
          />
        </Field>
        <Field label="Description">
          <Textarea
            value={(form.description as string) ?? ""}
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Project">
            <Select
              value={form.project_id ?? ""}
              onChange={(e) => set("project_id", e.target.value || null)}
            >
              <option value="">Unassigned</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Orientation">
            <Select
              value={form.orientation ?? "landscape"}
              onChange={(e) =>
                set(
                  "orientation",
                  e.target.value as PhotoUpdate["orientation"],
                )
              }
            >
              <option value="landscape">Landscape</option>
              <option value="portrait">Portrait</option>
              <option value="square">Square</option>
            </Select>
          </Field>
          <Field label="Location">
            <Input
              value={(form.location as string) ?? ""}
              onChange={(e) => set("location", e.target.value)}
            />
          </Field>
          <Field label="Year">
            <Input
              type="number"
              value={(form.year as number) ?? ""}
              onChange={(e) =>
                set("year", e.target.value ? Number(e.target.value) : null)
              }
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {FIELDS.map((f) => (
            <Field key={f.key} label={f.label}>
              <Input
                placeholder={f.placeholder}
                value={(form[f.key] as string) ?? ""}
                onChange={(e) => set(f.key, e.target.value)}
              />
            </Field>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Card className="p-0">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-t-xl bg-neutral-100">
            <Image
              src={photo.thumbnail_url ?? photo.image_url}
              alt=""
              fill
              sizes="360px"
              className="object-cover"
            />
          </div>
          <div className="space-y-4 p-4">
            <Toggle
              checked={form.status === "published"}
              onChange={(v) => set("status", v ? "published" : "draft")}
              label={form.status === "published" ? "Published" : "Draft"}
            />
            <Toggle
              checked={Boolean(form.featured)}
              onChange={(v) => set("featured", v)}
              label="Featured"
            />
            <Field label="Display order">
              <Input
                type="number"
                value={(form.display_order as number) ?? 0}
                onChange={(e) => set("display_order", Number(e.target.value))}
              />
            </Field>
          </div>
        </Card>

        <div className="flex flex-col gap-2">
          <Button onClick={save} disabled={update.isPending}>
            {update.isPending ? "Saving…" : "Save changes"}
          </Button>
          <Button variant="secondary" onClick={() => router.push("/admin/photos")}>
            Back to photos
          </Button>
          <Button variant="danger" onClick={remove} disabled={del.isPending}>
            Delete photo
          </Button>
        </div>
      </div>
    </div>
  );
}
