"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCallbackRef } from "@/lib/utils/use-callback-ref";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MetaLabel } from "@/components/ui/meta-label";
import { formatDateline, frameNumber, looksLikeFilename } from "@/lib/format";
import type { Photo } from "@/lib/types";

type Props = {
  photos: Photo[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export function Lightbox({ photos, index, onClose, onIndexChange }: Props) {
  const [mounted, setMounted] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const open = index !== null && index >= 0 && index < photos.length;
  const photo = open ? photos[index] : null;

  const close = useCallbackRef(onClose);
  const go = useCallbackRef((dir: -1 | 1) => {
    if (index === null) return;
    const next = (index + dir + photos.length) % photos.length;
    onIndexChange(next);
  });

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    document.body.dataset.lightbox = "open";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete document.body.dataset.lightbox;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, go]);

  // preload neighbours
  useEffect(() => {
    if (index === null) return;
    [index + 1, index - 1].forEach((i) => {
      const p = photos[(i + photos.length) % photos.length];
      if (p) {
        const img = new window.Image();
        img.src = p.image_url;
      }
    });
  }, [index, photos]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && photo && (
        <motion.div
          className="fixed inset-0 z-[120] flex flex-col bg-ink/97 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          role="dialog"
          aria-modal="true"
          aria-label={photo.title ?? "Photograph"}
        >
          {/* top bar */}
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <MetaLabel>
              Frame {frameNumber(index!)} / {String(photos.length).padStart(2, "0")}
            </MetaLabel>
            <button
              type="button"
              onClick={close}
              className="text-meta text-ash transition-colors hover:text-paper"
            >
              Close ✕
            </button>
          </div>

          {/* stage */}
          <div
            className="relative flex-1"
            onTouchStart={(e) => {
              touchStart.current = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY,
              };
            }}
            onTouchEnd={(e) => {
              const start = touchStart.current;
              if (!start) return;
              const dx = e.changedTouches[0].clientX - start.x;
              const dy = e.changedTouches[0].clientY - start.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                go(dx < 0 ? 1 : -1);
              } else if (dy > 80 && Math.abs(dy) > Math.abs(dx)) {
                close();
              }
              touchStart.current = null;
            }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={photo.id}
                className="absolute inset-0 flex items-center justify-center px-4 sm:px-16"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.2 }}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={photo.image_url}
                    alt={photo.title ?? photo.description ?? "Photograph"}
                    fill
                    sizes="100vw"
                    className="rounded-lg object-contain"
                    priority
                  />
                </div>
              </motion.div>
            </AnimatePresence>

            {/* arrows (pointer devices) */}
            <button
              type="button"
              onClick={() => go(-1)}
              className="text-meta absolute left-0 top-1/2 hidden -translate-y-1/2 px-6 py-10 text-ash transition-colors hover:text-paper sm:block"
              aria-label="Previous photograph"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="text-meta absolute right-0 top-1/2 hidden -translate-y-1/2 px-6 py-10 text-ash transition-colors hover:text-paper sm:block"
              aria-label="Next photograph"
            >
              Next →
            </button>
          </div>

          {/* caption */}
          <div className="border-t border-ink-line px-5 py-5 sm:px-8">
            <div className="mx-auto flex max-w-[110rem] flex-col gap-1">
              <p className="font-display text-lg font-semibold text-paper">
                {photo.title && !looksLikeFilename(photo.title)
                  ? photo.title
                  : `Frame ${frameNumber(index!)}`}
              </p>
              {formatDateline(photo.location, photo.year) && (
                <MetaLabel>
                  {formatDateline(photo.location, photo.year)}
                </MetaLabel>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
