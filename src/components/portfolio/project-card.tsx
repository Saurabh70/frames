import Link from "next/link";
import { MetaLabel } from "@/components/ui/meta-label";
import { formatDateline, frameNumber } from "@/lib/format";
import type { ProjectWithCount } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { PhotoImage } from "./photo-image";

export function ProjectCard({
  project,
  index,
  priority = false,
  className,
}: {
  project: ProjectWithCount;
  index: number;
  priority?: boolean;
  className?: string;
}) {
  const dateline = formatDateline(project.location, project.year);

  return (
    <Link
      href={`/work/${project.slug}`}
      className={cn("group block", className)}
      style={{ viewTransitionName: `project-${project.slug}` }}
    >
      <div className="relative overflow-hidden">
        {project.cover_image_url ? (
          <PhotoImage
            src={project.cover_image_url}
            alt={project.title}
            aspectRatio="4 / 3"
            priority={priority}
            sizes="(min-width: 1024px) 46vw, 100vw"
            imgClassName="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full items-center justify-center border border-ink-line bg-ink-raised">
            <MetaLabel>No cover</MetaLabel>
          </div>
        )}
        <span className="absolute left-4 top-4">
          <MetaLabel className="text-paper/80">{frameNumber(index)}</MetaLabel>
        </span>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl tracking-tight text-paper transition-colors group-hover:text-white sm:text-3xl">
          {project.title}
        </h3>
        <MetaLabel className="shrink-0">
          {project.photo_count} {project.photo_count === 1 ? "frame" : "frames"}
        </MetaLabel>
      </div>
      {(project.category || dateline) && (
        <MetaLabel className="mt-2 block text-ash">
          {[project.category?.name, dateline].filter(Boolean).join(" · ")}
        </MetaLabel>
      )}
    </Link>
  );
}
