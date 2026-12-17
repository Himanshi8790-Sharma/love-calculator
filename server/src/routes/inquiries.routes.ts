import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { createIpRateLimiter } from "../middleware/rateLimit";
import { logAdminActivity } from "../utils/activityLogger";

export const publicInquiriesRouter = Router();

const contactRateLimit = createIpRateLimiter("contact", 8, 15, 15);

publicInquiriesRouter.post("/", contactRateLimit, async (req, res) => {
  try {
    const firstName = String(req.body?.firstName || "").trim().slice(0, 100);
    const lastName = String(req.body?.lastName || "").trim().slice(0, 100);
    const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 191);
    const topic = String(req.body?.topic || "General Question")
      .trim()
      .slice(0, 140);
    const message = String(req.body?.message || "").trim().slice(0, 5000);

    if (!firstName || !lastName || !message) {
      res.status(400).json({
        error: "First name, last name, email address, and message are required.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Please provide a valid email address." });
      return;
    }

    const ip = getClientIp(req);
    const insertRes = await executeSql(
      `INSERT INTO cms_contact_inquiries
        (first_name, last_name, email, topic, message, status, ip_address)
       VALUES (?, ?, ?, ?, ?, 'unread', ?)`,
      [firstName, lastName, email, topic, message, ip],
    );

    res.status(201).json({
      ok: true,
      id: insertRes.insertId,
      message: "Message received! Thanks for reaching out to LoveCalculator.",
    });
  } catch (err) {
    console.error("Submit contact inquiry error:", err);
    res
      .status(500)
      .json({ error: "Unable to send your message right now. Please try again." });
  }
});

const adminInquiriesRouter = Router();
adminInquiriesRouter.use(requireAdmin);
adminInquiriesRouter.use(requireCsrf);

const VALID_INQUIRY_STATUSES = new Set(["unread", "read", "archived"]);

adminInquiriesRouter.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const status = String(req.query.status || "").trim().toLowerCase();
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (search) {
      conditions.push(
        "(LOWER(first_name) LIKE ? OR LOWER(last_name) LIKE ? OR LOWER(email) LIKE ? OR LOWER(topic) LIKE ? OR LOWER(message) LIKE ?)",
      );
      const like = `%${search}%`;
      params.push(like, like, like, like, like);
    }
    if (status && VALID_INQUIRY_STATUSES.has(status)) {
      conditions.push("status = ?");
      params.push(status);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const inquiries = await queryRows<RowDataPacket[]>(
      `SELECT * FROM cms_contact_inquiries ${where} ORDER BY created_at DESC`,
      params,
    );

    res.json({ inquiries });
  } catch (err) {
    console.error("List inquiries error:", err);
    res.status(500).json({ error: "Failed to load contact inquiries." });
  }
});

adminInquiriesRouter.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }

    const existing = await queryRows<RowDataPacket[]>(
      "SELECT id, status, admin_notes FROM cms_contact_inquiries WHERE id = ? LIMIT 1",
      [id],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Inquiry not found." });
      return;
    }

    const nextStatus = VALID_INQUIRY_STATUSES.has(String(req.body?.status))
      ? String(req.body.status)
      : String(existing[0].status);
    const adminNotes =
      req.body?.adminNotes !== undefined
        ? String(req.body.adminNotes || "").trim()
        : existing[0].admin_notes;

    const readAtClause =
      nextStatus === "read" ? ", read_at = COALESCE(read_at, NOW())" : "";

    await executeSql(
      `UPDATE cms_contact_inquiries SET status = ?, admin_notes = ?${readAtClause} WHERE id = ?`,
      [nextStatus, adminNotes, id],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "INQUIRY_UPDATED",
      entityType: "inquiry",
      entityId: id,
      details: `Marked inquiry #${id} as ${nextStatus}`,
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("Update inquiry error:", err);
    res.status(500).json({ error: "Failed to update inquiry." });
  }
});

adminInquiriesRouter.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid inquiry ID." });
      return;
    }
    await executeSql("DELETE FROM cms_contact_inquiries WHERE id = ?", [id]);
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "INQUIRY_DELETED",
      entityType: "inquiry",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Delete inquiry error:", err);
    res.status(500).json({ error: "Failed to delete inquiry." });
  }
});

export default adminInquiriesRouter;
