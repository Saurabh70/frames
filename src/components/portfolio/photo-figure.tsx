"use client";

import { MetaLabel } from "@/components/ui/meta-label";
import { frameNumber } from "@/lib/format";
import type { Photo } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { PhotoImage } from "./photo-image";

function Corners() {
  const base = "absolute h-5 w-5 border-paper/60";
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-3 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
    >
      <span className={cn(base, "left-0 top-0 border-l border-t")} />
      <span className={cn(base, "right-0 top-0 border-r border-t")} />
      <span className={cn(base, "bottom-0 left-0 border-b border-l")} />
      <span className={cn(base, "bottom-0 right-0 border-b border-r")} />
      <span className="text-meta absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-paper/70">
        Focus
      </span>
    </span>
  );
}

export function PhotoFigure({
  photo,
  index,
  sizes = "100vw",
  priority = false,
  onOpen,
  className,
  imageClassName,
  aspectRatio,
  showCaption = true,
}: {
  photo: Photo;
  index: number;
  sizes?: string;
  priority?: boolean;
  onOpen?: (index: number) => void;
  className?: string;
  imageClassName?: string;
  aspectRatio?: string;
  showCaption?: boolean;
}) {
  const alt =
    photo.title?.trim() ||
    photo.description?.trim() ||
    `Photograph ${frameNumber(index)}`;
  const interactive = Boolean(onOpen);

  const media = (
    <span className="relative block overflow-hidden rounded-[var(--radius-frame)] bg-ink-raised">
      <PhotoImage
        src={photo.image_url}
        alt={alt}
        width={photo.width}
        height={photo.height}
        sizes={sizes}
        priority={priority}
        aspectRatio={aspectRatio}
        imgClassName={cn(
          "transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]",
          imageClassName,
        )}
      />
      {interactive && <Corners />}
    </span>
  );

  return (
    <figure className={cn("group", className)}>
      {interactive ? (
        <button
          type="button"
          onClick={() => onOpen?.(index)}
          className="block w-full cursor-pointer text-left"
          aria-label={`Open ${alt} full screen`}
        >
          {media}
        </button>
      ) : (
        media
      )}

      {showCaption && (photo.title || photo.location) && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-4">
          <span className="truncate text-sm text-paper-dim">
            {photo.title || photo.location}
          </span>
          <MetaLabel className="shrink-0">{frameNumber(index)}</MetaLabel>
        </figcaption>
      )}
    </figure>
  );
}
