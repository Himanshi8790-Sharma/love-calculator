import cookieParser from "cookie-parser";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { checkDatabaseHealth } from "./config/db";
import { env } from "./config/env";
import authRouter from "./routes/auth.routes";
import blogsRouter from "./routes/blogs.routes";
import crawlRouter from "./routes/crawl.routes";
import dashboardRouter from "./routes/dashboard.routes";
import faqsRouter from "./routes/faqs.routes";
import adminInquiriesRouter, {
  publicInquiriesRouter,
} from "./routes/inquiries.routes";
import mediaRouter from "./routes/media.routes";
import pagesRouter from "./routes/pages.routes";
import adminReviewsRouter, {
  publicReviewsRouter,
} from "./routes/reviews.routes";
import seoRouter from "./routes/seo.routes";
import settingsRouter, { activityLogsRouter } from "./routes/settings.routes";

export function attachCmsApiRoutes(app: express.Express): void {
  app.set("trust proxy", 1);

  app.use("/api", cookieParser());
  app.use("/api", express.json({ limit: "2mb" }));
  app.use("/api", express.urlencoded({ extended: true, limit: "2mb" }));

  app.use("/api", (_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    next();
  });

  app.get("/api/health", async (_req, res) => {
    const dbOk = await checkDatabaseHealth();
    res.status(dbOk ? 200 : 503).json({
      ok: dbOk,
      db: dbOk ? "connected" : "disconnected",
      env: env.nodeEnv,
    });
  });

  app.use("/api/public/inquiries", publicInquiriesRouter);
  app.use("/api/public/reviews", publicReviewsRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/blogs", blogsRouter);
  app.use("/api/pages", pagesRouter);
  app.use("/api/seo", seoRouter);
  app.use("/api/crawl", crawlRouter);
  app.use("/api/faqs", faqsRouter);
  app.use("/api/reviews", adminReviewsRouter);
  app.use("/api/media", mediaRouter);
  app.use("/api/inquiries", adminInquiriesRouter);
  app.use("/api/settings", settingsRouter);
  app.use("/api/activity-logs", activityLogsRouter);

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  app.use(
    "/api",
    (err: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error("[CMS API Error]", err);
      res.status(500).json({ error: err.message || "Internal server error" });
    },
  );
}
