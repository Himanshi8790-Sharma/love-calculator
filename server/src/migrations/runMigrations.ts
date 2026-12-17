import { executeSql, queryRows } from "../config/db";
import type { RowDataPacket } from "mysql2/promise";

const MIGRATION_STATEMENTS: ReadonlyArray<{ name: string; sql: string }> = [
  {
    name: "cms_admins",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_admins (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        email VARCHAR(191) NOT NULL,
        name VARCHAR(120) NOT NULL DEFAULT 'Site Administrator',
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('super_admin', 'admin', 'editor') NOT NULL DEFAULT 'super_admin',
        last_login_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_admins_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_admin_sessions",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_admin_sessions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        admin_id INT UNSIGNED NOT NULL,
        token_hash CHAR(64) NOT NULL,
        csrf_token VARCHAR(128) NOT NULL,
        ip_address VARCHAR(64) NULL,
        user_agent VARCHAR(255) NULL,
        remember_me TINYINT(1) NOT NULL DEFAULT 0,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_admin_sessions_token (token_hash),
        KEY idx_cms_admin_sessions_expires (expires_at),
        CONSTRAINT fk_cms_admin_sessions_admin
          FOREIGN KEY (admin_id) REFERENCES cms_admins(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_password_resets",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_password_resets (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        admin_id INT UNSIGNED NOT NULL,
        token_hash CHAR(64) NOT NULL,
        expires_at DATETIME NOT NULL,
        used_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_password_resets_token (token_hash),
        KEY idx_cms_password_resets_expires (expires_at),
        CONSTRAINT fk_cms_password_resets_admin
          FOREIGN KEY (admin_id) REFERENCES cms_admins(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_login_attempts",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_login_attempts (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        identifier VARCHAR(191) NOT NULL,
        attempt_type ENUM('login', 'forgot_password', 'contact') NOT NULL DEFAULT 'login',
        attempts INT UNSIGNED NOT NULL DEFAULT 1,
        locked_until DATETIME NULL,
        window_start DATETIME NOT NULL,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_attempt_identifier_type (identifier, attempt_type)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_blog_categories",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_blog_categories (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(120) NOT NULL,
        description TEXT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_blog_categories_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_blog_tags",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_blog_tags (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        name VARCHAR(80) NOT NULL,
        slug VARCHAR(100) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_blog_tags_slug (slug)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_blogs",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_blogs (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        wp_post_id BIGINT UNSIGNED NULL,
        title VARCHAR(255) NOT NULL,
        slug VARCHAR(191) NOT NULL,
        excerpt TEXT NULL,
        content_html LONGTEXT NOT NULL,
        highlights_json LONGTEXT NULL,
        sections_json LONGTEXT NULL,
        featured_image VARCHAR(512) NULL,
        featured_image_alt VARCHAR(255) NULL,
        category_id INT UNSIGNED NULL,
        author_name VARCHAR(120) NOT NULL DEFAULT 'Elena Vance',
        author_role VARCHAR(120) NULL,
        author_bio TEXT NULL,
        read_time VARCHAR(40) NOT NULL DEFAULT '5 min read',
        is_featured TINYINT(1) NOT NULL DEFAULT 0,
        status ENUM('draft', 'published', 'scheduled') NOT NULL DEFAULT 'draft',
        published_at DATETIME NULL,
        seo_title VARCHAR(255) NULL,
        seo_description TEXT NULL,
        focus_keyword VARCHAR(140) NULL,
        canonical_url VARCHAR(512) NULL,
        og_title VARCHAR(255) NULL,
        og_description TEXT NULL,
        social_image VARCHAR(512) NULL,
        robots_index TINYINT(1) NOT NULL DEFAULT 1,
        robots_follow TINYINT(1) NOT NULL DEFAULT 1,
        created_by INT UNSIGNED NULL,
        updated_by INT UNSIGNED NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_blogs_slug (slug),
        UNIQUE KEY uq_cms_blogs_wp_post_id (wp_post_id),
        KEY idx_cms_blogs_status_published (status, published_at),
        CONSTRAINT fk_cms_blogs_category
          FOREIGN KEY (category_id) REFERENCES cms_blog_categories(id) ON DELETE SET NULL,
        CONSTRAINT fk_cms_blogs_created_by
          FOREIGN KEY (created_by) REFERENCES cms_admins(id) ON DELETE SET NULL,
        CONSTRAINT fk_cms_blogs_updated_by
          FOREIGN KEY (updated_by) REFERENCES cms_admins(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_blog_tag_relations",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_blog_tag_relations (
        blog_id INT UNSIGNED NOT NULL,
        tag_id INT UNSIGNED NOT NULL,
        PRIMARY KEY (blog_id, tag_id),
        CONSTRAINT fk_cms_blog_tag_rel_blog
          FOREIGN KEY (blog_id) REFERENCES cms_blogs(id) ON DELETE CASCADE,
        CONSTRAINT fk_cms_blog_tag_rel_tag
          FOREIGN KEY (tag_id) REFERENCES cms_blog_tags(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_pages",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_pages (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        slug VARCHAR(191) NOT NULL,
        route_path VARCHAR(191) NOT NULL,
        title VARCHAR(255) NOT NULL,
        page_group VARCHAR(60) NOT NULL DEFAULT 'core',
        status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
        published_content_json LONGTEXT NOT NULL,
        draft_content_json LONGTEXT NULL,
        has_unpublished_changes TINYINT(1) NOT NULL DEFAULT 0,
        updated_by INT UNSIGNED NULL,
        published_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_pages_slug (slug),
        UNIQUE KEY uq_cms_pages_route_path (route_path),
        CONSTRAINT fk_cms_pages_updated_by
          FOREIGN KEY (updated_by) REFERENCES cms_admins(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_global_seo_settings",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_global_seo_settings (
        id TINYINT UNSIGNED NOT NULL,
        site_name VARCHAR(120) NOT NULL DEFAULT 'LoveCalculator',
        default_seo_title VARCHAR(255) NOT NULL,
        default_meta_description TEXT NOT NULL,
        default_og_image VARCHAR(512) NOT NULL DEFAULT '/images/blog/love-score-guide.jpg',
        website_logo VARCHAR(512) NOT NULL DEFAULT '/images/brand-mark.svg',
        favicon VARCHAR(512) NOT NULL DEFAULT '/icon.svg',
        default_robots_index TINYINT(1) NOT NULL DEFAULT 1,
        default_robots_follow TINYINT(1) NOT NULL DEFAULT 1,
        canonical_base_url VARCHAR(255) NOT NULL DEFAULT 'https://lovecalculatorname.com.co',
        contact_email VARCHAR(191) NOT NULL DEFAULT 'hello@lovecalculatorname.com.co',
        social_links_json LONGTEXT NULL,
        organization_schema_json LONGTEXT NULL,
        website_schema_json LONGTEXT NULL,
        robots_txt_extra TEXT NULL,
        sitemap_include_blogs TINYINT(1) NOT NULL DEFAULT 1,
        sitemap_include_pages TINYINT(1) NOT NULL DEFAULT 1,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_page_seo",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_page_seo (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        page_key VARCHAR(120) NOT NULL,
        route_path VARCHAR(191) NOT NULL,
        seo_title VARCHAR(255) NOT NULL,
        meta_description TEXT NOT NULL,
        focus_keyword VARCHAR(140) NULL,
        secondary_keywords_json LONGTEXT NULL,
        canonical_url VARCHAR(512) NULL,
        robots_index TINYINT(1) NOT NULL DEFAULT 1,
        robots_follow TINYINT(1) NOT NULL DEFAULT 1,
        og_title VARCHAR(255) NULL,
        og_description TEXT NULL,
        og_image VARCHAR(512) NULL,
        twitter_title VARCHAR(255) NULL,
        twitter_description TEXT NULL,
        twitter_image VARCHAR(512) NULL,
        structured_data_json LONGTEXT NULL,
        include_in_sitemap TINYINT(1) NOT NULL DEFAULT 1,
        sitemap_priority DECIMAL(3,2) NOT NULL DEFAULT 0.70,
        sitemap_changefreq VARCHAR(20) NOT NULL DEFAULT 'monthly',
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_page_seo_key (page_key),
        UNIQUE KEY uq_cms_page_seo_route (route_path)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_redirects",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_redirects (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        source_path VARCHAR(255) NOT NULL,
        destination_path VARCHAR(512) NOT NULL,
        status_code SMALLINT UNSIGNED NOT NULL DEFAULT 301,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        hits INT UNSIGNED NOT NULL DEFAULT 0,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_redirects_source (source_path),
        KEY idx_cms_redirects_active (is_active)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_media_library",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_media_library (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        file_url VARCHAR(512) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size INT UNSIGNED NOT NULL DEFAULT 0,
        alt_text VARCHAR(255) NULL,
        uploaded_by INT UNSIGNED NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        UNIQUE KEY uq_cms_media_file_url (file_url),
        CONSTRAINT fk_cms_media_uploaded_by
          FOREIGN KEY (uploaded_by) REFERENCES cms_admins(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_contact_inquiries",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_contact_inquiries (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        email VARCHAR(191) NOT NULL,
        topic VARCHAR(140) NOT NULL,
        message TEXT NOT NULL,
        status ENUM('unread', 'read', 'archived') NOT NULL DEFAULT 'unread',
        ip_address VARCHAR(64) NULL,
        admin_notes TEXT NULL,
        read_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_cms_inquiries_status_created (status, created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
  {
    name: "cms_activity_logs",
    sql: `
      CREATE TABLE IF NOT EXISTS cms_activity_logs (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        admin_id INT UNSIGNED NULL,
        admin_email VARCHAR(191) NULL,
        action VARCHAR(120) NOT NULL,
        entity_type VARCHAR(80) NULL,
        entity_id VARCHAR(80) NULL,
        details TEXT NULL,
        ip_address VARCHAR(64) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        KEY idx_cms_activity_logs_created (created_at),
        CONSTRAINT fk_cms_activity_logs_admin
          FOREIGN KEY (admin_id) REFERENCES cms_admins(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
  },
];

export async function runMigrations(): Promise<string[]> {
  const createdOrVerified: string[] = [];
  for (const statement of MIGRATION_STATEMENTS) {
    await executeSql(statement.sql);
    createdOrVerified.push(statement.name);
  }

  const tables = await queryRows<RowDataPacket[]>(
    "SHOW TABLES LIKE 'cms_%'",
  );
  if (tables.length < MIGRATION_STATEMENTS.length) {
    throw new Error(
      `Expected ${MIGRATION_STATEMENTS.length} cms_* tables, found ${tables.length}`,
    );
  }
  return createdOrVerified;
}
