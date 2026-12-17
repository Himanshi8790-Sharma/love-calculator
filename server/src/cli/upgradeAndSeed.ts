import { getPool } from "../config/db";
import { runUpgradeMigrations } from "../migrations/runUpgradeMigrations";
import { runUpgradeSeeders } from "../seeders/runUpgradeSeeders";

async function main() {
  console.log("[CMS Upgrade] Checking additive tables & columns...");
  const { createdTables, addedColumns } = await runUpgradeMigrations();
  console.log("[CMS Upgrade] Tables checked:", createdTables.join(", "));
  console.log(
    "[CMS Upgrade] Added columns:",
    addedColumns.length > 0 ? addedColumns.join(", ") : "none (already up to date)",
  );

  const { seededFaqs, seededReviews, syncedLegacyBlogs } =
    await runUpgradeSeeders();
  console.log(
    `[CMS Upgrade Seed] Seeded FAQs: ${seededFaqs}, Reviews: ${seededReviews}, Synced & Published Legacy Blogs: ${syncedLegacyBlogs}`,
  );

  await getPool().end();
}

main().catch((err) => {
  console.error("[CMS Upgrade] Failed:", err);
  process.exit(1);
});
