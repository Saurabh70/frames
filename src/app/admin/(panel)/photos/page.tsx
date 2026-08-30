"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { PhotoUploader } from "@/components/admin/photo-uploader";
import { SortablePhotoGrid } from "@/components/admin/sortable-photo-grid";
import { Badge, Button, PageTitle, Select } from "@/components/admin/ui";
import {
  useAdminPhotos,
  useAdminProjects,
  useBulkDeletePhotos,
  useBulkUpdatePhotos,
  useReorder,
  type AdminPhoto,
} from "@/lib/admin/api";
import { cn } from "@/lib/utils/cn";

export default function PhotosPage() {
  const [status, setStatus] = useState<"all" | "draft" | "published">("all");
  const [projectId, setProjectId] = useState<string>("all");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [reordering, setReordering] = useState(false);
  const [localOrder, setLocalOrder] = useState<AdminPhoto[] | null>(null);

  const { data: projects = [] } = useAdminProjects();
  const { data: photos = [], isLoading } = useAdminPhotos({
    status,
    projectId: projectId as "all",
    featured: featuredOnly || undefined,
  });
  const { data: orderedPhotos = [] } = useAdminPhotos({
    orderBy: "display",
    projectId: "all",
    status: "all",
  });
  const bulkUpdate = useBulkUpdatePhotos();
  const bulkDelete = useBulkDeletePhotos();
  const reorder = useReorder("photos");

  const ids = useMemo(() => photos.map((p) => p.id), [photos]);
  const allSelected = ids.length > 0 && ids.every((id) => selected.has(id));
  const selectedIds = [...selected].filter((id) => ids.includes(id));

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const runBulk = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      toast.success(msg);
      setSelected(new Set());
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Bulk action failed");
    }
  };

  const reorderList = localOrder ?? orderedPhotos;

  return (
    <div>
      <PageTitle
        title="Photos"
        description={
          reordering
            ? "Drag frames to set the order they appear on the wall."
            : "Upload in bulk, then select photos to publish, feature, assign or delete."
        }
        action={
          <Button
            variant={reordering ? "primary" : "secondary"}
            onClick={() => {
              setReordering((v) => !v);
              setLocalOrder(null);
              setSelected(new Set());
            }}
          >
            {reordering ? "Done" : "Reorder wall"}
          </Button>
        }
      />

      {reordering ? (
        <SortablePhotoGrid
          photos={reorderList}
          onReorder={(orderedIds) => {
            const map = new Map(reorderList.map((p) => [p.id, p]));
            setLocalOrder(orderedIds.map((id) => map.get(id)!).filter(Boolean));
            reorder.mutate(orderedIds, {
              onError: (e) =>
                toast.error(
                  e instanceof Error ? e.message : "Could not save order",
                ),
            });
          }}
        />
      ) : (
        <>
          <PhotoUploader
            projectOptions={projects.map((p) => ({ id: p.id, title: p.title }))}
          />

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as typeof status)}
              className="w-auto"
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </Select>
            <Select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-auto"
            >
              <option value="all">All projects</option>
              <option value="unassigned">Unassigned</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={featuredOnly}
                onChange={(e) => setFeaturedOnly(e.target.checked)}
              />
              Featured only
            </label>
            <button
              type="button"
              onClick={() => setSelected(allSelected ? new Set() : new Set(ids))}
              className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
            >
              {allSelected ? "Clear selection" : "Select all"}
            </button>
            <span className="ml-auto text-sm text-neutral-400">
              {photos.length} photo{photos.length === 1 ? "" : "s"}
            </span>
          </div>

          {selectedIds.length > 0 && (
            <div className="sticky top-2 z-10 mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-neutral-300 bg-white p-2 shadow-sm">
              <span className="px-2 text-sm font-medium text-neutral-700">
                {selectedIds.length} selected
              </span>
              <Button
                size="sm"
                onClick={() =>
                  runBulk(
                    () =>
                      bulkUpdate.mutateAsync({
                        ids: selectedIds,
                        patch: { status: "published" },
                      }),
                    "Published",
                  )
                }
              >
                Publish
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  runBulk(
                    () =>
                      bulkUpdate.mutateAsync({
                        ids: selectedIds,
                        patch: { status: "draft" },
                      }),
                    "Moved to draft",
                  )
                }
              >
                Unpublish
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  runBulk(
                    () =>
                      bulkUpdate.mutateAsync({
                        ids: selectedIds,
                        patch: { featured: true },
                      }),
                    "Featured",
                  )
                }
              >
                Feature
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  runBulk(
                    () =>
                      bulkUpdate.mutateAsync({
                        ids: selectedIds,
                        patch: { featured: false },
                      }),
                    "Unfeatured",
                  )
                }
              >
                Unfeature
              </Button>
              <Select
                className="w-auto"
                value=""
                onChange={(e) => {
                  const v = e.target.value;
                  if (!v) return;
                  runBulk(
                    () =>
                      bulkUpdate.mutateAsync({
                        ids: selectedIds,
                        patch: { project_id: v === "unassigned" ? null : v },
                      }),
                    "Assigned",
                  );
                }}
              >
                <option value="">Assign to…</option>
                <option value="unassigned">Unassigned</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </Select>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  if (
                    confirm(
                      `Delete ${selectedIds.length} photographs permanently?`,
                    )
                  )
                    runBulk(
                      () => bulkDelete.mutateAsync(selectedIds),
                      "Deleted",
                    );
                }}
              >
                Delete
              </Button>
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="ml-auto px-2 text-sm text-neutral-500 hover:text-neutral-900"
              >
                Clear
              </button>
            </div>
          )}

          <div className="mt-4">
            {isLoading ? (
              <p className="text-sm text-neutral-500">Loading…</p>
            ) : photos.length === 0 ? (
              <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
                No photos match. Upload some above.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {photos.map((p) => {
                  const isSel = selected.has(p.id);
                  return (
                    <div
                      key={p.id}
                      className={cn(
                        "group overflow-hidden rounded-lg border bg-white transition-colors",
                        isSel ? "border-neutral-900" : "border-neutral-200",
                      )}
                    >
                      <div className="relative aspect-square bg-neutral-100">
                        <Image
                          src={p.thumbnail_url ?? p.image_url}
                          alt={p.title ?? ""}
                          fill
                          sizes="240px"
                          className="object-cover"
                        />
                        <label className="absolute right-1.5 top-1.5 flex h-6 w-6 cursor-pointer items-center justify-center rounded bg-white/90">
                          <input
                            type="checkbox"
                            checked={isSel}
                            onChange={() => toggle(p.id)}
                          />
                        </label>
                        <div className="absolute left-1.5 top-1.5 flex gap-1">
                          <Badge
                            tone={p.status === "published" ? "green" : "amber"}
                          >
                            {p.status}
                          </Badge>
                          {p.featured && <Badge tone="neutral">★</Badge>}
                        </div>
                      </div>
                      <Link
                        href={`/admin/photos/${p.id}`}
                        className="block p-2 hover:bg-neutral-50"
                      >
                        <p className="truncate text-xs font-medium text-neutral-800">
                          {p.title || "Untitled"}
                        </p>
                        <p className="truncate text-[11px] text-neutral-400">
                          {p.project?.title ?? "Unassigned"}
                        </p>
                      </Link>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
