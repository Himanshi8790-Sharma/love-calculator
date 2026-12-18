import "./threadConfig";
import express from "express";
import type { RowDataPacket } from "mysql2/promise";
import next from "next";
import { attachCmsApiRoutes } from "./app";
import { closePool, executeSql, queryRows } from "./config/db";
import { env } from "./config/env";
import { ensureUploadsDir } from "./middleware/upload";

async function bootstrap() {
  const uploadsDir = ensureUploadsDir();
  const nextApp = next({
    dev: !env.isProd,
    dir: process.cwd(),
  });
  const handle = nextApp.getRequestHandler();

  await nextApp.prepare();

  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  const canonicalOrigin = new URL(env.siteUrl);
  const canonicalHost = canonicalOrigin.hostname
    .toLowerCase()
    .replace(/^www\./, "");
  const canonicalProtocol = "https";

  // 0. Enforce single canonical domain & protocol: HTTPS + non-WWW (301 permanent redirect)
  app.use((req, res, nextFn) => {
    if (req.path === "/api/health") {
      nextFn();
      return;
    }

    const rawHostHeader = String(
      req.headers["x-forwarded-host"] || req.headers.host || "",
    )
      .split(",")[0]
      .trim()
      .toLowerCase();
    const reqHost = rawHostHeader.split(":")[0];

    if (
      !reqHost ||
      reqHost === "localhost" ||
      reqHost === "127.0.0.1" ||
      reqHost === "::1" ||
      reqHost === "[::1]"
    ) {
      nextFn();
      return;
    }

    if (reqHost !== canonicalHost && reqHost !== `www.${canonicalHost}`) {
      nextFn();
      return;
    }

    const forwardedProto = String(
      req.headers["x-forwarded-proto"] ||
        req.headers["x-forwarded-scheme"] ||
        req.headers["x-url-scheme"] ||
        "",
    )
      .split(",")[0]
      .trim()
      .toLowerCase();
    const forwardedSsl = String(req.headers["x-forwarded-ssl"] || "")
      .trim()
      .toLowerCase();
    const cfVisitor = String(req.headers["cf-visitor"] || "").toLowerCase();
    const isProxied = Boolean(
      req.headers["x-forwarded-for"] ||
        req.headers["x-forwarded-host"] ||
        forwardedProto,
    );

    const isExplicitHttp =
      forwardedProto === "http" ||
      forwardedSsl === "off" ||
      cfVisitor.includes('"scheme":"http"') ||
      (!isProxied && !req.secure && env.isProd);

    if (reqHost !== canonicalHost || isExplicitHttp) {
      res.redirect(
        301,
        `${canonicalProtocol}://${canonicalHost}${req.originalUrl}`,
      );
      return;
    }

    nextFn();
  });

  // 1. CMS Backend API routes
  attachCmsApiRoutes(app);

  // 2. Uploaded Media Library assets outside .next
  app.use(
    "/uploads",
    express.static(uploadsDir, {
      maxAge: "30d",
      immutable: false,
      fallthrough: true,
    }),
  );

  // 3. Dynamic CMS Technical SEO Redirects before Next.js route handling
  app.use(async (req, res, nextFn) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      nextFn();
      return;
    }

    const reqPath = req.path || "/";
    if (
      reqPath.startsWith("/api") ||
      reqPath.startsWith("/_next") ||
      reqPath.startsWith("/admin") ||
      reqPath.startsWith("/uploads") ||
      reqPath.startsWith("/images")
    ) {
      nextFn();
      return;
    }

    try {
      const normalized = reqPath === "/" ? "/" : reqPath.replace(/\/+$/, "") + "/";
      const withoutSlash = reqPath === "/" ? "/" : reqPath.replace(/\/+$/, "");

      const rows = await queryRows<RowDataPacket[]>(
        `SELECT id, destination_path, status_code
         FROM cms_redirects
         WHERE is_active = 1 AND source_path IN (?, ?)
         LIMIT 1`,
        [normalized, withoutSlash],
      );

      if (rows.length > 0) {
        const rule = rows[0];
        const dest = String(rule.destination_path);
        const code = Number(rule.status_code) === 302 ? 302 : 301;
        if (dest !== reqPath && dest !== normalized) {
          executeSql("UPDATE cms_redirects SET hits = hits + 1 WHERE id = ?", [
            Number(rule.id),
          ]).catch(() => {});
          res.redirect(code, dest);
          return;
        }
      }
    } catch {
      // Fall through cleanly if DB is temporarily unreachable
    }

    nextFn();
  });

  // 4. Prevent proxy/browser stale HTML caching on /admin routes and guard accidental POST /admin/login
  app.use("/admin", (req, res, nextFn) => {
    res.setHeader(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate, max-age=0",
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
    if (req.method === "POST") {
      res.redirect(303, "/admin/login/");
      return;
    }
    nextFn();
  });

  // 5. Delegate all remaining requests (Public website + /admin UI + sitemap/robots) to Next.js
  app.use((req, res) => {
    return handle(req, res);
  });

  const httpServer = app.listen(env.port, () => {
    console.log(
      `[LoveCalculator Server] Running unified Next.js + Express CMS on ${env.appUrl} (port=${env.port}, mode=${env.nodeEnv})`,
    );
  });

  let isShuttingDown = false;
  async function shutdown(signal: string): Promise<void> {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(
      `[LoveCalculator Server] Received ${signal}, closing HTTP server, Next.js, and MySQL pool...`,
    );

    const forceTimer = setTimeout(() => {
      console.error("[LoveCalculator Server] Graceful shutdown timed out, exiting.");
      process.exit(1);
    }, 8000);
    forceTimer.unref();

    try {
      await new Promise<void>((resolve) => {
        httpServer.close(() => resolve());
        if (typeof httpServer.closeIdleConnections === "function") {
          httpServer.closeIdleConnections();
        }
      });
    } catch (err) {
      console.error("[LoveCalculator Server] HTTP server close error:", err);
    }

    try {
      await nextApp.close();
    } catch (err) {
      console.error("[LoveCalculator Server] Next.js close error:", err);
    }

    try {
      await closePool();
    } catch (err) {
      console.error("[LoveCalculator Server] MySQL pool close error:", err);
    }

    clearTimeout(forceTimer);
    process.exit(0);
  }

  process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
  process.once("SIGINT", () => {
    void shutdown("SIGINT");
  });
}

bootstrap().catch((err) => {
  console.error("[LoveCalculator Server] Fatal startup error:", err);
  process.exit(1);
});
