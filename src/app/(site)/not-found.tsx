import Link from "next/link";
import { MetaLabel } from "@/components/ui/meta-label";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[110rem] flex-col items-center justify-center px-5 text-center sm:px-8">
      <MetaLabel className="text-ash">Frame 404</MetaLabel>
      <h1 className="mt-6 font-display text-[clamp(3rem,10vw,7rem)] font-light leading-none text-paper">
        Nothing on this roll
      </h1>
      <p className="mt-6 max-w-md text-paper-dim">
        This page was never exposed, or it&rsquo;s been pulled from the archive.
      </p>
      <div className="mt-10 flex gap-6">
        <Link
          href="/"
          className="text-meta border border-ink-line px-6 py-4 text-paper-dim transition-colors hover:border-paper-dim hover:text-paper"
        >
          Home
        </Link>
        <Link
          href="/work"
          className="text-meta border border-ink-line px-6 py-4 text-paper-dim transition-colors hover:border-paper-dim hover:text-paper"
        >
          See the work
        </Link>
      </div>
    </div>
  );
}
