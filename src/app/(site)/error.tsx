"use client";

import { useEffect } from "react";
import { MetaLabel } from "@/components/ui/meta-label";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-[110rem] flex-col items-center justify-center px-5 text-center sm:px-8">
      <MetaLabel className="text-safelight">Exposure failed</MetaLabel>
      <h1 className="mt-6 font-display text-4xl font-light text-paper">
        The frame didn&rsquo;t develop.
      </h1>
      <p className="mt-4 max-w-md text-paper-dim">
        Something went wrong loading this page. It&rsquo;s usually temporary.
      </p>
      <button
        type="button"
        onClick={reset}
        className="text-meta mt-8 border border-ink-line px-6 py-4 text-paper-dim transition-colors hover:border-paper-dim hover:text-paper"
      >
        Try again →
      </button>
    </div>
  );
}
