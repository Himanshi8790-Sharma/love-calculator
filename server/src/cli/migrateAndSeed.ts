import { getPool } from "../config/db";
import { runMigrations } from "../migrations/runMigrations";
import { runSeeders } from "../seeders/runSeeders";

async function main() {
  console.log("[CMS Migrate] Creating/verifying cms_* tables...");
  const tables = await runMigrations();
  console.log(`[CMS Migrate] Verified ${tables.length} tables.`);

  console.log("[CMS Seed] Seeding initial CMS data non-destructively...");
  const { adminId } = await runSeeders();
  console.log(`[CMS Seed] Completed (adminId=${adminId}).`);

  await getPool().end();
}

main().catch((err) => {
  console.error("[CMS Migrate/Seed] Failed:", err);
  process.exit(1);
});
