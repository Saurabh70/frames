"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import {
  Button,
  Card,
  Field,
  Input,
  PageTitle,
  Select,
  Textarea,
  Toggle,
} from "@/components/admin/ui";
import { useAdminPhotos, useSaveSettings, useSettings } from "@/lib/admin/api";
import type { SiteSettingsUpdate } from "@/lib/types";
import { omit } from "@/lib/utils/omit";

export default function SettingsPage() {
  const { data: settings, isLoading } = useSettings();
  const { data: photos = [] } = useAdminPhotos({ status: "published" });
  const save = useSaveSettings();
  const [form, setForm] = useState<SiteSettingsUpdate>({});
  const [syncedId, setSyncedId] = useState<string | null>(null);

  if (settings && settings.id !== syncedId) {
    setSyncedId(settings.id);
    setForm(omit(settings, ["id", "singleton", "updated_at"]));
  }

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;

  const set = <K extends keyof SiteSettingsUpdate>(
    k: K,
    v: SiteSettingsUpdate[K],
  ) => setForm((f) => ({ ...f, [k]: v }));

  const heroPhoto = photos.find((p) => p.id === form.hero_photo_id);

  return (
    <div>
      <PageTitle
        title="Settings"
        description="Homepage, intro and contact details. Everything here is live."
        action={
          <Button
            disabled={save.isPending}
            onClick={async () => {
              try {
                await save.mutateAsync(form);
                toast.success("Settings saved");
              } catch (e) {
                toast.error(e instanceof Error ? e.message : "Could not save");
              }
            }}
          >
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        }
      />

      <div className="space-y-6">
        <Card className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Homepage
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Hero title">
              <Input
                value={form.hero_title ?? ""}
                onChange={(e) => set("hero_title", e.target.value)}
              />
            </Field>
            <Field label="Hero title, line 2">
              <Input
                value={form.hero_title_line2 ?? ""}
                onChange={(e) => set("hero_title_line2", e.target.value)}
              />
            </Field>
          </div>
          <Field label="Hero subtitle">
            <Input
              value={form.hero_subtitle ?? ""}
              onChange={(e) => set("hero_subtitle", e.target.value)}
            />
          </Field>
          <Field label="Hero description">
            <Textarea
              value={form.hero_description ?? ""}
              onChange={(e) => set("hero_description", e.target.value)}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <Field label="Hero photograph" hint="used inside the intro">
              <Select
                value={form.hero_photo_id ?? ""}
                onChange={(e) => set("hero_photo_id", e.target.value || null)}
              >
                <option value="">Auto (latest featured)</option>
                {photos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title || p.id.slice(0, 8)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="relative h-16 w-24 overflow-hidden rounded border border-neutral-200 bg-neutral-100">
              {heroPhoto && (
                <Image
                  src={heroPhoto.thumbnail_url ?? heroPhoto.image_url}
                  alt=""
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              )}
            </div>
          </div>
          <Toggle
            checked={form.show_hero_metadata ?? true}
            onChange={(v) => set("show_hero_metadata", v)}
            label="Show hero metadata line"
          />
          <Field label="Hero metadata override" hint="blank = from photo">
            <Input
              value={form.hero_metadata_override ?? ""}
              onChange={(e) => set("hero_metadata_override", e.target.value)}
            />
          </Field>
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Intro
          </h2>
          <Toggle
            checked={form.intro_enabled ?? true}
            onChange={(v) => set("intro_enabled", v)}
            label="Play the camera intro on load"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="“Focusing” text">
              <Input
                value={form.intro_text_focusing ?? ""}
                onChange={(e) => set("intro_text_focusing", e.target.value)}
              />
            </Field>
            <Field label="“Enter” text">
              <Input
                value={form.intro_text_enter ?? ""}
                onChange={(e) => set("intro_text_enter", e.target.value)}
              />
            </Field>
          </div>
          <Toggle
            checked={form.intro_shutter_sound ?? false}
            onChange={(v) => set("intro_shutter_sound", v)}
            label="Shutter sound"
          />
        </Card>

        <Card className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Contact & social
          </h2>
          <Field label="Contact heading">
            <Input
              value={form.contact_heading ?? ""}
              onChange={(e) => set("contact_heading", e.target.value)}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Contact email">
              <Input
                value={form.contact_email ?? ""}
                onChange={(e) => set("contact_email", e.target.value)}
              />
            </Field>
            <Field label="Instagram URL">
              <Input
                value={form.instagram_url ?? ""}
                onChange={(e) => set("instagram_url", e.target.value)}
              />
            </Field>
            <Field label="LinkedIn URL">
              <Input
                value={form.linkedin_url ?? ""}
                onChange={(e) => set("linkedin_url", e.target.value)}
              />
            </Field>
          </div>
        </Card>
      </div>
    </div>
  );
}
