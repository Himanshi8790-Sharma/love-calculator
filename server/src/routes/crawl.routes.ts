import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { queryRows } from "../config/db";
import { env } from "../config/env";
import { requireAdmin } from "../middleware/auth";

const router = Router();
router.use(requireAdmin);

type CrawlTarget = {
  path: string;
  group: "calculators" | "core" | "blogs" | "seo";
  label: string;
};

const STATIC_TARGETS: CrawlTarget[] = [
  { path: "/", group: "calculators", label: "Home & Love Calculator" },
  { path: "/calculator/", group: "calculators", label: "Love Calculator Tool" },
  {
    path: "/zodiac-compatibility/",
    group: "calculators",
    label: "Zodiac Compatibility Calculator",
  },
  {
    path: "/flames-calculator/",
    group: "calculators",
    label: "FLAMES Calculator",
  },
  { path: "/how-it-works/", group: "core", label: "How It Works" },
  { path: "/about-us/", group: "core", label: "About Us" },
  { path: "/blog/", group: "blogs", label: "Blog Hub" },
  { path: "/faq/", group: "core", label: "FAQs" },
  { path: "/contact-us/", group: "core", label: "Contact Us" },
  { path: "/privacy-policy/", group: "core", label: "Privacy Policy" },
  {
    path: "/terms-and-conditions/",
    group: "core",
    label: "Terms and Conditions",
  },
  { path: "/disclaimer/", group: "core", label: "Disclaimer" },
  { path: "/sitemap.xml", group: "seo", label: "XML Sitemap" },
  { path: "/robots.txt", group: "seo", label: "robots.txt" },
];

function extractTag(html: string, regex: RegExp): string {
  const m = html.match(regex);
  return m ? m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : "";
}

router.get("/", async (_req, res) => {
  try {
    const blogRows = await queryRows<RowDataPacket[]>(
      `SELECT slug, title FROM cms_blogs
       WHERE status = 'published'
          OR (status = 'scheduled' AND published_at IS NOT NULL AND published_at <= NOW())
       ORDER BY id DESC`,
    );

    const targets: CrawlTarget[] = [
      ...STATIC_TARGETS,
      ...blogRows.map((b) => ({
        path: `/blog/category/${String(b.slug)}/`,
        group: "blogs" as const,
        label: String(b.title),
      })),
    ];

    const origin = `http://127.0.0.1:${env.port}`;
    const results = [];

    for (const target of targets) {
      const start = Date.now();
      try {
        const resp = await fetch(`${origin}${target.path}`, {
          redirect: "manual",
        });
        const ms = Date.now() - start;
        const body = await resp.text();

        const isXmlOrTxt = target.group === "seo";
        const title = isXmlOrTxt
          ? target.label
          : extractTag(body, /<title[^>]*>([\s\S]*?)<\/title>/i);
        const description = isXmlOrTxt
          ? `${body.length} bytes`
          : extractTag(
              body,
              /<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i,
            ) ||
            extractTag(
              body,
              /<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i,
            );
        const h1 = isXmlOrTxt
          ? "N/A"
          : extractTag(body, /<h1[^>]*>([\s\S]*?)<\/h1>/i);
        const hasCanonical = isXmlOrTxt
          ? true
          : /<link[^>]*rel=["']canonical["']/i.test(body);
        const hasSchema = isXmlOrTxt
          ? true
          : /type=["']application\/ld\+json["']/i.test(body);

        const issues: string[] = [];
        if (resp.status !== 200) issues.push(`HTTP ${resp.status}`);
        if (!isXmlOrTxt) {
          if (!title) issues.push("Missing <title>");
          if (!description) issues.push("Missing meta description");
          if (!h1) issues.push("Missing <h1>");
          if (!hasCanonical) issues.push("Missing canonical link");
        }

        results.push({
          path: target.path,
          label: target.label,
          group: target.group,
          status: resp.status,
          responseTimeMs: ms,
          passed: issues.length === 0,
          issues,
          title,
          descriptionLength: description.length,
          h1,
          hasCanonical,
          hasSchema,
        });
      } catch (err) {
        results.push({
          path: target.path,
          label: target.label,
          group: target.group,
          status: 0,
          responseTimeMs: Date.now() - start,
          passed: false,
          issues: [err instanceof Error ? err.message : "Fetch error"],
          title: "",
          descriptionLength: 0,
          h1: "",
          hasCanonical: false,
          hasSchema: false,
        });
      }
    }

    const total = results.length;
    const passed = results.filter((r) => r.passed).length;
    const failed = total - passed;
    const avgResponseTimeMs =
      total > 0
        ? Math.round(
            results.reduce((sum, r) => sum + r.responseTimeMs, 0) / total,
          )
        : 0;

    res.json({
      success: true,
      summary: { total, passed, failed, avgResponseTimeMs },
      results,
    });
  } catch (err) {
    console.error("Crawl endpoint error:", err);
    res.status(500).json({ error: "Failed to run site health crawl." });
  }
});

export default router;
