import type { Metadata } from "next";
import { ContactForm } from "@/components/portfolio/contact-form";
import { MetaLabel } from "@/components/ui/meta-label";
import { getAbout } from "@/lib/queries/about";
import { getSiteSettings } from "@/lib/queries/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Commissions, prints, and conversations.",
};

export default async function ContactPage() {
  const [settings, about] = await Promise.all([getSiteSettings(), getAbout()]);

  const email = settings.contact_email ?? about?.email ?? null;
  const instagram = settings.instagram_url ?? about?.instagram_url ?? null;
  const linkedin = settings.linkedin_url ?? about?.linkedin_url ?? null;

  return (
    <div className="pb-32">
      <header className="mx-auto max-w-[110rem] px-5 pt-32 sm:px-8 sm:pt-40">
        <MetaLabel tick>Contact</MetaLabel>
        <h1 className="mt-6 max-w-5xl font-display text-[clamp(2.25rem,6.5vw,5.5rem)] font-light leading-[1.02] tracking-[-0.02em] text-paper">
          {settings.contact_heading}
        </h1>
      </header>

      <div className="mx-auto mt-20 grid max-w-[110rem] gap-16 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <div className="flex flex-col gap-8">
          {email && (
            <div className="border-t border-ink-line pt-5">
              <MetaLabel className="text-ash-dim">Email</MetaLabel>
              <a
                href={`mailto:${email}`}
                className="mt-2 block font-display text-2xl text-paper transition-colors hover:text-white"
              >
                {email}
              </a>
            </div>
          )}
          {instagram && (
            <div className="border-t border-ink-line pt-5">
              <MetaLabel className="text-ash-dim">Instagram</MetaLabel>
              <a
                href={instagram}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block font-display text-2xl text-paper transition-colors hover:text-white"
              >
                @{instagram.replace(/\/$/, "").split("/").pop()}
              </a>
            </div>
          )}
          {linkedin && (
            <div className="border-t border-ink-line pt-5">
              <MetaLabel className="text-ash-dim">LinkedIn</MetaLabel>
              <a
                href={linkedin}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block font-display text-2xl text-paper transition-colors hover:text-white"
              >
                {linkedin.replace(/\/$/, "").split("/").pop()}
              </a>
            </div>
          )}
        </div>

        <ContactForm />
      </div>
    </div>
  );
}
