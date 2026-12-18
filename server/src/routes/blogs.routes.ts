import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { logAdminActivity } from "../utils/activityLogger";
import {
  sanitizeRichHtml,
  slugifyText,
  stripHtmlTags,
} from "../utils/crypto";
import { revalidateNextPaths } from "../utils/revalidate";

const router = Router();
router.use(requireAdmin);
router.use(requireCsrf);

const VALID_STATUSES = new Set(["draft", "published", "scheduled"]);

function normalizeArticleCanonicalUrl(
  rawCanonical: unknown,
  slug: string,
  siteUrl: string,
): string {
  const cleanOrigin = siteUrl
    .trim()
    .replace(/^http:\/\//i, "https://")
    .replace(/^https:\/\/www\./i, "https://")
    .replace(/\/$/, "");
  const defaultArticleUrl = `${cleanOrigin}/blog/category/${slug}/`;
  const trimmed = String(rawCanonical || "").trim();
  if (!trimmed) return defaultArticleUrl;

  const ensureSlash = (p: string) => {
    const clean = p.split(/[?#]/)[0] || "/";
    const led = clean.startsWith("/") ? clean : `/${clean}`;
    return led.endsWith("/") ? led : `${led}/`;
  };

  const isCategoryPath = (p: string) => {
    const norm = ensureSlash(p).toLowerCase();
    return (
      norm === "/" ||
      norm === "/blog/" ||
      norm === "/blog/category/" ||
      norm === "/category/blog/" ||
      /^\/category\//.test(norm) ||
      /^\/blog\/tag\//.test(norm) ||
      /^\/blog\/page\//.test(norm)
    );
  };

  if (trimmed.startsWith("/")) {
    if (isCategoryPath(trimmed)) return defaultArticleUrl;
    const norm = ensureSlash(trimmed);
    if (/^\/category\/blog\/[^/]+\/$/i.test(norm)) {
      return defaultArticleUrl;
    }
    return /^\/blog\/category\/[^/]+\/$/i.test(norm)
      ? `${cleanOrigin}${norm}`
      : defaultArticleUrl;
  }

  try {
    const parsed = new URL(
      trimmed
        .replace(/^http:\/\//i, "https://")
        .replace(/^https:\/\/www\./i, "https://"),
    );
    const siteHost = new URL(cleanOrigin).hostname.toLowerCase();
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    if (host === siteHost) {
      if (isCategoryPath(parsed.pathname)) return defaultArticleUrl;
      const norm = ensureSlash(parsed.pathname);
      return /^\/blog\/category\/[^/]+\/$/i.test(norm)
        ? `${cleanOrigin}${norm}`
        : defaultArticleUrl;
    }
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.toString()
      : defaultArticleUrl;
  } catch {
    return defaultArticleUrl;
  }
}

function parseJsonArray(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map((x) => String(x).trim()).filter(Boolean);
  if (typeof raw === "string" && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((x) => String(x).trim()).filter(Boolean);
      }
    } catch {
      return raw
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
    }
  }
  return [];
}

async function syncBlogTags(blogId: number, tagNames: string[]): Promise<void> {
  await executeSql("DELETE FROM cms_blog_tag_relations WHERE blog_id = ?", [
    blogId,
  ]);
  for (const rawName of tagNames) {
    const clean = rawName.trim().slice(0, 80);
    const slug = slugifyText(clean);
    if (!clean || !slug) continue;
    await executeSql(
      "INSERT IGNORE INTO cms_blog_tags (name, slug) VALUES (?, ?)",
      [clean, slug],
    );
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_blog_tags WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows.length > 0) {
      await executeSql(
        "INSERT IGNORE INTO cms_blog_tag_relations (blog_id, tag_id) VALUES (?, ?)",
        [blogId, Number(rows[0].id)],
      );
    }
  }
}

async function getBlogTagsMap(blogIds: number[]): Promise<Map<number, string[]>> {
  const map = new Map<number, string[]>();
  if (blogIds.length === 0) return map;
  const placeholders = blogIds.map(() => "?").join(",");
  const rows = await queryRows<RowDataPacket[]>(
    `SELECT r.blog_id, t.name
     FROM cms_blog_tag_relations r
     INNER JOIN cms_blog_tags t ON t.id = r.tag_id
     WHERE r.blog_id IN (${placeholders})
     ORDER BY t.name ASC`,
    blogIds,
  );
  for (const row of rows) {
    const bid = Number(row.blog_id);
    const list = map.get(bid) ?? [];
    list.push(String(row.name));
    map.set(bid, list);
  }
  return map;
}

router.get("/categories", async (_req, res) => {
  try {
    const categories = await queryRows<RowDataPacket[]>(
      `SELECT c.id, c.name, c.slug, c.description, COUNT(b.id) AS blog_count
       FROM cms_blog_categories c
       LEFT JOIN cms_blogs b ON b.category_id = c.id
       GROUP BY c.id
       ORDER BY c.name ASC`,
    );
    const tags = await queryRows<RowDataPacket[]>(
      "SELECT id, name, slug FROM cms_blog_tags ORDER BY name ASC",
    );
    res.json({ categories, tags });
  } catch (err) {
    console.error("Load categories error:", err);
    res.status(500).json({ error: "Failed to load blog categories." });
  }
});

router.post("/categories", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 100);
    const slug = slugifyText(String(req.body?.slug || name));
    const description = String(req.body?.description || "").trim();
    if (!name || !slug) {
      res.status(400).json({ error: "Category name is required." });
      return;
    }
    const resSql = await executeSql(
      "INSERT INTO cms_blog_categories (name, slug, description) VALUES (?, ?, ?)",
      [name, slug, description || null],
    );
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "BLOG_CATEGORY_CREATED",
      entityType: "blog_category",
      entityId: resSql.insertId,
      details: `Created category "${name}"`,
      ipAddress: getClientIp(req),
    });
    res.status(201).json({ id: resSql.insertId, name, slug, description });
  } catch (err) {
    console.error("Create category error:", err);
    res.status(400).json({ error: "Category already exists or invalid input." });
  }
});

