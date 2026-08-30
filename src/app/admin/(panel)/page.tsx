import Image from "next/image";
import Link from "next/link";
import { StatCard } from "@/components/admin/ui";
import { getDashboardStats, getRecentPhotos } from "@/lib/queries/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, recent] = await Promise.all([
    getDashboardStats(),
    getRecentPhotos(10),
  ]);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-neutral-900">Dashboard</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Everything that&rsquo;s live on the site, at a glance.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Photographs" value={stats.totalPhotos} />
        <StatCard
          label="Published"
          value={stats.publishedPhotos}
          hint={`${stats.draftPhotos} draft`}
        />
        <StatCard label="Featured" value={stats.featuredPhotos} />
        <StatCard
          label="Projects"
          value={stats.totalProjects}
          hint={`${stats.publishedProjects} published`}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href="/admin/contact">
          <StatCard
            label="Messages"
            value={stats.totalMessages}
            hint={
              stats.unreadMessages > 0
                ? `${stats.unreadMessages} unread`
                : "all read"
            }
          />
        </Link>
      </div>

      <div className="mt-10">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
            Recently uploaded
          </h2>
          <Link
            href="/admin/photos"
            className="text-sm font-medium text-neutral-600 hover:text-neutral-900"
          >
            All photos →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-white p-10 text-center text-sm text-neutral-500">
            No photographs yet. Head to{" "}
            <Link href="/admin/photos" className="font-medium underline">
              Photos
            </Link>{" "}
            to upload your first batch.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-6">
            {recent.map((p) => (
              <Link
                key={p.id}
                href={`/admin/photos/${p.id}`}
                className="group relative aspect-square overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100"
              >
                <Image
                  src={p.thumbnail_url ?? p.image_url}
                  alt={p.title ?? ""}
                  fill
                  sizes="160px"
                  className="object-cover transition-transform group-hover:scale-105"
                />
                {p.status === "draft" && (
                  <span className="absolute left-1 top-1 rounded bg-amber-500 px-1 text-[10px] font-semibold text-white">
                    DRAFT
                  </span>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
