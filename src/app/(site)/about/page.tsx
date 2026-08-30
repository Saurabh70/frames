import type { Metadata } from "next";
import Link from "next/link";
import { PhotoImage } from "@/components/portfolio/photo-image";
import { Reveal } from "@/components/portfolio/reveal";
import { MetaLabel } from "@/components/ui/meta-label";
import { getAbout } from "@/lib/queries/about";
import { getSiteSettings } from "@/lib/queries/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About",
  description: "About the photographer.",
};

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="border-t border-ink-line py-5">
      <MetaLabel className="text-ash-dim">{label}</MetaLabel>
      <p className="mt-2 text-paper-dim">{value}</p>
    </div>
  );
}

export default async function AboutPage() {
  const [about, settings] = await Promise.all([getAbout(), getSiteSettings()]);

  const name = about?.name ?? "Saurabh";
  const email = about?.email ?? settings.contact_email;

  return (
    <div className="pb-32">
      <header className="mx-auto max-w-[110rem] px-5 pt-32 sm:px-8 sm:pt-40">
        <MetaLabel tick>About the frame</MetaLabel>
        <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.75rem,8vw,7rem)] font-light leading-[0.95] tracking-[-0.02em] text-paper">
          {name}
        </h1>
        {about?.headline && (
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-paper-dim">
            {about.headline}
          </p>
        )}
      </header>

      <div className="mx-auto mt-20 grid max-w-[110rem] gap-12 px-5 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        <Reveal className="order-2 lg:order-1">
          {about?.biography && (
            <p className="whitespace-pre-line text-lg leading-relaxed text-paper">
              {about.biography}
            </p>
          )}

          {about?.philosophy && (
            <div className="mt-14">
              <MetaLabel tick>Philosophy</MetaLabel>
              <p className="mt-5 whitespace-pre-line text-lg leading-relaxed text-paper-dim">
                {about.philosophy}
              </p>
            </div>
          )}

          <div className="mt-14">
            <Detail label="Camera setup" value={about?.camera_setup ?? null} />
            <Detail
              label="Favourite focal lengths"
              value={about?.favorite_focal_lengths ?? null}
            />
            <Detail label="Interests" value={about?.interests ?? null} />
          </div>

          <div className="mt-14 flex flex-wrap gap-x-8 gap-y-3">
            {email && (
              <a
                href={`mailto:${email}`}
                className="text-meta text-ash transition-colors hover:text-paper"
              >
                {email}
              </a>
            )}
            {(about?.instagram_url ?? settings.instagram_url) && (
              <a
                href={about?.instagram_url ?? settings.instagram_url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="text-meta text-ash transition-colors hover:text-paper"
              >
                Instagram
              </a>
            )}
            {(about?.linkedin_url ?? settings.linkedin_url) && (
              <a
                href={about?.linkedin_url ?? settings.linkedin_url ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="text-meta text-ash transition-colors hover:text-paper"
              >
                LinkedIn
              </a>
            )}
            <Link
              href="/contact"
              className="text-meta text-ash transition-colors hover:text-paper"
            >
              Commissions →
            </Link>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <div className="lg:sticky lg:top-28">
            {about?.profile_image_url ? (
              <PhotoImage
                src={about.profile_image_url}
                alt={name}
                aspectRatio="4 / 5"
                sizes="(min-width: 1024px) 40vw, 100vw"
                priority
              />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center border border-ink-line bg-ink-raised">
                <MetaLabel>No portrait</MetaLabel>
              </div>
            )}
            <MetaLabel className="mt-3 block text-ash-dim">
              Self-portrait · available light
            </MetaLabel>
          </div>
        </div>
      </div>
    </div>
  );
}
