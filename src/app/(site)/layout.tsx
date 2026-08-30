import Link from "next/link";
import type { ReactNode } from "react";
import { IntroGate } from "@/components/intro/intro-gate";
import { GrainOverlay } from "@/components/portfolio/grain-overlay";
import { SiteFooter } from "@/components/portfolio/site-footer";
import { getHeroData } from "@/lib/queries/site";

export default async function SiteLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { settings, photo } = await getHeroData();

  return (
    <>
      <GrainOverlay />
      <IntroGate
        config={{
          enabled: settings.intro_enabled,
          focusingText: settings.intro_text_focusing,
          enterText: settings.intro_text_enter,
          soundEnabled: settings.intro_shutter_sound,
          heroImageUrl: photo?.image_url ?? null,
        }}
      />
      {/* no nav bar — just a small home mark, top-left */}
      <Link
        href="/"
        className="fixed left-4 top-4 z-40 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 font-display text-sm font-semibold tracking-tight text-paper backdrop-blur transition-colors hover:bg-ink sm:left-6 sm:top-6"
      >
        Frames
        <span className="h-1.5 w-1.5 rounded-full bg-safelight" />
      </Link>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
