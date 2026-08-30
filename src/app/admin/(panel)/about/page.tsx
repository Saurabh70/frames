"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button, Card, Field, Input, PageTitle, Textarea } from "@/components/admin/ui";
import { useAbout, useSaveAbout } from "@/lib/admin/api";
import { uploadImageFile } from "@/lib/admin/storage";
import type { AboutUpdate } from "@/lib/types";
import { omit } from "@/lib/utils/omit";

const TEXT_FIELDS: { key: keyof AboutUpdate; label: string; area?: boolean }[] = [
  { key: "name", label: "Name" },
  { key: "headline", label: "Headline" },
  { key: "biography", label: "Biography", area: true },
  { key: "philosophy", label: "Photography philosophy", area: true },
  { key: "camera_setup", label: "Camera setup" },
  { key: "favorite_focal_lengths", label: "Favourite focal lengths" },
  { key: "interests", label: "Interests" },
  { key: "email", label: "Email" },
  { key: "instagram_url", label: "Instagram URL" },
  { key: "linkedin_url", label: "LinkedIn URL" },
];

export default function AboutAdminPage() {
  const { data: about, isLoading } = useAbout();
  const save = useSaveAbout();
  const [form, setForm] = useState<AboutUpdate>({});
  const [uploading, setUploading] = useState(false);
  const [syncedId, setSyncedId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (about && about.id !== syncedId) {
    setSyncedId(about.id);
    setForm(omit(about, ["id", "singleton", "updated_at"]));
  }

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;

  const set = (k: keyof AboutUpdate, v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const onPortrait = async (file: File) => {
    setUploading(true);
    try {
      const img = await uploadImageFile(file, "about", { id: "profile" });
      setForm((f) => ({
        ...f,
        profile_image_url: img.imageUrl,
        profile_image_path: img.imagePath,
      }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <PageTitle
        title="About"
        description="This is the /about page. Changes go live immediately."
        action={
          <Button
            disabled={save.isPending}
            onClick={async () => {
              try {
                await save.mutateAsync(form);
                toast.success("About saved");
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Could not save");
              }
            }}
          >
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {TEXT_FIELDS.map((f) => (
            <Field key={f.key} label={f.label}>
              {f.area ? (
                <Textarea
                  value={(form[f.key] as string) ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              ) : (
                <Input
                  value={(form[f.key] as string) ?? ""}
                  onChange={(e) => set(f.key, e.target.value)}
                />
              )}
            </Field>
          ))}
        </div>

        <Card className="h-fit p-4">
          <p className="text-sm font-medium text-neutral-700">Profile photo</p>
          <div className="mt-2 aspect-[4/5] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
            {form.profile_image_url ? (
              <div className="relative h-full w-full">
                <Image
                  src={form.profile_image_url}
                  alt=""
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                No portrait
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              if (e.target.files?.[0]) onPortrait(e.target.files[0]);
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
            {uploading ? "Uploading…" : "Upload portrait"}
          </Button>
        </Card>
      </div>
    </div>
  );
}
