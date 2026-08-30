import { cn } from "@/lib/utils/cn";

/**
 * The small mono, wide-tracked camera-detail label used throughout the site:
 * `FRAME 01`, `35MM`, `F/2.0`, `1/500`.
 */
export function MetaLabel({
  children,
  className,
  tick = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** Prefix with a hairline tick, like a lens index mark. */
  tick?: boolean;
}) {
  return (
    <span className={cn("text-meta inline-flex items-center gap-2", className)}>
      {tick && <span aria-hidden className="h-px w-4 bg-ash-dim" />}
      {children}
    </span>
  );
}
