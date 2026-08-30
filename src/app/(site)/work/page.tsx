import type { Metadata } from "next";
import { PageHeader } from "@/components/portfolio/page-header";
import { ProjectIndex } from "@/components/portfolio/project-index";
import { MetaLabel } from "@/components/ui/meta-label";
import { getPublishedProjects } from "@/lib/queries/projects";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Work",
  description: "Editorial photography projects — street, people, travel, portraits, places, moments.",
};

export default async function WorkPage() {
  const projects = await getPublishedProjects();

  return (
    <div className="pb-32">
      <PageHeader
        eyebrow={`${String(projects.length).padStart(2, "0")} projects`}
        title="Work"
        lede="Bodies of work made over the last few years — mostly on the street, mostly in available light."
      />

      <div className="mx-auto mt-20 max-w-[110rem] px-5 sm:px-8">
        {projects.length > 0 ? (
          <ProjectIndex projects={projects} />
        ) : (
          <div className="border-y border-ink-line py-24 text-center">
            <MetaLabel className="text-ash">No published projects yet</MetaLabel>
            <p className="mt-4 text-paper-dim">
              Projects created in the admin dashboard will appear here once
              published.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
