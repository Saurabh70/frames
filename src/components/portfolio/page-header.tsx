import type { ReactNode } from "react";
import { MetaLabel } from "@/components/ui/meta-label";
import { cn } from "@/lib/utils/cn";

export function PageHeader({
  eyebrow,
  title,
  lede,
  className,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  lede?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <header
      className={cn(
        "mx-auto max-w-[110rem] px-5 pt-32 sm:px-8 sm:pt-40",
        className,
      )}
    >
      {eyebrow && (
        <MetaLabel tick className="mb-6">
          {eyebrow}
        </MetaLabel>
      )}
      <h1 className="max-w-4xl font-display text-[clamp(2.75rem,7vw,6rem)] font-light leading-[0.98] tracking-[-0.02em] text-paper">
        {title}
      </h1>
      {lede && (
        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper-dim sm:text-xl">
          {lede}
        </p>
      )}
      {children}
    </header>
  );
}
