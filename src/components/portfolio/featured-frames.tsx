"use client";

import { useState } from "react";
import type { Photo } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { Lightbox } from "./lightbox";
import { PhotoFigure } from "./photo-figure";

/** Home-page band of featured photographs — responsive grid, shared lightbox. */
export function FeaturedFrames({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  if (photos.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3">
        {photos.map((photo, i) => (
          <PhotoFigure
            key={photo.id}
            photo={photo}
            index={i}
            onOpen={setActive}
            showCaption={false}
            sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 100vw"
            className={cn(i % 5 === 0 && "sm:col-span-2 lg:col-span-2")}
            aspectRatio={i % 5 === 0 ? "16 / 10" : "3 / 2"}
          />
        ))}
      </div>

      <Lightbox
        photos={photos}
        index={active}
        onClose={() => setActive(null)}
        onIndexChange={setActive}
      />
    </>
  );
}
