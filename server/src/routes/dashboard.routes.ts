import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { queryRows } from "../config/db";
import { requireAdmin } from "../middleware/auth";

const router = Router();
router.use(requireAdmin);

router.get("/", async (_req, res) => {
  try {
    const [pageCounts] = await queryRows<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM cms_pages",
    );
    const [blogCounts] = await queryRows<RowDataPacket[]>(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
        SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS draft,
        SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled
      FROM cms_blogs
    `);
    const [inquiryCounts] = await queryRows<RowDataPacket[]>(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) AS unread
      FROM cms_contact_inquiries
    `);
    const [mediaCount] = await queryRows<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM cms_media_library",
    );

    let totalFaqs = 0;
    let totalReviews = 0;
    let pendingReviews = 0;
    try {
      const [faqCount] = await queryRows<RowDataPacket[]>(
        "SELECT COUNT(*) AS total FROM cms_faqs",
      );
      totalFaqs = Number(faqCount?.total || 0);
    } catch {
      totalFaqs = 0;
    }
    try {
      const [revCount] = await queryRows<RowDataPacket[]>(`
        SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending
        FROM cms_reviews
      `);
      totalReviews = Number(revCount?.total || 0);
      pendingReviews = Number(revCount?.pending || 0);
    } catch {
      totalReviews = 0;
      pendingReviews = 0;
    }

    const recentBlogs = await queryRows<RowDataPacket[]>(`
      SELECT
        b.id, b.title, b.slug, b.status, b.updated_at, b.published_at,
        c.name AS category_name
      FROM cms_blogs b
      LEFT JOIN cms_blog_categories c ON c.id = b.category_id
      WHERE b.status = 'published'
      ORDER BY b.updated_at DESC
      LIMIT 6
    `);

    const recentActivity = await queryRows<RowDataPacket[]>(`
      SELECT id, admin_email, action, entity_type, entity_id, details, created_at
      FROM cms_activity_logs
      ORDER BY created_at DESC
      LIMIT 8
    `);

    const recentInquiries = await queryRows<RowDataPacket[]>(`
      SELECT id, first_name, last_name, email, topic, status, created_at
      FROM cms_contact_inquiries
      ORDER BY created_at DESC
      LIMIT 5
    `);

    res.json({
      stats: {
        totalPages: Number(pageCounts?.total || 0),
        totalBlogs: Number(blogCounts?.total || 0),
        publishedBlogs: Number(blogCounts?.published || 0),
        draftBlogs: Number(blogCounts?.draft || 0),
        scheduledBlogs: Number(blogCounts?.scheduled || 0),
        totalInquiries: Number(inquiryCounts?.total || 0),
        unreadInquiries: Number(inquiryCounts?.unread || 0),
        totalMedia: Number(mediaCount?.total || 0),
        totalFaqs,
        totalReviews,
        pendingReviews,
      },
      recentBlogs,
      recentActivity,
      recentInquiries,
    });
  } catch (err) {
    console.error("Dashboard load error:", err);
    res.status(500).json({ error: "Failed to load dashboard summary." });
  }
});

export default router;
