"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/cn";

type Props = {
  src: string;
  alt: string;
  width?: number | null;
  height?: number | null;
  sizes?: string;
  priority?: boolean;
  quality?: number;
  className?: string;
  imgClassName?: string;
  /** Force a crop, e.g. "3 / 2" or "4 / 5" (implies fill + object-cover). */
  aspectRatio?: string;
  /** Fill the nearest positioned ancestor (implies object-cover). */
  fill?: boolean;
};

// Shown, one per frame, while the photograph loads — like a photographer
// talking you through the shot.
const LOADING_WORDS = [
  "Say cheese",
  "Hold it",
  "Smile",
  "Click",
  "Snap",
  "Action",
  "Focus",
  "Don’t move",
  "Look here",
  "Big smile",
  "One more",
  "Perfect",
  "Strike a pose",
  "3… 2… 1",
  "Chin up",
  "Eyes here",
  "Steady",
  "Gorgeous",
  "And… now",
  "Frame it",
];

function seedOf(src: string): number {
  let h = 0;
  for (let i = 0; i < src.length; i += 1) h = (h * 31 + src.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** next/image with a blur-in, a playful loading word, and a "missing frame" fallback. */
export function PhotoImage({
  src,
  alt,
  width,
  height,
  sizes = "100vw",
  priority = false,
  quality = 75,
  className,
  imgClassName,
  aspectRatio,
  fill = false,
}: Props) {
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [wordIndex, setWordIndex] = useState(
    () => seedOf(src) % LOADING_WORDS.length,
  );
  const useFill = fill || Boolean(aspectRatio);
  const wrapperStyle = aspectRatio ? { aspectRatio } : undefined;

  useEffect(() => {
    if (status !== "loading") return;
    const id = window.setInterval(() => {
      setWordIndex(
        (i) => (i + 1 + Math.floor(Math.random() * 3)) % LOADING_WORDS.length,
      );
    }, 340);
    return () => window.clearInterval(id);
  }, [status]);

  if (status === "error") {
    return (
      <div
        style={wrapperStyle}
        className={cn(
          "flex items-center justify-center border border-ink-line bg-ink-raised",
          fill ? "absolute inset-0 h-full" : !aspectRatio && "aspect-[3/2]",
          "w-full",
          className,
        )}
      >
        <span className="text-meta">Missing frame</span>
      </div>
    );
  }

  const img = {
    src,
    alt,
    sizes,
    priority,
    quality,
    onLoad: () => setStatus("loaded"),
    onError: () => setStatus("error"),
    className: cn(
      "object-cover transition-[opacity,filter] duration-700 ease-out",
      status === "loaded" ? "opacity-100 blur-0" : "opacity-0 blur-md",
      imgClassName,
    ),
  };

  return (
    <div
      style={wrapperStyle}
      className={cn(
        "relative overflow-hidden bg-ink-raised",
        fill ? "h-full w-full" : "w-full",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-[1] grid place-items-center px-4 text-center transition-opacity duration-500",
          status === "loaded" ? "opacity-0" : "opacity-100",
        )}
      >
        <span
          key={wordIndex}
          className="word-flick font-mono text-[0.62rem] uppercase tracking-[0.3em] text-ash-dim"
        >
          {LOADING_WORDS[wordIndex]}
        </span>
      </span>

      {useFill ? (
        <Image {...img} fill />
      ) : (
        <Image {...img} width={width ?? 1600} height={height ?? 1067} />
      )}
    </div>
  );
}
