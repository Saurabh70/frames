/**
 * Seeds realistic sample content so the site looks finished immediately.
 *
 *   npm run seed
 *
 * Safe to run repeatedly. It removes only its own previous output (photos whose
 * image_path starts with `seed/`, and the seed projects/categories) before
 * re-inserting. Content you create in the admin dashboard is never touched.
 * To remove all sample content and start clean:  npm run reset
 */
import { serviceClient } from "./lib/service-client";
import {
  ABOUT,
  CATEGORIES,
  PROJECTS,
  SEED_TAG,
  SITE_SETTINGS,
  photosForProject,
} from "./lib/sample-data";

async function main() {
  const { client: db, adminEmail } = serviceClient();

  // ── 1. link the admin auth user ────────────────────────────────────────
  if (!adminEmail) {
    console.warn("! ADMIN_EMAIL not set — skipping admin link");
  } else {
    let userId: string | undefined;
    for (let page = 1; page <= 10 && !userId; page += 1) {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
      if (error) throw error;
      userId = data.users.find(
        (u) => u.email?.toLowerCase() === adminEmail.toLowerCase(),
      )?.id;
      if (data.users.length < 200) break;
    }
    if (!userId) {
      throw new Error(
        `No auth user found for ${adminEmail}. Create it in the Supabase dashboard (Authentication → Users) first.`,
      );
    }
    const { error } = await db
      .from("admin_profiles")
      .upsert({ user_id: userId, display_name: ABOUT.name }, { onConflict: "user_id" });
    if (error) throw error;
    console.log(`✓ admin linked: ${adminEmail}`);
  }

  // ── 2. clear previous seed output ──────────────────────────────────────
  await db.from("photos").delete().like("image_path", `${SEED_TAG}%`);
  await db.from("projects").delete().in(
    "slug",
    PROJECTS.map((p) => p.slug),
  );
  console.log("✓ cleared previous seed rows");

  // ── 3. categories ─────────────────────────────────────────────────────
  const { data: cats, error: catErr } = await db
    .from("categories")
    .upsert(
      CATEGORIES.map((c, i) => ({ ...c, display_order: i })),
      { onConflict: "slug" },
    )
    .select();
  if (catErr) throw catErr;
  const catId = new Map(cats!.map((c) => [c.slug, c.id]));
  console.log(`✓ ${cats!.length} categories`);

  // ── 4. projects + photos ─────────────────────────────────────────────
  let photoTotal = 0;
  let heroPhotoId: string | null = null;
  let heroProjectId: string | null = null;

  for (let i = 0; i < PROJECTS.length; i += 1) {
    const p = PROJECTS[i];
    const seedPhotos = photosForProject(p);
    const cover = seedPhotos[0];

    const { data: project, error: projErr } = await db
      .from("projects")
      .insert({
        title: p.title,
        slug: p.slug,
        description: p.description,
        location: p.location,
        year: p.year,
        category_id: catId.get(p.category) ?? null,
        cover_image_url: cover.image_url,
        cover_image_path: cover.image_path,
        featured: p.featured,
        display_order: i,
        status: "published",
      })
      .select()
      .single();
    if (projErr) throw projErr;

    const { data: inserted, error: photoErr } = await db
      .from("photos")
      .insert(
        seedPhotos.map((ph) => ({
          project_id: project.id,
          title: ph.title,
          description: ph.description,
          image_url: ph.image_url,
          image_path: ph.image_path,
          thumbnail_url: ph.thumbnail_url,
          width: ph.width,
          height: ph.height,
          orientation: ph.orientation,
          location: ph.location,
          year: ph.year,
          camera: ph.camera,
          lens: ph.lens,
          aperture: ph.aperture,
          shutter_speed: ph.shutter_speed,
          iso: ph.iso,
          focal_length: ph.focal_length,
          featured: ph.featured,
          display_order: ph.display_order,
          status: "published" as const,
        })),
      )
      .select("id");
    if (photoErr) throw photoErr;

    photoTotal += inserted!.length;
    if (i === 0) {
      heroPhotoId = inserted![0].id;
      heroProjectId = project.id;
    }
    console.log(`✓ ${p.title} — ${inserted!.length} photos`);
  }

  // ── 5. about (singleton) ─────────────────────────────────────────────
  const { error: aboutErr } = await db
    .from("about")
    .upsert({ singleton: true, ...ABOUT }, { onConflict: "singleton" });
  if (aboutErr) throw aboutErr;
  console.log("✓ about");

  // ── 6. site_settings (singleton) ────────────────────────────────────
  const { error: settingsErr } = await db.from("site_settings").upsert(
    {
      singleton: true,
      hero_photo_id: heroPhotoId,
      hero_project_id: heroProjectId,
      ...SITE_SETTINGS,
    },
    { onConflict: "singleton" },
  );
  if (settingsErr) throw settingsErr;
  console.log("✓ site_settings (hero + contact wired)");

  console.log(
    `\nDone — ${PROJECTS.length} projects, ${photoTotal} photos. Visit / and /admin.`,
  );
}

main().catch((e) => {
  console.error("\nseed failed:", e.message ?? e);
  process.exit(1);
});
