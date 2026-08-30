import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialGallery } from "@/components/portfolio/editorial-gallery";
import { MetaLabel } from "@/components/ui/meta-label";
import { formatDateline } from "@/lib/format";
import { getProjectBySlug } from "@/lib/queries/projects";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Not found" };
  return {
    title: project.title,
    description: project.description ?? undefined,
    openGraph: project.cover_image_url
      ? { images: [{ url: project.cover_image_url }] }
      : undefined,
  };
}

export default async function ProjectPage({
  params,
}: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const dateline = formatDateline(project.location, project.year);

  return (
    <article className="pb-32">
      <header className="mx-auto max-w-[110rem] px-5 pt-32 sm:px-8 sm:pt-40">
        <Link
          href="/work"
          className="text-meta text-ash transition-colors hover:text-paper"
        >
          ← Work
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          {project.category && (
            <MetaLabel tick>{project.category.name}</MetaLabel>
          )}
          {dateline && <MetaLabel className="text-ash">{dateline}</MetaLabel>}
          <MetaLabel className="text-ash-dim">
            {String(project.photos.length).padStart(2, "0")} frames
          </MetaLabel>
        </div>

        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.75rem,8vw,7rem)] font-light leading-[0.95] tracking-[-0.02em] text-paper">
          {project.title}
        </h1>

        {project.description && (
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper-dim">
            {project.description}
          </p>
        )}
      </header>

      <div className="mt-20 sm:mt-28">
        {project.photos.length > 0 ? (
          <EditorialGallery photos={project.photos} />
        ) : (
          <div className="mx-auto max-w-[110rem] border-y border-ink-line px-5 py-24 text-center sm:px-8">
            <MetaLabel className="text-ash">No frames in this roll yet</MetaLabel>
          </div>
        )}
      </div>
    </article>
  );
}
