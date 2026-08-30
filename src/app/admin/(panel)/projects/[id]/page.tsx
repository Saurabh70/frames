"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { PhotoUploader } from "@/components/admin/photo-uploader";
import { ProjectForm } from "@/components/admin/project-form";
import { SortableList } from "@/components/admin/sortable-list";
import { Badge, Button, PageTitle } from "@/components/admin/ui";
import {
  useAdminPhotos,
  useAdminProject,
  useDeleteProject,
  useReorder,
  useUpdatePhoto,
} from "@/lib/admin/api";

export default function ProjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: project, isLoading } = useAdminProject(id);
  const { data: photos = [] } = useAdminPhotos({ projectId: id });
  const reorder = useReorder("photos");
  const updatePhoto = useUpdatePhoto();
  const del = useDeleteProject();

  if (isLoading) return <p className="text-sm text-neutral-500">Loading…</p>;
  if (!project)
    return (
      <div>
        <p className="text-sm text-neutral-500">Project not found.</p>
        <Link href="/admin/projects" className="text-sm underline">
          Back to projects
        </Link>
      </div>
    );

  const ordered = [...photos].sort(
    (a, b) => a.display_order - b.display_order,
  );

  return (
    <div className="space-y-10">
      <div>
        <PageTitle
          title={project.title}
          description="Edit the project, then arrange its photographs below."
          action={
            <Button
              variant="danger"
              onClick={() => {
                if (confirm(`Delete "${project.title}"?`)) {
                  del.mutate(project.id, {
                    onSuccess: () => {
                      toast.success("Project deleted");
                      router.push("/admin/projects");
                    },
                  });
                }
              }}
            >
              Delete project
            </Button>
          }
        />
        <ProjectForm project={project} onSaved={() => toast.success("Saved")} />
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-500">
          Photographs ({ordered.length})
        </h2>
        <PhotoUploader projectId={project.id} />

        <div className="mt-4">
          {ordered.length === 0 ? (
            <p className="text-sm text-neutral-400">
              No photos in this project yet. Upload above.
            </p>
          ) : (
            <SortableList
              items={ordered}
              onReorder={(ids) => reorder.mutate(ids)}
            >
              {(photo, handle) => (
                <div className="flex items-center gap-3 rounded-lg border border-neutral-200 bg-white p-2">
                  <button
                    type="button"
                    {...handle}
                    className="cursor-grab px-1 text-neutral-300 hover:text-neutral-600"
                    aria-label="Drag to reorder"
                  >
                    ⋮⋮
                  </button>
                  <div className="relative h-10 w-14 shrink-0 overflow-hidden rounded bg-neutral-100">
                    <Image
                      src={photo.thumbnail_url ?? photo.image_url}
                      alt=""
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <p className="min-w-0 flex-1 truncate text-sm text-neutral-800">
                    {photo.title || "Untitled"}
                  </p>
                  <Badge
                    tone={photo.status === "published" ? "green" : "amber"}
                  >
                    {photo.status}
                  </Badge>
                  <Link
                    href={`/admin/photos/${photo.id}`}
                    className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      updatePhoto.mutate({
                        id: photo.id,
                        patch: { project_id: null },
                      })
                    }
                    className="text-sm text-neutral-400 hover:text-neutral-700"
                  >
                    Remove
                  </button>
                </div>
              )}
            </SortableList>
          )}
        </div>
      </div>
    </div>
  );
}
