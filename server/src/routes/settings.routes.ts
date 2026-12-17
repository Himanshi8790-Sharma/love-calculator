import bcrypt from "bcryptjs";
import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { logAdminActivity } from "../utils/activityLogger";

const router = Router();
router.use(requireAdmin);
router.use(requireCsrf);

router.get("/profile", async (req, res) => {
  try {
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT id, email, name, role, last_login_at, created_at FROM cms_admins WHERE id = ? LIMIT 1",
      [req.admin!.id],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Admin account not found." });
      return;
    }
    res.json({ profile: rows[0] });
  } catch (err) {
    console.error("Get admin profile error:", err);
    res.status(500).json({ error: "Failed to load admin profile." });
  }
});

router.put("/profile", async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim().slice(0, 120);
    const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 191);
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: "Valid name and email are required." });
      return;
    }

    const existing = await queryRows<RowDataPacket[]>(
      "SELECT id FROM cms_admins WHERE email = ? AND id <> ? LIMIT 1",
      [email, req.admin!.id],
    );
    if (existing.length > 0) {
      res.status(409).json({ error: "Email is already assigned to another admin." });
      return;
    }

    await executeSql(
      "UPDATE cms_admins SET name = ?, email = ? WHERE id = ?",
      [name, email, req.admin!.id],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: email,
      action: "ADMIN_PROFILE_UPDATED",
      entityType: "admin",
      entityId: req.admin!.id,
      details: `Updated profile (${name}, ${email})`,
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true, profile: { id: req.admin!.id, name, email } });
  } catch (err) {
    console.error("Update admin profile error:", err);
    res.status(500).json({ error: "Failed to update admin profile." });
  }
});

router.put("/password", async (req, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword || "");
    const newPassword = String(req.body?.newPassword || "");

    if (!currentPassword || newPassword.length < 8 || newPassword.length > 200) {
      res.status(400).json({
        error: "Current password and a new password (min 8 chars) are required.",
      });
      return;
    }

    const rows = await queryRows<RowDataPacket[]>(
      "SELECT password_hash FROM cms_admins WHERE id = ? LIMIT 1",
      [req.admin!.id],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Admin account not found." });
      return;
    }

    const matches = await bcrypt.compare(
      currentPassword,
      String(rows[0].password_hash),
    );
    if (!matches) {
      res.status(401).json({ error: "Current password is incorrect." });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await executeSql("UPDATE cms_admins SET password_hash = ? WHERE id = ?", [
      newHash,
      req.admin!.id,
    ]);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "ADMIN_PASSWORD_CHANGED",
      entityType: "admin",
      entityId: req.admin!.id,
      details: "Admin changed password in Settings",
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).json({ error: "Failed to update password." });
  }
});

export const activityLogsRouter = Router();
activityLogsRouter.use(requireAdmin);

activityLogsRouter.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const limit = Math.min(200, Math.max(10, Number(req.query.limit || 80)));
    const params: unknown[] = [];
    let where = "";
    if (search) {
      where =
        "WHERE LOWER(action) LIKE ? OR LOWER(COALESCE(details, '')) LIKE ? OR LOWER(COALESCE(admin_email, '')) LIKE ?";
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    const logs = await queryRows<RowDataPacket[]>(
      `SELECT id, admin_id, admin_email, action, entity_type, entity_id, details, ip_address, created_at
       FROM cms_activity_logs
       ${where}
       ORDER BY created_at DESC
       LIMIT ${limit}`,
      params,
    );
    res.json({ logs });
  } catch (err) {
    console.error("Load activity logs error:", err);
    res.status(500).json({ error: "Failed to load activity logs." });
  }
});

export default router;
