import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { logAdminActivity } from "../utils/activityLogger";
import { revalidateNextPaths } from "../utils/revalidate";

const router = Router();
router.use(requireAdmin);
router.use(requireCsrf);

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

router.get("/", async (_req, res) => {
  try {
    const rows = await queryRows<RowDataPacket[]>(
      `SELECT p.id, p.slug, p.route_path, p.title, p.page_group, p.status,
              p.has_unpublished_changes, p.published_at, p.updated_at,
              s.seo_title, s.robots_index
       FROM cms_pages p
       LEFT JOIN cms_page_seo s ON s.page_key = p.slug
       ORDER BY p.id ASC`,
    );
    res.json({
      pages: rows.map((r) => ({
        ...r,
        has_unpublished_changes: Boolean(r.has_unpublished_changes),
        robots_index: r.robots_index === null ? true : Boolean(r.robots_index),
      })),
    });
  } catch (err) {
    console.error("List pages error:", err);
    res.status(500).json({ error: "Failed to load CMS pages." });
  }
});

router.get("/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_pages WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Page not found." });
      return;
    }

    const row = rows[0];
    const publishedContent = safeJsonParse(row.published_content_json, {});
    const draftContent = safeJsonParse(row.draft_content_json, publishedContent);

    res.json({
      page: {
        id: Number(row.id),
        slug: String(row.slug),
        route_path: String(row.route_path),
        title: String(row.title),
        page_group: String(row.page_group),
        status: String(row.status),
        has_unpublished_changes: Boolean(row.has_unpublished_changes),
        published_at: row.published_at,
        updated_at: row.updated_at,
        publishedContent,
        draftContent,
      },
    });
  } catch (err) {
    console.error("Get page error:", err);
    res.status(500).json({ error: "Failed to fetch page details." });
  }
});

router.put("/:slug", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT id, route_path, title, published_content_json FROM cms_pages WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Page not found." });
      return;
    }

    const body = req.body || {};
    const mode = body.action === "publish" ? "publish" : "draft";
    const nextTitle = String(body.title || rows[0].title).trim().slice(0, 255);
    const contentPayload = body.content && typeof body.content === "object" ? body.content : {};
    const serialized = JSON.stringify(contentPayload);

    if (mode === "publish") {
      await executeSql(
        `UPDATE cms_pages SET
          title = ?,
          status = 'published',
          published_content_json = ?,
          draft_content_json = ?,
          has_unpublished_changes = 0,
          updated_by = ?,
          published_at = NOW()
        WHERE slug = ?`,
        [nextTitle, serialized, serialized, req.admin!.id, slug],
      );

      await logAdminActivity({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "PAGE_PUBLISHED",
        entityType: "page",
        entityId: slug,
        details: `Published content changes on ${rows[0].route_path}`,
        ipAddress: getClientIp(req),
      });

      await revalidateNextPaths([String(rows[0].route_path), "/sitemap.xml"]);
      res.json({ ok: true, mode: "published" });
    } else {
      await executeSql(
        `UPDATE cms_pages SET
          title = ?,
          draft_content_json = ?,
          has_unpublished_changes = 1,
          updated_by = ?
        WHERE slug = ?`,
        [nextTitle, serialized, req.admin!.id, slug],
      );

      await logAdminActivity({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "PAGE_DRAFT_SAVED",
        entityType: "page",
        entityId: slug,
        details: `Saved draft changes on ${rows[0].route_path}`,
        ipAddress: getClientIp(req),
      });

      res.json({ ok: true, mode: "draft" });
    }
  } catch (err) {
    console.error("Update page error:", err);
    res.status(500).json({ error: "Failed to save page changes." });
  }
});

router.post("/:slug/revert-draft", async (req, res) => {
  try {
    const slug = String(req.params.slug || "").trim();
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT published_content_json FROM cms_pages WHERE slug = ? LIMIT 1",
      [slug],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Page not found." });
      return;
    }

    await executeSql(
      `UPDATE cms_pages SET
        draft_content_json = published_content_json,
        has_unpublished_changes = 0,
        updated_by = ?
      WHERE slug = ?`,
      [req.admin!.id, slug],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "PAGE_DRAFT_REVERTED",
      entityType: "page",
      entityId: slug,
      ipAddress: getClientIp(req),
    });

    res.json({
      ok: true,
      content: safeJsonParse(rows[0].published_content_json, {}),
    });
  } catch (err) {
    console.error("Revert page draft error:", err);
    res.status(500).json({ error: "Failed to revert page draft." });
  }
});

export default router;
