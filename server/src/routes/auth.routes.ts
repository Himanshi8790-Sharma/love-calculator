import bcrypt from "bcryptjs";
import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";
import {
  ADMIN_SESSION_COOKIE,
  clearSessionCookies,
  getClientIp,
  purgeExpiredSessions,
  requireAdmin,
  setSessionCookies,
} from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import {
  clearRateLimit,
  createIpRateLimiter,
} from "../middleware/rateLimit";
import { logAdminActivity } from "../utils/activityLogger";
import { generateOpaqueToken, hashToken } from "../utils/crypto";

const router = Router();

const loginRateLimit = createIpRateLimiter("login", 6, 15, 15);
const forgotRateLimit = createIpRateLimiter("forgot_password", 4, 30, 30);

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/login", loginRateLimit, async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");
    const rememberMe = Boolean(req.body?.rememberMe);

    if (!isValidEmail(email) || password.length < 4 || password.length > 200) {
      res.status(400).json({ error: "Please enter a valid email and password." });
      return;
    }

    const admins = await queryRows<RowDataPacket[]>(
      "SELECT id, email, name, password_hash, role FROM cms_admins WHERE email = ? LIMIT 1",
      [email],
    );

    if (admins.length === 0) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const admin = admins[0];
    const valid = await bcrypt.compare(password, String(admin.password_hash));
    if (!valid) {
      await logAdminActivity({
        adminId: Number(admin.id),
        adminEmail: String(admin.email),
        action: "AUTH_LOGIN_FAILED",
        entityType: "admin",
        entityId: Number(admin.id),
        details: "Invalid password attempt",
        ipAddress: getClientIp(req),
      });
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const rawSessionToken = generateOpaqueToken(32);
    const tokenHash = hashToken(rawSessionToken);
    const csrfToken = generateOpaqueToken(24);
    const ttlHours = rememberMe ? 24 * 30 : 12;
    const maxAgeMs = ttlHours * 60 * 60 * 1000;
    const ip = getClientIp(req);
    const ua = String(req.headers["user-agent"] || "").slice(0, 255);

    await executeSql(
      `INSERT INTO cms_admin_sessions
        (admin_id, token_hash, csrf_token, ip_address, user_agent, remember_me, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL ? HOUR))`,
      [Number(admin.id), tokenHash, csrfToken, ip, ua, rememberMe ? 1 : 0, ttlHours],
    );

    await executeSql(
      "UPDATE cms_admins SET last_login_at = NOW() WHERE id = ?",
      [Number(admin.id)],
    );

    await clearRateLimit(`${ip}:${email}`.slice(0, 191), "login");
    await purgeExpiredSessions();

    setSessionCookies(req, res, rawSessionToken, csrfToken, maxAgeMs);

    await logAdminActivity({
      adminId: Number(admin.id),
      adminEmail: String(admin.email),
      action: "AUTH_LOGIN_SUCCESS",
      entityType: "admin",
      entityId: Number(admin.id),
      details: rememberMe ? "Signed in (Remember me enabled)" : "Signed in",
      ipAddress: ip,
    });

    res.json({
      admin: {
        id: Number(admin.id),
        email: String(admin.email),
        name: String(admin.name),
        role: String(admin.role),
      },
      csrfToken,
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Unable to sign in right now." });
  }
});

router.get("/me", requireAdmin, async (req, res) => {
  res.json({
    admin: {
      id: req.admin!.id,
      email: req.admin!.email,
      name: req.admin!.name,
      role: req.admin!.role,
    },
    csrfToken: req.admin!.csrfToken,
  });
});

router.post("/logout", requireAdmin, requireCsrf, async (req, res) => {
  try {
    const rawToken = req.cookies?.[ADMIN_SESSION_COOKIE] as string | undefined;
    if (rawToken) {
      await executeSql("DELETE FROM cms_admin_sessions WHERE token_hash = ?", [
        hashToken(rawToken),
      ]);
    }
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "AUTH_LOGOUT",
      entityType: "admin",
      entityId: req.admin!.id,
      details: "Signed out of admin panel",
      ipAddress: getClientIp(req),
    });
    clearSessionCookies(req, res);
    res.json({ ok: true });
  } catch (err) {
    console.error("Logout error:", err);
    clearSessionCookies(req, res);
    res.json({ ok: true });
  }
});

