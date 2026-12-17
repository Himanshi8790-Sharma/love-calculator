import type { NextFunction, Request, Response } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp } from "./auth";

type AttemptType = "login" | "forgot_password" | "contact";

type RateRule = {
  attemptType: AttemptType;
  maxAttempts: number;
  windowMinutes: number;
  lockMinutes: number;
};

export async function consumeRateLimit(
  identifier: string,
  rule: RateRule,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const rows = await queryRows<RowDataPacket[]>(
    `SELECT attempts, locked_until, window_start
     FROM cms_login_attempts
     WHERE identifier = ? AND attempt_type = ?
     LIMIT 1`,
    [identifier, rule.attemptType],
  );

  const now = new Date();
  if (rows.length > 0) {
    const row = rows[0];
    if (row.locked_until && new Date(row.locked_until) > now) {
      const retryAfterSeconds = Math.ceil(
        (new Date(row.locked_until).getTime() - now.getTime()) / 1000,
      );
      return { allowed: false, retryAfterSeconds };
    }

    const windowStart = new Date(row.window_start);
    const elapsedMinutes = (now.getTime() - windowStart.getTime()) / 60000;
    if (elapsedMinutes > rule.windowMinutes) {
      await executeSql(
        `UPDATE cms_login_attempts
         SET attempts = 1, locked_until = NULL, window_start = NOW()
         WHERE identifier = ? AND attempt_type = ?`,
        [identifier, rule.attemptType],
      );
      return { allowed: true, retryAfterSeconds: 0 };
    }

    const nextAttempts = Number(row.attempts) + 1;
    if (nextAttempts > rule.maxAttempts) {
      await executeSql(
        `UPDATE cms_login_attempts
         SET attempts = ?, locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE)
         WHERE identifier = ? AND attempt_type = ?`,
        [nextAttempts, rule.lockMinutes, identifier, rule.attemptType],
      );
      return {
        allowed: false,
        retryAfterSeconds: rule.lockMinutes * 60,
      };
    }

    await executeSql(
      `UPDATE cms_login_attempts
       SET attempts = ?
       WHERE identifier = ? AND attempt_type = ?`,
      [nextAttempts, identifier, rule.attemptType],
    );
    return { allowed: true, retryAfterSeconds: 0 };
  }

  await executeSql(
    `INSERT INTO cms_login_attempts (identifier, attempt_type, attempts, locked_until, window_start)
     VALUES (?, ?, 1, NULL, NOW())
     ON DUPLICATE KEY UPDATE attempts = attempts + 1`,
    [identifier, rule.attemptType],
  );
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function clearRateLimit(
  identifier: string,
  attemptType: AttemptType,
): Promise<void> {
  await executeSql(
    "DELETE FROM cms_login_attempts WHERE identifier = ? AND attempt_type = ?",
    [identifier, attemptType],
  );
}

export function createIpRateLimiter(
  attemptType: AttemptType,
  maxAttempts: number,
  windowMinutes: number,
  lockMinutes: number,
) {
  return async function rateLimitMiddleware(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const ip = getClientIp(req);
      const email =
        typeof req.body?.email === "string"
          ? req.body.email.trim().toLowerCase().slice(0, 80)
          : "";
      const identifier = email ? `${ip}:${email}`.slice(0, 191) : ip;

      const result = await consumeRateLimit(identifier, {
        attemptType,
        maxAttempts,
        windowMinutes,
        lockMinutes,
      });

      if (!result.allowed) {
        res.setHeader("Retry-After", String(result.retryAfterSeconds));
        res.status(429).json({
          error: `Too many requests. Please wait ${Math.ceil(result.retryAfterSeconds / 60)} minute(s) before trying again.`,
        });
        return;
      }
      next();
    } catch (err) {
      console.error("Rate limit check error:", err);
      next();
    }
  };
}