router.put("/categories", async (req, res) => {
  try {
    const id = Number(req.body?.id);
    const oldName = String(req.body?.oldName || "").trim();
    const newName = String(req.body?.newName || "").trim().slice(0, 100);
    const newSlug = slugifyText(newName);

    if (!newName || !newSlug) {
      res.status(400).json({ error: "New category name is required." });
      return;
    }

    const duplicate = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_blog_categories WHERE slug = ? LIMIT 1",
      [newSlug],
    );
    if (duplicate.length > 0 && Number(duplicate[0].id) !== id) {
      res.status(409).json({ error: "A category with this name already exists." });
      return;
    }

    if (Number.isFinite(id) && id > 0) {
      await executeSql(
        "UPDATE cms_blog_categories SET name = ?, slug = ? WHERE id = ?",
        [newName, newSlug, id],
      );
    } else if (oldName) {
      await executeSql(
        "UPDATE cms_blog_categories SET name = ?, slug = ? WHERE name = ?",
        [newName, newSlug, oldName],
      );
    } else {
      res.status(400).json({ error: "Category ID or name is required." });
      return;
    }

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "BLOG_CATEGORY_RENAMED",
      entityType: "blog_category",
      entityId: id || oldName,
      details: `Renamed category to "${newName}"`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/", "/blog/"]);
    res.json({ ok: true, name: newName, slug: newSlug });
  } catch (err) {
    console.error("Rename category error:", err);
    res.status(500).json({ error: "Failed to rename category." });
  }
});

router.delete("/categories/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }
    const [usage] = await queryRows<RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM cms_blogs WHERE category_id = ?",
      [id],
    );
    if (Number(usage?.cnt || 0) > 0) {
      res.status(409).json({
        error: `Cannot delete category: it is assigned to ${usage.cnt} article(s). Reassign them first.`,
      });
      return;
    }
    await executeSql("DELETE FROM cms_blog_categories WHERE id = ?", [id]);
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "BLOG_CATEGORY_DELETED",
      entityType: "blog_category",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Delete category error:", err);
    res.status(500).json({ error: "Failed to delete category." });
  }
});

