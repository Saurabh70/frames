/**
 * Removes ALL sample content so you can go live with your own photographs.
 *
 *   npm run reset
 *
 * Deletes: every seed photo (image_path starts with `seed/`), the six seed
 * projects, and clears the hero selection. Leaves your categories, about text,
 * site settings, admin user, and anything you uploaded yourself intact.
 * Add `--hard` to also wipe every project/photo/contact message in the database.
 */
import { serviceClient } from "./lib/service-client";
import { PROJECTS, SEED_TAG } from "./lib/sample-data";

async function main() {
  const { client: db } = serviceClient();
  const hard = process.argv.includes("--hard");

  // detach hero so the FK doesn't block deletes
  await db
    .from("site_settings")
    .update({ hero_photo_id: null, hero_project_id: null })
    .eq("singleton", true);

  if (hard) {
    await db.from("contact_messages").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await db.from("photos").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    await db.from("projects").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    console.log("hard reset — all projects, photos and messages removed");
  } else {
    const { count: photoCount } = await db
      .from("photos")
      .delete({ count: "exact" })
      .like("image_path", `${SEED_TAG}%`);
    const { count: projCount } = await db
      .from("projects")
      .delete({ count: "exact" })
      .in(
        "slug",
        PROJECTS.map((p) => p.slug),
      );
    console.log(
      `removed ${photoCount ?? 0} seed photos and ${projCount ?? 0} seed projects`,
    );
  }

  // Seed photos are external URLs, so nothing to remove from Storage here.
  // Files you uploaded yourself can be cleared from the Supabase dashboard
  // (Storage → portfolio) if you want a truly blank slate.
  console.log("done — the site is now empty and ready for your own work.");
}

main().catch((e) => {
  console.error("reset failed:", e.message ?? e);
  process.exit(1);
});
