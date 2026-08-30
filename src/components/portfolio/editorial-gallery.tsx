"use client";

import { useState } from "react";
import type { Photo } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { Lightbox } from "./lightbox";
import { PhotoFigure } from "./photo-figure";

type Block =
  | { kind: "full"; items: number[] }
  | { kind: "wide"; items: number[] }
  | { kind: "single"; items: number[]; align: "start" | "end" }
  | { kind: "pair"; items: number[] };

/**
 * Turns a flat list of photographs into a varied editorial rhythm — full-bleed
 * frames, offset singles, portrait/landscape pairs, the occasional big hero —
 * driven by each photo's orientation and its position in the sequence.
 */
function buildLayout(photos: Photo[]): Block[] {
  const blocks: Block[] = [];
  let i = 0;
  let singleAlign: "start" | "end" = "start";

  while (i < photos.length) {
    const p = photos[i];
    const next = photos[i + 1];
    const remaining = photos.length - i;

    if (i === 0 || i % 9 === 0) {
      blocks.push({ kind: "full", items: [i] });
      i += 1;
      continue;
    }

    if (
      next &&
      p.orientation === "portrait" &&
      next.orientation === "portrait" &&
      remaining >= 2
    ) {
      blocks.push({ kind: "pair", items: [i, i + 1] });
      i += 2;
      continue;
    }

    if (
      next &&
      p.orientation === "landscape" &&
      next.orientation === "landscape" &&
      i % 4 === 1 &&
      remaining >= 2
    ) {
      blocks.push({ kind: "pair", items: [i, i + 1] });
      i += 2;
      continue;
    }

    if (i % 5 === 3) {
      blocks.push({ kind: "wide", items: [i] });
      i += 1;
      continue;
    }

    blocks.push({ kind: "single", items: [i], align: singleAlign });
    singleAlign = singleAlign === "start" ? "end" : "start";
    i += 1;
  }

  return blocks;
}

export function EditorialGallery({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);
  const blocks = buildLayout(photos);

  return (
    <>
      <div className="mx-auto flex max-w-[110rem] flex-col gap-16 px-5 sm:gap-24 sm:px-8">
        {blocks.map((block, bi) => {
          if (block.kind === "full") {
            const idx = block.items[0];
            return (
              <PhotoFigure
                key={photos[idx].id}
                photo={photos[idx]}
                index={idx}
                onOpen={setActive}
                sizes="100vw"
                priority={bi === 0}
                className="w-full"
              />
            );
          }

          if (block.kind === "wide") {
            const idx = block.items[0];
            return (
              <PhotoFigure
                key={photos[idx].id}
                photo={photos[idx]}
                index={idx}
                onOpen={setActive}
                sizes="(min-width: 1024px) 92vw, 100vw"
                className="mx-auto w-full lg:w-[92%]"
              />
            );
          }

          if (block.kind === "pair") {
            return (
              <div
                key={`pair-${bi}`}
                className="grid gap-6 sm:grid-cols-2 sm:gap-8"
              >
                {block.items.map((idx) => (
                  <PhotoFigure
                    key={photos[idx].id}
                    photo={photos[idx]}
                    index={idx}
                    onOpen={setActive}
                    sizes="(min-width: 640px) 46vw, 100vw"
                  />
                ))}
              </div>
            );
          }

          const idx = block.items[0];
          return (
            <PhotoFigure
              key={photos[idx].id}
              photo={photos[idx]}
              index={idx}
              onOpen={setActive}
              sizes="(min-width: 1024px) 58vw, (min-width: 640px) 80vw, 100vw"
              className={cn(
                "w-full sm:w-4/5 lg:w-[58%]",
                block.align === "start" ? "lg:mr-auto" : "lg:ml-auto",
              )}
            />
          );
        })}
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
