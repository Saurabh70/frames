"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MetaLabel } from "@/components/ui/meta-label";
import { frameNumber } from "@/lib/format";
import type { WallPhoto } from "@/lib/queries/photos";
import { cn } from "@/lib/utils/cn";
import { Lightbox } from "./lightbox";
import { PhotoImage } from "./photo-image";

const PAGE = 24;

function useColumnCount() {
  const [n, setN] = useState(3);
  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      setN(w >= 1536 ? 5 : w >= 1180 ? 4 : w >= 760 ? 3 : w >= 460 ? 2 : 1);
    };
    calc();
    window.addEventListener("resize", calc);
    return () => window.removeEventListener("resize", calc);
  }, []);
  return n;
}

/** Distribute into N balanced columns using each photo's aspect ratio. */
function toColumns(photos: WallPhoto[], n: number) {
  const cols: { photo: WallPhoto; index: number }[][] = Array.from(
    { length: n },
    () => [],
  );
  const heights = new Array(n).fill(0);
  photos.forEach((photo, index) => {
    const ratio =
      photo.width && photo.height ? photo.height / photo.width : 0.68;
    let shortest = 0;
    for (let i = 1; i < n; i += 1) {
      if (heights[i] < heights[shortest]) shortest = i;
    }
    cols[shortest].push({ photo, index });
    heights[shortest] += ratio + 0.06;
  });
  return cols;
}

export function PhotoWall({ photos }: { photos: WallPhoto[] }) {
  const columnCount = useColumnCount();
  const [filter, setFilter] = useState<string>("all");
  const [active, setActive] = useState<number | null>(null);
  const [count, setCount] = useState(Math.min(PAGE, photos.length));
  const sentinel = useRef<HTMLDivElement>(null);

  const filters = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of photos) {
      const c = p.project?.category;
      if (c && !seen.has(c.slug)) seen.set(c.slug, c.name);
    }
    return [
      { slug: "all", name: "All" },
      ...[...seen].map(([slug, name]) => ({ slug, name })),
    ];
  }, [photos]);

  const filtered = useMemo(
    () =>
      filter === "all"
        ? photos
        : photos.filter((p) => p.project?.category?.slug === filter),
    [photos, filter],
  );

  useEffect(() => {
    setCount(Math.min(PAGE, filtered.length));
  }, [filter, filtered.length]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setCount((c) => Math.min(c + PAGE, filtered.length));
        }
      },
      { rootMargin: "1200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filtered.length]);

  const shown = useMemo(() => filtered.slice(0, count), [filtered, count]);
  const columns = useMemo(
    () => toColumns(shown, columnCount),
    [shown, columnCount],
  );

  return (
    <div>
      {filters.length > 2 && (
        <div className="mb-8 flex flex-wrap gap-2 px-1">
          {filters.map((f) => (
            <button
              key={f.slug}
              type="button"
              onClick={() => setFilter(f.slug)}
              className={cn(
                "rounded-full border px-4 py-2 text-[0.8rem] transition-colors",
                filter === f.slug
                  ? "border-paper/50 bg-paper/10 text-paper"
                  : "border-ink-line text-ash hover:border-ash hover:text-paper",
              )}
            >
              {f.name}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-3 sm:gap-4">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-1 flex-col gap-3 sm:gap-4">
            {col.map(({ photo, index }) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActive(index)}
                className="group relative block w-full overflow-hidden rounded-[var(--radius-frame)] bg-ink-raised"
                aria-label={`Open ${photo.title ?? "photograph"} full screen`}
              >
                <PhotoImage
                  src={photo.image_url}
                  alt={photo.title ?? photo.description ?? "Photograph"}
                  width={photo.width}
                  height={photo.height}
                  sizes="(min-width:1536px) 19vw, (min-width:1180px) 24vw, (min-width:760px) 32vw, (min-width:460px) 48vw, 96vw"
                  priority={index < 4}
                  imgClassName="transition-transform duration-[1400ms] ease-out group-hover:scale-[1.05]"
                />
                <span className="pointer-events-none absolute inset-0 rounded-[var(--radius-frame)] bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />
                {photo.featured && (
                  <span
                    aria-hidden
                    title="Featured"
                    className="pointer-events-none absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-safelight shadow-[0_0_0_3px_rgba(0,0,0,0.25)]"
                  />
                )}
                <span className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-full bg-white/90 px-2 py-1 opacity-0 shadow-sm backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-safelight" />
                  <span className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.15em] text-neutral-800">
                    {frameNumber(index)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      <div ref={sentinel} aria-hidden className="h-px w-full" />

      {filtered.length === 0 && (
        <div className="border-y border-ink-line py-24 text-center">
          <MetaLabel className="text-ash">Nothing here yet</MetaLabel>
        </div>
      )}

      <Lightbox
        photos={filtered}
        index={active}
        onClose={() => setActive(null)}
        onIndexChange={setActive}
      />
    </div>
  );
}
