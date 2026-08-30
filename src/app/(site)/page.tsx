import type { Metadata } from "next";
import Link from "next/link";
import { PhotoWall } from "@/components/portfolio/photo-wall";
import { MetaLabel } from "@/components/ui/meta-label";
import { getWallPhotos } from "@/lib/queries/photos";
import { getSiteSettings } from "@/lib/queries/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  description: "A photographic diary — every frame, one wall.",
};

export default async function HomePage() {
  const [settings, photos] = await Promise.all([
    getSiteSettings(),
    getWallPhotos(),
  ]);

  return (
    <div className="px-3 pb-24 pt-20 sm:px-5 sm:pt-24">
      <header className="mx-auto mb-8 flex max-w-[120rem] flex-col gap-4 px-2 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <MetaLabel tick className="text-ash">
            {settings.hero_subtitle}
          </MetaLabel>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ash">
            {settings.hero_description ??
              "Everything I have pointed a camera at. Tap any frame."}
          </p>
        </div>
        <nav className="flex items-center gap-5">
          <Link
            href="/work"
            className="text-meta text-ash transition-colors hover:text-paper"
          >
            Projects
          </Link>
          <Link
            href="/about"
            className="text-meta text-ash transition-colors hover:text-paper"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="text-meta text-ash transition-colors hover:text-paper"
          >
            Contact
          </Link>
        </nav>
      </header>

      <div className="mx-auto max-w-[120rem]">
        {photos.length > 0 ? (
          <PhotoWall photos={photos} />
        ) : (
          <div className="border-y border-ink-line py-32 text-center">
            <MetaLabel className="text-ash">The wall is empty</MetaLabel>
            <p className="mt-4 text-paper-dim">
              Publish photographs from the admin dashboard and they&rsquo;ll
              appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
