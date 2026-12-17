import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { CSRF_COOKIE } from "./auth";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies Origin/Host (when Origin is sent) and validates double-submit CSRF token
 * against the active session CSRF token stored in MySQL.
 */
export function requireCsrf(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    next();
    return;
  }

  const originHeader = req.headers.origin;
  const hostHeader = req.headers.host;
  if (originHeader && hostHeader) {
    try {
      const originHost = new URL(originHeader).host;
      if (originHost !== hostHeader) {
        res.status(403).json({ error: "Cross-origin request blocked" });
        return;
      }
    } catch {
      res.status(403).json({ error: "Invalid request origin" });
      return;
    }
  }

  const headerToken = String(req.headers["x-csrf-token"] || "").trim();
  const cookieToken = String(req.cookies?.[CSRF_COOKIE] || "").trim();
  const sessionToken = req.admin?.csrfToken || "";

  if (
    !headerToken ||
    !cookieToken ||
    !sessionToken ||
    !timingSafeCompare(headerToken, cookieToken) ||
    !timingSafeCompare(headerToken, sessionToken)
  ) {
    res.status(403).json({ error: "Invalid or missing CSRF token" });
    return;
  }

  next();
}
