"use client";

import { useEffect } from "react";

/** Reduced-motion intro: a still camera prompt, one tap in, no animation. */
export function ReducedMotionIntro({
  enterText,
  onDone,
}: {
  enterText: string;
  onDone: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        onDone();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black px-6">
      <div className="w-full max-w-sm rounded-[22px] border border-white/10 bg-[#1b1a18] p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
          <svg
            width="26"
            height="26"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="text-paper"
          >
            <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.2a2 2 0 0 0 1.7-1l.6-1a2 2 0 0 1 1.7-1h2.6a2 2 0 0 1 1.7 1l.6 1a2 2 0 0 0 1.7 1h1.2A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
            <circle cx="12" cy="13" r="3.4" />
          </svg>
        </div>
        <h2 className="mt-5 text-lg font-semibold text-paper">
          Saurabh Photography
        </h2>
        <p className="mt-2 text-sm text-white/55">Tap to enter the wall.</p>
        <button
          type="button"
          onClick={onDone}
          className="mt-6 w-full rounded-xl bg-safelight py-3 text-sm font-semibold text-paper"
        >
          {enterText}
        </button>
      </div>
    </div>
  );
}
