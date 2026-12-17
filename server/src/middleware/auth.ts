import type { NextFunction, Request, Response } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { env } from "../config/env";
import { hashToken } from "../utils/crypto";

export const ADMIN_SESSION_COOKIE = "lc_admin_session";
export const CSRF_COOKIE = "lc_admin_csrf";

export interface AuthenticatedAdmin {
  id: number;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "editor";
  sessionId: number;
  csrfToken: string;
}

declare global {
  namespace Express {
    interface Request {
      admin?: AuthenticatedAdmin;
    }
  }
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim().slice(0, 64);
  }
  return (req.ip || req.socket.remoteAddress || "unknown").slice(0, 64);
}

function shouldUseSecureCookie(req?: Request): boolean {
  if (!env.isProd) return false;
  if (req) {
    const proto = String(req.headers["x-forwarded-proto"] || req.protocol || "");
    if (proto.toLowerCase().startsWith("https")) return true;
  }
  return env.appUrl.startsWith("https://");
}

export function setSessionCookies(
  req: Request,
  res: Response,
  rawSessionToken: string,
  csrfToken: string,
  maxAgeMs: number,
): void {
  const secure = shouldUseSecureCookie(req);
  res.cookie(ADMIN_SESSION_COOKIE, rawSessionToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: maxAgeMs,
  });
  res.cookie(CSRF_COOKIE, csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge: maxAgeMs,
  });
}

export function clearSessionCookies(req: Request, res: Response): void {
  const secure = shouldUseSecureCookie(req);
  res.clearCookie(ADMIN_SESSION_COOKIE, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
  });
  res.clearCookie(CSRF_COOKIE, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
  });
}

export async function getSessionFromToken(
  rawToken: string | undefined,
): Promise<AuthenticatedAdmin | null> {
  if (!rawToken || rawToken.length < 32) return null;
  const tokenHash = hashToken(rawToken);

  const rows = await queryRows<RowDataPacket[]>(
    `SELECT
       s.id AS session_id,
       s.csrf_token,
       a.id AS admin_id,
       a.email,
       a.name,
       a.role
     FROM cms_admin_sessions s
     INNER JOIN cms_admins a ON a.id = s.admin_id
     WHERE s.token_hash = ? AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: Number(row.admin_id),
    email: String(row.email),
    name: String(row.name),
    role: row.role as AuthenticatedAdmin["role"],
    sessionId: Number(row.session_id),
    csrfToken: String(row.csrf_token),
  };
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const rawToken = req.cookies?.[ADMIN_SESSION_COOKIE] as string | undefined;
    const admin = await getSessionFromToken(rawToken);
    if (!admin) {
      res.status(401).json({ error: "Authentication required" });
      return;
    }
    req.admin = admin;
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    res.status(500).json({ error: "Authentication check failed" });
  }
}

export async function purgeExpiredSessions(): Promise<void> {
  try {
    await executeSql("DELETE FROM cms_admin_sessions WHERE expires_at <= NOW()");
  } catch {
    // Non-critical cleanup
  }
}
