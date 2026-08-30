import type { Orientation, Photo, SiteSettings } from "@/lib/types";

type MetaFields = Pick<
  Photo,
  "focal_length" | "aperture" | "shutter_speed" | "iso"
>;

const DOT = " · "; // em-space · em-space

/** e.g. `35MM · f/1.8 · 1/500 · ISO 400` — skips whatever's missing. */
export function formatCameraMeta(photo: MetaFields | null | undefined): string {
  if (!photo) return "";
  const parts = [
    photo.focal_length,
    photo.aperture,
    photo.shutter_speed,
    photo.iso ? `ISO ${photo.iso}` : null,
  ]
    .map((p) => p?.toString().trim())
    .filter((p): p is string => Boolean(p));
  return parts.join(DOT);
}

/** The subtle line under the homepage hero. Null when hidden or empty. */
export function heroMetaLine(
  settings: SiteSettings,
  photo: Photo | null,
): string | null {
  if (!settings.show_hero_metadata) return null;
  const override = settings.hero_metadata_override?.trim();
  if (override) return override;
  return formatCameraMeta(photo) || null;
}

/** `Delhi, India — 2024` style dateline. */
export function formatDateline(
  location: string | null,
  year: number | null,
): string {
  return [location?.trim(), year ? String(year) : null]
    .filter(Boolean)
    .join(DOT);
}

/** Zero-padded frame counter: 1 -> "01", 12 -> "12", 128 -> "128". */
export function frameNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

/** True for camera-default names like IMG_2025…, DSCF1234, PXL_2024… */
export function looksLikeFilename(value: string | null | undefined): boolean {
  if (!value) return false;
  const v = value.trim();
  return (
    /^(img|dsc|dscf|pxl|gopr|vid|mvi|p\d|photo|screenshot)[\s_-]?\d/i.test(v) ||
    /\d{6,}/.test(v)
  );
}

export function orientationFromDimensions(
  width: number,
  height: number,
): Orientation {
  const ratio = width / height;
  if (ratio > 1.15) return "landscape";
  if (ratio < 0.87) return "portrait";
  return "square";
}
