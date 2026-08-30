"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ProjectForm } from "@/components/admin/project-form";
import { SortableList } from "@/components/admin/sortable-list";
import { Badge, Button, PageTitle } from "@/components/admin/ui";
import {
  useAdminProjects,
  useDeleteProject,
  useReorder,
  useUpdateProject,
} from "@/lib/admin/api";

export default function ProjectsPage() {
  const router = useRouter();
  const { data: projects = [], isLoading } = useAdminProjects();
  const reorder = useReorder("projects");
  const update = useUpdateProject();
  const del = useDeleteProject();
  const [creating, setCreating] = useState(false);

  return (
    <div>
      <PageTitle
        title="Projects"
        description="Drag to reorder. Order and feature state drive the homepage and /work."
        action={
          <Button onClick={() => setCreating((v) => !v)}>
            {creating ? "Close" : "New project"}
          </Button>
        }
      />

      {creating && (
        <div className="mb-8 rounded-xl border border-neutral-200 bg-white p-5">
          <ProjectForm
            onSaved={(id) => router.push(`/admin/projects/${id}`)}
          />
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-neutral-500">Loading…</p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
          No projects yet. Create one to group your photographs.
        </div>
      ) : (
        <SortableList
          items={projects}
          onReorder={(ids) => reorder.mutate(ids)}
        >
          {(project, handle) => (
            <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-3">
              <button
                type="button"
                {...handle}
                className="cursor-grab px-1 text-neutral-300 hover:text-neutral-600"
                aria-label="Drag to reorder"
              >
                ⋮⋮
              </button>
              <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded bg-neutral-100">
                {project.cover_image_url && (
                  <Image
                    src={project.cover_image_url}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-neutral-900">
                  {project.title}
                </p>
                <p className="truncate text-xs text-neutral-400">
                  /work/{project.slug} · {project.category?.name ?? "no category"}{" "}
                  · {project.photos?.[0]?.count ?? 0} photos
                </p>
              </div>
              <Badge tone={project.status === "published" ? "green" : "amber"}>
                {project.status}
              </Badge>
              <button
                type="button"
                onClick={() =>
                  update.mutate({
                    id: project.id,
                    patch: { featured: !project.featured },
                  })
                }
                className={`text-lg ${project.featured ? "text-amber-500" : "text-neutral-300"}`}
                title="Toggle featured"
              >
                ★
              </button>
              <Link
                href={`/admin/projects/${project.id}`}
                className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (
                    confirm(
                      `Delete "${project.title}"? Photos stay but become unassigned.`,
                    )
                  ) {
                    del.mutate(project.id, {
                      onSuccess: () => toast.success("Project deleted"),
                    });
                  }
                }}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Delete
              </button>
            </div>
          )}
        </SortableList>
      )}
    </div>
  );
}
