import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { createIpRateLimiter } from "../middleware/rateLimit";
import { logAdminActivity } from "../utils/activityLogger";
import { revalidateNextPaths } from "../utils/revalidate";

export const publicReviewsRouter = Router();
const reviewRateLimit = createIpRateLimiter("contact", 5, 30, 30);

publicReviewsRouter.post("/", reviewRateLimit, async (req, res) => {
  try {
    const authorName = String(req.body?.authorName || "").trim().slice(0, 100);
    const roleOrContext = String(req.body?.roleOrContext || "Verified Reader")
      .trim()
      .slice(0, 120);
    const quote = String(req.body?.quote || "").trim().slice(0, 1000);
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));

    if (!authorName || !quote) {
      res.status(400).json({ error: "Name and review text are required." });
      return;
    }

    const result = await executeSql(
      `INSERT INTO cms_reviews (author_name, role_or_context, quote, rating, page_key, status)
       VALUES (?, ?, ?, ?, 'home', 'pending')`,
      [authorName, roleOrContext, quote, rating],
    );

    res.status(201).json({
      success: true,
      id: result.insertId,
      message: "Thank you! Your review has been submitted for moderation.",
    });
  } catch (err) {
    console.error("Submit public review error:", err);
    res.status(500).json({ error: "Unable to submit review right now." });
  }
});

const adminReviewsRouter = Router();
adminReviewsRouter.use(requireAdmin);
adminReviewsRouter.use(requireCsrf);

const VALID_STATUSES = new Set(["pending", "approved", "rejected"]);

adminReviewsRouter.get("/", async (_req, res) => {
  try {
    const reviews = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_reviews ORDER BY created_at DESC, id DESC",
    );
    res.json({ success: true, reviews });
  } catch (err) {
    console.error("List reviews error:", err);
    res.status(500).json({ error: "Failed to load reviews." });
  }
});

adminReviewsRouter.post("/", async (req, res) => {
  try {
    const authorName = String(req.body?.authorName || "").trim().slice(0, 100);
    const roleOrContext = String(req.body?.roleOrContext || "Love Mode User")
      .trim()
      .slice(0, 120);
    const quote = String(req.body?.quote || "").trim().slice(0, 1000);
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
    const pageKey = String(req.body?.pageKey || "home").trim().slice(0, 80);
    const status = VALID_STATUSES.has(String(req.body?.status))
      ? String(req.body.status)
      : "approved";

    if (!authorName || !quote) {
      res.status(400).json({ error: "Author name and review text are required." });
      return;
    }

    const result = await executeSql(
      `INSERT INTO cms_reviews (author_name, role_or_context, quote, rating, page_key, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [authorName, roleOrContext, quote, rating, pageKey, status],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REVIEW_CREATED",
      entityType: "review",
      entityId: result.insertId,
      details: `${authorName} (${status})`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/", "/about-us/", "/how-it-works/"]);
    const reviews = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_reviews ORDER BY created_at DESC, id DESC",
    );
    res.status(201).json({ success: true, reviews });
  } catch (err) {
    console.error("Create review error:", err);
    res.status(500).json({ error: "Failed to add review." });
  }
});

adminReviewsRouter.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const status = String(req.body?.status || "").trim();
    if (!Number.isFinite(id) || id <= 0 || !VALID_STATUSES.has(status)) {
      res.status(400).json({ error: "Invalid review ID or status." });
      return;
    }

    await executeSql("UPDATE cms_reviews SET status = ? WHERE id = ?", [
      status,
      id,
    ]);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REVIEW_STATUS_UPDATED",
      entityType: "review",
      entityId: id,
      details: `Marked review #${id} as ${status}`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/", "/about-us/", "/how-it-works/"]);
    res.json({ success: true });
  } catch (err) {
    console.error("Update review error:", err);
    res.status(500).json({ error: "Failed to update review." });
  }
});

adminReviewsRouter.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid review ID." });
      return;
    }

    await executeSql("DELETE FROM cms_reviews WHERE id = ?", [id]);
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REVIEW_DELETED",
      entityType: "review",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/", "/about-us/", "/how-it-works/"]);
    res.json({ success: true });
  } catch (err) {
    console.error("Delete review error:", err);
    res.status(500).json({ error: "Failed to delete review." });
  }
});

export default adminReviewsRouter;