router.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim().toLowerCase();
    const categoryId = Number(req.query.categoryId || 0);

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      conditions.push("(LOWER(b.title) LIKE ? OR LOWER(b.slug) LIKE ? OR LOWER(b.author_name) LIKE ?)");
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (status && VALID_STATUSES.has(status)) {
      conditions.push("b.status = ?");
      params.push(status);
    }
    if (categoryId > 0) {
      conditions.push("b.category_id = ?");
      params.push(categoryId);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const rows = await queryRows<RowDataPacket[]>(
      `SELECT
         b.id, b.wp_post_id, b.title, b.slug, b.excerpt, b.featured_image,
         b.featured_image_alt, b.category_id, c.name AS category_name,
         b.author_name, b.read_time, b.is_featured, b.status,
         b.published_at, b.seo_title, b.seo_description, b.focus_keyword,
         b.robots_index, b.robots_follow, b.created_at, b.updated_at
       FROM cms_blogs b
       LEFT JOIN cms_blog_categories c ON c.id = b.category_id
       ${where}
       ORDER BY b.updated_at DESC`,
      params,
    );

    const tagsMap = await getBlogTagsMap(rows.map((r) => Number(r.id)));
    const blogs = rows.map((row) => ({
      ...row,
      is_featured: Boolean(row.is_featured),
      robots_index: Boolean(row.robots_index),
      robots_follow: Boolean(row.robots_follow),
      tags: tagsMap.get(Number(row.id)) ?? [],
    }));

    res.json({ blogs });
  } catch (err) {
    console.error("List blogs error:", err);
    res.status(500).json({ error: "Failed to fetch blogs." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid blog ID." });
      return;
    }

    const rows = await queryRows<RowDataPacket[]>(
      `SELECT b.*, c.name AS category_name
       FROM cms_blogs b
       LEFT JOIN cms_blog_categories c ON c.id = b.category_id
       WHERE b.id = ? LIMIT 1`,
      [id],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Blog post not found." });
      return;
    }

    const tagsMap = await getBlogTagsMap([id]);
    const row = rows[0];
    let highlights: string[] = [];
    if (typeof row.highlights_json === "string" && row.highlights_json) {
      try {
        highlights = JSON.parse(row.highlights_json);
      } catch {
        highlights = [];
      }
    }
    let sections: unknown[] = [];
    if (typeof row.sections_json === "string" && row.sections_json) {
      try {
        sections = JSON.parse(row.sections_json);
      } catch {
        sections = [];
      }
    }

    res.json({
      blog: {
        ...row,
        is_featured: Boolean(row.is_featured),
        robots_index: Boolean(row.robots_index),
        robots_follow: Boolean(row.robots_follow),
        highlights,
        sections,
        tags: tagsMap.get(id) ?? [],
      },
    });
  } catch (err) {
    console.error("Get blog error:", err);
    res.status(500).json({ error: "Failed to fetch blog details." });
  }
});

