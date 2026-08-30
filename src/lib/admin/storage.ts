import { createClient } from "@/lib/supabase/client";
import { SUPABASE_URL } from "@/lib/supabase/env";
import { orientationFromDimensions } from "@/lib/format";
import type { Orientation } from "@/lib/types";

export function publicUrl(path: string): string {
  return `${SUPABASE_URL}/storage/v1/object/public/portfolio/${path}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read image"));
    img.src = src;
  });
}

/** Downscale to a max edge and re-encode as WebP for a light thumbnail. */
async function makeThumbnail(
  img: HTMLImageElement,
  maxEdge = 800,
): Promise<Blob> {
  const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale);
  const h = Math.round(img.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unsupported");
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Encode failed"))),
      "image/webp",
      0.82,
    );
  });
}

function xhrUpload(
  path: string,
  blob: Blob,
  contentType: string,
  token: string,
  onProgress?: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `${SUPABASE_URL}/storage/v1/object/portfolio/${encodeURI(path)}`,
    );
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("x-upsert", "true");
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total);
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error(`Upload failed (${xhr.status}): ${xhr.responseText}`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(blob);
  });
}

export type UploadedImage = {
  imagePath: string;
  imageUrl: string;
  thumbnailPath: string;
  thumbnailUrl: string;
  width: number | null;
  height: number | null;
  orientation: Orientation;
};

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "image/tiff": "tiff",
  "image/bmp": "bmp",
};

function isHeic(file: File): boolean {
  return (
    /image\/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)
  );
}

/** iPhone photos are HEIC — convert to JPEG so browsers/next-image can handle them. */
async function normalise(
  file: File,
): Promise<{ blob: Blob; type: string; ext: string }> {
  if (isHeic(file)) {
    const heic2any = (await import("heic2any")).default;
    const out = (await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.92,
    })) as Blob;
    return { blob: out, type: "image/jpeg", ext: "jpg" };
  }
  return {
    blob: file,
    type: file.type || "image/jpeg",
    ext: EXT[file.type] ?? "jpg",
  };
}

/**
 * Full client-side flow for one file: measure it, build a thumbnail, push both
 * to Storage with progress, and hand back the paths/URLs + dimensions.
 * The caller inserts the database row.
 */
export async function uploadImageFile(
  file: File,
  folder: "photos" | "projects/covers" | "about",
  opts: { id: string; onProgress?: (fraction: number) => void } = {
    id: crypto.randomUUID(),
  },
): Promise<UploadedImage> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) throw new Error("Not signed in");
  const token = session.access_token;

  const { blob, type, ext } = await normalise(file);

  // Measuring + thumbnailing can fail for exotic formats — never let that
  // drop the upload. Fall back to the original as its own thumbnail.
  let width: number | null = null;
  let height: number | null = null;
  let thumb: Blob | null = null;
  try {
    const objectUrl = URL.createObjectURL(blob);
    try {
      const img = await loadImage(objectUrl);
      width = img.naturalWidth || img.width || null;
      height = img.naturalHeight || img.height || null;
      thumb = await makeThumbnail(img);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    thumb = null;
  }

  const base = `${folder}/${opts.id}`;
  const imagePath = `${base}/original.${ext}`;
  const thumbnailPath = thumb ? `${base}/thumb.webp` : imagePath;

  await xhrUpload(imagePath, blob, type, token, (f) =>
    opts.onProgress?.(f * (thumb ? 0.9 : 1)),
  );
  if (thumb) {
    await xhrUpload(thumbnailPath, thumb, "image/webp", token, (f) =>
      opts.onProgress?.(0.9 + f * 0.1),
    );
  }

  return {
    imagePath,
    imageUrl: publicUrl(imagePath),
    thumbnailPath,
    thumbnailUrl: publicUrl(thumbnailPath),
    width,
    height,
    orientation:
      width && height ? orientationFromDimensions(width, height) : "landscape",
  };
}

/** Best-effort removal of an object and its siblings for a photo/cover. */
export async function removeStorageForBase(basePath: string) {
  const supabase = createClient();
  const dir = basePath.split("/").slice(0, -1).join("/");
  const { data } = await supabase.storage.from("portfolio").list(dir);
  if (data?.length) {
    await supabase.storage
      .from("portfolio")
      .remove(data.map((f) => `${dir}/${f.name}`));
  }
}