router.post("/forgot-password", forgotRateLimit, async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: "Please enter a valid email address." });
      return;
    }

    const admins = await queryRows<RowDataPacket[]>(
      "SELECT id, email FROM cms_admins WHERE email = ? LIMIT 1",
      [email],
    );

    let resetPreviewUrl: string | undefined;

    if (admins.length > 0) {
      const admin = admins[0];
      const rawResetToken = generateOpaqueToken(32);
      const tokenHash = hashToken(rawResetToken);

      await executeSql(
        `INSERT INTO cms_password_resets (admin_id, token_hash, expires_at)
         VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 20 MINUTE))`,
        [Number(admin.id), tokenHash],
      );

      await logAdminActivity({
        adminId: Number(admin.id),
        adminEmail: String(admin.email),
        action: "AUTH_PASSWORD_RESET_REQUESTED",
        entityType: "admin",
        entityId: Number(admin.id),
        details: "Generated 20-minute password reset token",
        ipAddress: getClientIp(req),
      });

      const resetPath = `/admin/reset-password/?token=${rawResetToken}`;
      const resetUrl = `${env.appUrl}${resetPath}`;
      if (!env.isProd || !env.smtp.host) {
        console.info(`[CMS Password Reset] Reset link for ${email}: ${resetUrl}`);
      }
      if (!env.isProd) {
        resetPreviewUrl = resetPath;
      }
    }

    res.json({
      ok: true,
      message:
        "If an administrator account matches that email, password reset instructions have been prepared.",
      ...(resetPreviewUrl ? { devResetPath: resetPreviewUrl } : {}),
    });
  } catch (err) {
    console.error("Forgot password error:", err);
    res.status(500).json({ error: "Could not process password reset request." });
  }
});

router.post("/reset-password", forgotRateLimit, async (req, res) => {
  try {
    const token = String(req.body?.token || "").trim();
    const newPassword = String(req.body?.newPassword || "");

    if (!token || token.length < 32) {
      res.status(400).json({ error: "Invalid or expired reset token." });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 200) {
      res
        .status(400)
        .json({ error: "New password must be between 8 and 200 characters." });
      return;
    }

    const tokenHash = hashToken(token);
    const rows = await queryRows<RowDataPacket[]>(
      `SELECT pr.id AS reset_id, pr.admin_id, a.email
       FROM cms_password_resets pr
       INNER JOIN cms_admins a ON a.id = pr.admin_id
       WHERE pr.token_hash = ? AND pr.used_at IS NULL AND pr.expires_at > NOW()
       LIMIT 1`,
      [tokenHash],
    );

    if (rows.length === 0) {
      res.status(400).json({ error: "Reset token is invalid or has expired." });
      return;
    }

    const row = rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await executeSql(
      "UPDATE cms_admins SET password_hash = ? WHERE id = ?",
      [passwordHash, Number(row.admin_id)],
    );
    await executeSql(
      "UPDATE cms_password_resets SET used_at = NOW() WHERE id = ?",
      [Number(row.reset_id)],
    );
    await executeSql(
      "DELETE FROM cms_admin_sessions WHERE admin_id = ?",
      [Number(row.admin_id)],
    );

    await logAdminActivity({
      adminId: Number(row.admin_id),
      adminEmail: String(row.email),
      action: "AUTH_PASSWORD_RESET_COMPLETED",
      entityType: "admin",
      entityId: Number(row.admin_id),
      details: "Admin password updated via reset token",
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true, message: "Password has been reset successfully." });
  } catch (err) {
    console.error("Reset password error:", err);
    res.status(500).json({ error: "Failed to reset password." });
  }
});

export default router;
