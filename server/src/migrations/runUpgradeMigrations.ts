import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";

async function addColumnIfMissing(
  table: string,
  column: string,
  definition: string,
): Promise<boolean> {
  const existing = await queryRows<RowDataPacket[]>(
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?
     LIMIT 1`,
    [env.db.name, table, column],
  );
  if (existing.length > 0) return false;
  await executeSql(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  return true;
}

export async function runUpgradeMigrations(): Promise<{
  createdTables: string[];
  addedColumns: string[];
}> {
  const createdTables: string[] = [];

  await executeSql(`
    CREATE TABLE IF NOT EXISTS cms_faqs (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      page_key VARCHAR(80) NOT NULL DEFAULT 'home',
      question VARCHAR(500) NOT NULL,
      answer TEXT NOT NULL,
      sort_order INT UNSIGNED NOT NULL DEFAULT 1,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_cms_faqs_page_order (page_key, sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  createdTables.push("cms_faqs");

  await executeSql(`
    CREATE TABLE IF NOT EXISTS cms_reviews (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      author_name VARCHAR(120) NOT NULL,
      role_or_context VARCHAR(140) NOT NULL DEFAULT 'Love Mode User',
      quote TEXT NOT NULL,
      rating TINYINT UNSIGNED NOT NULL DEFAULT 5,
      page_key VARCHAR(80) NOT NULL DEFAULT 'home',
      status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      KEY idx_cms_reviews_status_page (status, page_key)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  createdTables.push("cms_reviews");

  const columnSpecs: Array<[string, string, string]> = [
    ["cms_blogs", "image_caption", "VARCHAR(255) NULL AFTER featured_image_alt"],
    ["cms_blogs", "author_initials", "VARCHAR(8) NULL AFTER author_role"],
    ["cms_blogs", "meta_keywords", "TEXT NULL AFTER focus_keyword"],
    [
      "cms_blogs",
      "schema_type",
      "VARCHAR(80) NOT NULL DEFAULT 'BlogPosting' AFTER robots_follow",
    ],
    ["cms_blogs", "schema_custom_json", "LONGTEXT NULL AFTER schema_type"],
    ["cms_page_seo", "h1_heading", "VARCHAR(255) NULL AFTER route_path"],
    ["cms_page_seo", "image_alt", "VARCHAR(255) NULL AFTER og_image"],
    [
      "cms_page_seo",
      "schema_type",
      "VARCHAR(80) NOT NULL DEFAULT 'WebPage' AFTER robots_follow",
    ],
    ["cms_page_seo", "schemas_json", "LONGTEXT NULL AFTER schema_type"],
    [
      "cms_global_seo_settings",
      "title_template",
      "VARCHAR(120) NULL DEFAULT '%s | LoveCalculator' AFTER site_name",
    ],
    [
      "cms_global_seo_settings",
      "twitter_handle",
      "VARCHAR(80) NULL AFTER contact_email",
    ],
    [
      "cms_global_seo_settings",
      "twitter_card",
      "VARCHAR(40) NOT NULL DEFAULT 'summary_large_image' AFTER twitter_handle",
    ],
    [
      "cms_global_seo_settings",
      "google_verification",
      "VARCHAR(191) NULL AFTER twitter_card",
    ],
    [
      "cms_global_seo_settings",
      "ga4_measurement_id",
      "VARCHAR(80) NULL AFTER google_verification",
    ],
  ];

  const addedColumns: string[] = [];
  for (const [table, col, def] of columnSpecs) {
    const added = await addColumnIfMissing(table, col, def);
    if (added) addedColumns.push(`${table}.${col}`);
  }

  return { createdTables, addedColumns };
}