function parseDateOrNow(val: unknown): Date | null {
  if (!val) return null;
  const parsed = new Date(String(val));
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

router.post("/", async (req, res) => {
  try {
    const body = req.body || {};
    const title = String(body.title || "").trim().slice(0, 255);
    const slug = slugifyText(String(body.slug || title));
    const excerpt = String(body.excerpt || "").trim();
    const contentHtml = sanitizeRichHtml(
      String(body.contentHtml ?? body.content_html ?? ""),
    );
    const status = VALID_STATUSES.has(String(body.status))
      ? String(body.status)
      : "draft";

    if (!title || !slug) {
      res.status(400).json({ error: "Blog title and valid slug are required." });
      return;
    }

    const existingSlug = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_blogs WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (existingSlug.length > 0) {
      res.status(409).json({ error: "A blog with this slug already exists." });
      return;
    }

    const plainWords = stripHtmlTags(contentHtml).split(/\s+/).filter(Boolean).length;
    const readTime =
      String(body.readTime || "").trim().slice(0, 40) ||
      `${Math.max(2, Math.ceil(plainWords / 200))} min read`;

    const publishedAt =
      parseDateOrNow(body.publishedAt) ||
      (status === "published" ? new Date() : null);

    const highlights = parseJsonArray(body.highlights);
    const tags = parseJsonArray(body.tags);
    const categoryId =
      body.categoryId && Number(body.categoryId) > 0
        ? Number(body.categoryId)
        : null;

    const seoTitle =
      String(body.seoTitle || "").trim().slice(0, 255) ||
      `${title} | LoveCalculator Blog`;
    const seoDescription = String(body.seoDescription || excerpt || "").trim();
    const canonicalUrl = normalizeArticleCanonicalUrl(
      body.canonicalUrl,
      slug,
      env.siteUrl,
    );

    const sectionsJson =
      Array.isArray(body.sections) && body.sections.length > 0
        ? JSON.stringify(body.sections)
        : null;

    const insertRes = await executeSql(
      `INSERT INTO cms_blogs (
        title, slug, excerpt, content_html, highlights_json, sections_json,
        featured_image, featured_image_alt, image_caption, category_id,
        author_name, author_role, author_initials, author_bio, read_time, is_featured,
        status, published_at, seo_title, seo_description, focus_keyword, meta_keywords,
        canonical_url, og_title, og_description, social_image,
        robots_index, robots_follow, schema_type, schema_custom_json,
        created_by, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title,
        slug,
        excerpt || stripHtmlTags(contentHtml).slice(0, 180),
        contentHtml || `<p>${title}</p>`,
        JSON.stringify(highlights),
        sectionsJson,
        String(body.featuredImage || "/images/blog/love-score-guide.jpg").trim(),
        String(body.featuredImageAlt || title).trim().slice(0, 255),
        String(body.imageCaption || "").trim().slice(0, 255) || null,
        categoryId,
        String(body.authorName || "LoveCalculator Editorial").trim().slice(0, 120),
        String(body.authorRole || "Editorial Contributor").trim().slice(0, 120),
        String(body.authorInitials || "").trim().slice(0, 8) || null,
        String(body.authorBio || "").trim(),
        readTime,
        body.isFeatured ? 1 : 0,
        status,
        publishedAt,
        seoTitle,
        seoDescription,
        String(body.focusKeyword || "").trim().slice(0, 140),
        String(body.metaKeywords || "").trim() || null,
        canonicalUrl,
        String(body.ogTitle || seoTitle).trim().slice(0, 255),
        String(body.ogDescription || seoDescription).trim(),
        String(body.socialImage || body.featuredImage || "/images/blog/love-score-guide.jpg").trim(),
        body.robotsIndex === false ? 0 : 1,
        body.robotsFollow === false ? 0 : 1,
        String(body.schemaType || "BlogPosting").trim().slice(0, 80),
        String(body.schemaCustom || "").trim() || null,
        req.admin!.id,
        req.admin!.id,
      ],
    );

    const newId = insertRes.insertId;
    await syncBlogTags(newId, tags);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: status === "published" ? "BLOG_PUBLISHED" : "BLOG_CREATED",
      entityType: "blog",
      entityId: newId,
      details: `${title} (/${slug}/)`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      "/",
      "/blog/",
      `/blog/category/${slug}/`,
      "/sitemap.xml",
    ]);

    res.status(201).json({ id: newId, slug });
  } catch (err) {
    console.error("Create blog error:", err);
    res.status(500).json({ error: "Failed to create blog post." });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid blog ID." });
      return;
    }

    const existing = await queryRows<RowDataPacket[]>(
      "SELECT id, slug, status, published_at, content_html, sections_json FROM cms_blogs WHERE id = ? LIMIT 1",
      [id],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Blog post not found." });
      return;
    }

    const oldSlug = String(existing[0].slug);
    const body = req.body || {};
    const title = String(body.title || "").trim().slice(0, 255);
    const slug = slugifyText(String(body.slug || oldSlug));
    const excerpt = String(body.excerpt || "").trim();
    const rawContentHtml =
      body.contentHtml !== undefined
        ? body.contentHtml
        : body.content_html !== undefined
          ? body.content_html
          : existing[0].content_html;
    const contentHtml = sanitizeRichHtml(String(rawContentHtml || ""));
    const status = VALID_STATUSES.has(String(body.status))
      ? String(body.status)
      : String(existing[0].status);

    if (!title || !slug) {
      res.status(400).json({ error: "Blog title and slug are required." });
      return;
    }

    const conflict = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_blogs WHERE slug = ? AND id <> ? LIMIT 1",
      [slug, id],
    );
    if (conflict.length > 0) {
      res.status(409).json({ error: "Another blog already uses this slug." });
      return;
    }

    const plainWords = stripHtmlTags(contentHtml).split(/\s+/).filter(Boolean).length;
    const readTime =
      String(body.readTime || "").trim().slice(0, 40) ||
      `${Math.max(2, Math.ceil(plainWords / 200))} min read`;

    let publishedAt = parseDateOrNow(body.publishedAt);
    if (!publishedAt) {
      publishedAt =
        existing[0].published_at
          ? new Date(existing[0].published_at)
          : status === "published"
            ? new Date()
            : null;
    }

    const highlights = parseJsonArray(body.highlights);
    const tags = parseJsonArray(body.tags);
    const categoryId =
      body.categoryId && Number(body.categoryId) > 0
        ? Number(body.categoryId)
        : null;

    const seoTitle =
      String(body.seoTitle || "").trim().slice(0, 255) ||
      `${title} | LoveCalculator Blog`;
    const seoDescription = String(body.seoDescription || excerpt || "").trim();
    const canonicalUrl = normalizeArticleCanonicalUrl(
      body.canonicalUrl,
      slug,
      env.siteUrl,
    );

    const sectionsJson =
      Array.isArray(body.sections) && body.sections.length > 0
        ? JSON.stringify(body.sections)
        : body.preserveSections
          ? existing[0].sections_json
          : null;

    await executeSql(
      `UPDATE cms_blogs SET
        title = ?, slug = ?, excerpt = ?, content_html = ?,
        highlights_json = ?, sections_json = ?,
        featured_image = ?, featured_image_alt = ?, image_caption = ?, category_id = ?,
        author_name = ?, author_role = ?, author_initials = ?, author_bio = ?, read_time = ?,
        is_featured = ?, status = ?, published_at = ?,
        seo_title = ?, seo_description = ?, focus_keyword = ?, meta_keywords = ?,
        canonical_url = ?, og_title = ?, og_description = ?, social_image = ?,
        robots_index = ?, robots_follow = ?, schema_type = ?, schema_custom_json = ?,
        updated_by = ?
      WHERE id = ?`,
      [
        title,
        slug,
        excerpt || stripHtmlTags(contentHtml).slice(0, 180),
        contentHtml || `<p>${title}</p>`,
        JSON.stringify(highlights),
        sectionsJson,
        String(body.featuredImage || "/images/blog/love-score-guide.jpg").trim(),
        String(body.featuredImageAlt || title).trim().slice(0, 255),
        String(body.imageCaption || "").trim().slice(0, 255) || null,
        categoryId,
        String(body.authorName || "LoveCalculator Editorial").trim().slice(0, 120),
        String(body.authorRole || "Editorial Contributor").trim().slice(0, 120),
        String(body.authorInitials || "").trim().slice(0, 8) || null,
        String(body.authorBio || "").trim(),
        readTime,
        body.isFeatured ? 1 : 0,
        status,
        publishedAt,
        seoTitle,
        seoDescription,
        String(body.focusKeyword || "").trim().slice(0, 140),
        String(body.metaKeywords || "").trim() || null,
        canonicalUrl,
        String(body.ogTitle || seoTitle).trim().slice(0, 255),
        String(body.ogDescription || seoDescription).trim(),
        String(body.socialImage || body.featuredImage || "/images/blog/love-score-guide.jpg").trim(),
        body.robotsIndex === false ? 0 : 1,
        body.robotsFollow === false ? 0 : 1,
        String(body.schemaType || "BlogPosting").trim().slice(0, 80),
        String(body.schemaCustom || "").trim() || null,
        req.admin!.id,
        id,
      ],
    );

    await syncBlogTags(id, tags);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "BLOG_UPDATED",
      entityType: "blog",
      entityId: id,
      details: `${title} (${status})`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      "/",
      "/blog/",
      `/blog/category/${oldSlug}/`,
      `/blog/category/${slug}/`,
      "/sitemap.xml",
    ]);

    res.json({ ok: true, id, slug });
  } catch (err) {
    console.error("Update blog error:", err);
    res.status(500).json({ error: "Failed to update blog post." });
  }
});

router.patch("/:id/status", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || "").trim();
    if (!Number.isFinite(id) || id <= 0 || !VALID_STATUSES.has(status)) {
      res.status(400).json({ error: "Invalid blog ID or status." });
      return;
    }

    const existing = await queryRows<RowDataPacket[]>(
      "SELECT title, slug, published_at FROM cms_blogs WHERE id = ? LIMIT 1",
      [id],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Blog post not found." });
      return;
    }

    if (status === "published" && !existing[0].published_at) {
      await executeSql(
        "UPDATE cms_blogs SET status = ?, published_at = NOW(), updated_by = ? WHERE id = ?",
        [status, req.admin!.id, id],
      );
    } else {
      await executeSql(
        "UPDATE cms_blogs SET status = ?, updated_by = ? WHERE id = ?",
        [status, req.admin!.id, id],
      );
    }

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: status === "published" ? "BLOG_PUBLISHED" : "BLOG_STATUS_CHANGED",
      entityType: "blog",
      entityId: id,
      details: `${existing[0].title} -> ${status}`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      "/",
      "/blog/",
      `/blog/category/${existing[0].slug}/`,
      "/sitemap.xml",
    ]);

    res.json({ ok: true, status });
  } catch (err) {
    console.error("Toggle blog status error:", err);
    res.status(500).json({ error: "Failed to update blog status." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid blog ID." });
      return;
    }

    const existing = await queryRows<RowDataPacket[]>(
      "SELECT title, slug FROM cms_blogs WHERE id = ? LIMIT 1",
      [id],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Blog post not found." });
      return;
    }

    await executeSql("DELETE FROM cms_blogs WHERE id = ?", [id]);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "BLOG_DELETED",
      entityType: "blog",
      entityId: id,
      details: `Deleted blog "${existing[0].title}"`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      "/",
      "/blog/",
      `/blog/category/${existing[0].slug}/`,
      "/sitemap.xml",
    ]);

    res.json({ ok: true });
  } catch (err) {
    console.error("Delete blog error:", err);
    res.status(500).json({ error: "Failed to delete blog post." });
  }
});

export default router;
