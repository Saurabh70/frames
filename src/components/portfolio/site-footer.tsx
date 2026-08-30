import Link from "next/link";
import { MetaLabel } from "@/components/ui/meta-label";
import { getSiteSettings } from "@/lib/queries/site";

export async function SiteFooter() {
  const settings = await getSiteSettings();
  const year = new Date().getFullYear();

  const socials = [
    settings.instagram_url && { label: "Instagram", href: settings.instagram_url },
    settings.linkedin_url && { label: "LinkedIn", href: settings.linkedin_url },
    settings.contact_email && {
      label: "Email",
      href: `mailto:${settings.contact_email}`,
    },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="border-t border-ink-line">
      <div className="mx-auto flex max-w-[110rem] flex-col gap-10 px-5 py-14 sm:px-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-2xl font-semibold tracking-tight text-paper">
            Frames
          </p>
          <MetaLabel className="mt-3" tick>
            A photographic diary
          </MetaLabel>
        </div>

        <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <Link
            href="/"
            className="text-meta text-ash transition-colors hover:text-paper"
          >
            Wall
          </Link>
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
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noreferrer"
              className="text-meta text-ash transition-colors hover:text-paper"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-[110rem] px-5 pb-10 sm:px-8">
        <MetaLabel className="text-ash-dim">
          © {year} Saurabh — All frames reserved
        </MetaLabel>
      </div>
    </footer>
  );
}
