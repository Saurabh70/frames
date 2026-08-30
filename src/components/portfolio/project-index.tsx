import Link from "next/link";
import { MetaLabel } from "@/components/ui/meta-label";
import { formatDateline, frameNumber } from "@/lib/format";
import type { ProjectWithCount } from "@/lib/types";
import { PhotoImage } from "./photo-image";

export function ProjectIndex({ projects }: { projects: ProjectWithCount[] }) {
  return (
    <ul className="border-t border-ink-line">
      {projects.map((project, i) => {
        const dateline = formatDateline(project.location, project.year);
        return (
          <li key={project.id}>
            <Link
              href={`/work/${project.slug}`}
              className="group grid grid-cols-[3ch_1fr_auto] items-center gap-4 border-b border-ink-line py-6 sm:grid-cols-[4ch_6rem_1fr_auto] sm:gap-8 sm:py-8"
              style={{ viewTransitionName: `project-${project.slug}` }}
            >
              <MetaLabel className="text-ash-dim">
                {frameNumber(i)}
              </MetaLabel>

              <div className="hidden h-14 w-24 overflow-hidden rounded-lg sm:block">
                {project.cover_image_url ? (
                  <PhotoImage
                    src={project.cover_image_url}
                    alt=""
                    fill
                    sizes="96px"
                    quality={45}
                    imgClassName="grayscale transition-all duration-700 group-hover:grayscale-0 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full border border-ink-line" />
                )}
              </div>

              <div className="min-w-0">
                <h2 className="truncate font-display text-[clamp(1.6rem,4.5vw,3rem)] font-light leading-tight tracking-tight text-paper transition-colors group-hover:text-white">
                  {project.title}
                </h2>
                {(project.category || dateline) && (
                  <MetaLabel className="mt-1.5 block text-ash">
                    {[project.category?.name, dateline]
                      .filter(Boolean)
                      .join(" · ")}
                  </MetaLabel>
                )}
              </div>

              <MetaLabel className="shrink-0 text-ash">
                {String(project.photo_count).padStart(2, "0")}
              </MetaLabel>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
