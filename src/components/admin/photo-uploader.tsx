"use client";

import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { useCreatePhotoRow } from "@/lib/admin/api";
import { uploadImageFile } from "@/lib/admin/storage";
import { cn } from "@/lib/utils/cn";
import { Select, Toggle } from "./ui";

type Item = {
  id: string;
  file: File;
  preview: string;
  progress: number;
  status: "queued" | "uploading" | "done" | "error";
  error?: string;
};

const CONCURRENCY = 3;

export function PhotoUploader({
  projectId = null,
  projectOptions = [],
  onUploaded,
}: {
  projectId?: string | null;
  projectOptions?: { id: string; title: string }[];
  onUploaded?: () => void;
}) {
  const createRow = useCreatePhotoRow();
  const [items, setItems] = useState<Item[]>([]);
  const [dragging, setDragging] = useState(false);
  const [publish, setPublish] = useState(false);
  const [target, setTarget] = useState<string>(projectId ?? "unassigned");
  const inputRef = useRef<HTMLInputElement>(null);
  const runningRef = useRef(false);

  const patch = (id: string, next: Partial<Item>) =>
    setItems((list) =>
      list.map((it) => (it.id === id ? { ...it, ...next } : it)),
    );

  const processAll = useCallback(
    async (pending: Item[]) => {
      if (runningRef.current) return;
      runningRef.current = true;
      let uploaded = 0;

      const worker = async (queue: Item[]) => {
        for (;;) {
          const it = queue.shift();
          if (!it) break;
          patch(it.id, { status: "uploading", progress: 0 });
          try {
            const img = await uploadImageFile(it.file, "photos", {
              id: it.id,
              onProgress: (f) => patch(it.id, { progress: f }),
            });
            await createRow.mutateAsync({
              project_id: target === "unassigned" ? null : target,
              title: it.file.name.replace(/\.[^.]+$/, ""),
              image_url: img.imageUrl,
              image_path: img.imagePath,
              thumbnail_url: img.thumbnailUrl,
              thumbnail_path: img.thumbnailPath,
              width: img.width,
              height: img.height,
              orientation: img.orientation,
              status: publish ? "published" : "draft",
            });
            patch(it.id, { status: "done", progress: 1 });
            uploaded += 1;
          } catch (err) {
            patch(it.id, {
              status: "error",
              error: err instanceof Error ? err.message : "Upload failed",
            });
          }
        }
      };

      const shared = [...pending];
      await Promise.all(
        Array.from({ length: CONCURRENCY }, () => worker(shared)),
      );

      runningRef.current = false;
      const failed = pending.length - uploaded;
      if (uploaded > 0) {
        toast.success(`Uploaded ${uploaded} photo${uploaded === 1 ? "" : "s"}`);
        onUploaded?.();
      }
      if (failed > 0) {
        toast.error(
          `${failed} file${failed === 1 ? "" : "s"} failed — use “Retry failed”`,
        );
      }
    },
    [createRow, publish, target, onUploaded],
  );

  const addFiles = (files: FileList | File[]) => {
    const images = Array.from(files).filter(
      (f) =>
        f.type.startsWith("image/") ||
        /\.(jpe?g|png|webp|avif|gif|heic|heif|tiff?|bmp)$/i.test(f.name),
    );
    if (images.length === 0) return;
    const next: Item[] = images.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      progress: 0,
      status: "queued",
    }));
    setItems((list) => [...list, ...next]);
    void processAll(next);
  };

  const clearDone = () =>
    setItems((list) => list.filter((it) => it.status !== "done"));

  const retryFailed = () => {
    const failed = items.filter((it) => it.status === "error");
    if (failed.length === 0) return;
    setItems((list) =>
      list.map((it) =>
        it.status === "error"
          ? { ...it, status: "queued", progress: 0, error: undefined }
          : it,
      ),
    );
    void processAll(
      failed.map((it) => ({ ...it, status: "queued", progress: 0 })),
    );
  };

  const doneCount = items.filter((i) => i.status === "done").length;
  const errorCount = items.filter((i) => i.status === "error").length;
  const activeCount = items.filter(
    (i) => i.status === "uploading" || i.status === "queued",
  ).length;

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <div className="flex flex-wrap items-center gap-4">
        {projectOptions.length > 0 && !projectId && (
          <label className="text-sm text-neutral-600">
            Add to
            <Select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="ml-2 inline-block w-auto"
            >
              <option value="unassigned">Unassigned</option>
              {projectOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
          </label>
        )}
        <Toggle checked={publish} onChange={setPublish} label="Publish now" />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragging
            ? "border-neutral-900 bg-neutral-50"
            : "border-neutral-300 hover:border-neutral-400",
        )}
      >
        <p className="text-sm font-medium text-neutral-700">
          Drop photographs here, or click to choose
        </p>
        <p className="mt-1 text-xs text-neutral-400">
          JPG, PNG, WebP, HEIC (iPhone) · up to 50 MB · uploads run in parallel
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-500">
            <span>
              {doneCount} done · {activeCount} in progress
              {errorCount > 0 && (
                <span className="text-red-600"> · {errorCount} failed</span>
              )}
            </span>
            <span className="flex gap-3">
              {errorCount > 0 && (
                <button
                  type="button"
                  onClick={retryFailed}
                  className="font-medium text-red-600 hover:text-red-800"
                >
                  Retry failed
                </button>
              )}
              {doneCount > 0 && (
                <button
                  type="button"
                  onClick={clearDone}
                  className="font-medium hover:text-neutral-900"
                >
                  Clear finished
                </button>
              )}
            </span>
          </div>
          <ul className="grid gap-2">
            {items.map((it) => (
              <li
                key={it.id}
                className="flex items-center gap-3 rounded-lg border border-neutral-200 p-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={it.preview}
                  alt=""
                  className="h-10 w-10 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-neutral-800">
                    {it.file.name}
                  </p>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        it.status === "error"
                          ? "bg-red-500"
                          : it.status === "done"
                            ? "bg-green-500"
                            : "bg-neutral-900",
                      )}
                      style={{
                        width: `${
                          it.status === "done"
                            ? 100
                            : Math.round(it.progress * 100)
                        }%`,
                      }}
                    />
                  </div>
                  {it.status === "error" && (
                    <p className="mt-1 text-xs text-red-600">{it.error}</p>
                  )}
                </div>
                <span className="text-xs capitalize text-neutral-400">
                  {it.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
