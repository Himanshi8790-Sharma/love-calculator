import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { logAdminActivity } from "../utils/activityLogger";
import { revalidateNextPaths } from "../utils/revalidate";

const router = Router();
router.use(requireAdmin);
router.use(requireCsrf);

router.get("/global", async (_req, res) => {
  try {
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_global_seo_settings WHERE id = 1 LIMIT 1",
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Global SEO settings not initialized." });
      return;
    }
    const row = rows[0];
    let socialLinks = {};
    try {
      socialLinks = JSON.parse(String(row.social_links_json || "{}"));
    } catch {
      socialLinks = {};
    }

    res.json({
      settings: {
        siteName: String(row.site_name),
        titleTemplate: String(row.title_template || "%s | LoveCalculator"),
        defaultSeoTitle: String(row.default_seo_title),
        defaultMetaDescription: String(row.default_meta_description),
        defaultOgImage: String(row.default_og_image),
        websiteLogo: String(row.website_logo),
        favicon: String(row.favicon),
        defaultRobotsIndex: Boolean(row.default_robots_index),
        defaultRobotsFollow: Boolean(row.default_robots_follow),
        canonicalBaseUrl: String(row.canonical_base_url),
        contactEmail: String(row.contact_email),
        twitterHandle: String(row.twitter_handle || ""),
        twitterCard: String(row.twitter_card || "summary_large_image"),
        googleVerification: String(row.google_verification || ""),
        ga4MeasurementId: String(row.ga4_measurement_id || ""),
        socialLinks,
        organizationSchemaJson: String(row.organization_schema_json || "{}"),
        websiteSchemaJson: String(row.website_schema_json || "{}"),
        robotsTxtExtra: String(row.robots_txt_extra || ""),
        sitemapIncludeBlogs: Boolean(row.sitemap_include_blogs),
        sitemapIncludePages: Boolean(row.sitemap_include_pages),
        updatedAt: row.updated_at,
      },
    });
  } catch (err) {
    console.error("Get global SEO error:", err);
    res.status(500).json({ error: "Failed to load global SEO settings." });
  }
});

router.put("/global", async (req, res) => {
  try {
    const b = req.body || {};
    const orgSchema = String(b.organizationSchemaJson || "{}").trim();
    const webSchema = String(b.websiteSchemaJson || "{}").trim();

    for (const [label, jsonStr] of [
      ["Organization Schema", orgSchema],
      ["WebSite Schema", webSchema],
    ]) {
      try {
        JSON.parse(jsonStr);
      } catch {
        res.status(400).json({ error: `${label} must be valid JSON.` });
        return;
      }
    }

    await executeSql(
      `UPDATE cms_global_seo_settings SET
        site_name = ?,
        title_template = ?,
        default_seo_title = ?,
        default_meta_description = ?,
        default_og_image = ?,
        website_logo = ?,
        favicon = ?,
        default_robots_index = ?,
        default_robots_follow = ?,
        canonical_base_url = ?,
        contact_email = ?,
        twitter_handle = ?,
        twitter_card = ?,
        google_verification = ?,
        ga4_measurement_id = ?,
        social_links_json = ?,
        organization_schema_json = ?,
        website_schema_json = ?
      WHERE id = 1`,
      [
        String(b.siteName || "LoveCalculator").trim().slice(0, 120),
        String(b.titleTemplate || "%s | LoveCalculator").trim().slice(0, 120),
        String(b.defaultSeoTitle || "").trim().slice(0, 255),
        String(b.defaultMetaDescription || "").trim(),
        String(b.defaultOgImage || "/images/blog/love-score-guide.jpg").trim(),
        String(b.websiteLogo || "/favicon.png").trim(),
        String(b.favicon || "/favicon.ico").trim(),
        b.defaultRobotsIndex === false ? 0 : 1,
        b.defaultRobotsFollow === false ? 0 : 1,
        String(b.canonicalBaseUrl || "https://lovecalculatorname.com.co")
          .trim()
          .replace(/\/$/, ""),
        String(b.contactEmail || "hello@lovecalculatorname.com.co").trim(),
        String(b.twitterHandle || "").trim().slice(0, 80) || null,
        String(b.twitterCard || "summary_large_image").trim().slice(0, 40),
        String(b.googleVerification || "").trim().slice(0, 191) || null,
        String(b.ga4MeasurementId || "").trim().slice(0, 80) || null,
        JSON.stringify(b.socialLinks || {}),
        orgSchema,
        webSchema,
      ],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "GLOBAL_SEO_UPDATED",
      entityType: "global_seo",
      entityId: "1",
      details: "Updated Global SEO settings & schema",
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/", "/robots.txt", "/sitemap.xml"]);
    res.json({ ok: true });
  } catch (err) {
    console.error("Update global SEO error:", err);
    res.status(500).json({ error: "Failed to save global SEO settings." });
  }
});

router.get("/page-schemas", async (req, res) => {
  try {
    const pageKey = String(req.query.pageKey || "").trim();
    const reset = req.query.reset === "1";
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_page_seo WHERE page_key = ? LIMIT 1",
      [pageKey],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Page SEO row not found." });
      return;
    }
    const row = rows[0];
    if (!reset && row.schemas_json) {
      try {
        const parsed = JSON.parse(String(row.schemas_json));
        if (Array.isArray(parsed)) {
          res.json({ success: true, isCustom: true, schemas: parsed });
          return;
        }
      } catch {
        // Fall through to default generator
      }
    }

    const baseUrl = "https://lovecalculatorname.com.co";
    const fullUrl = `${baseUrl}${String(row.route_path || "/")}`;
    const schemaType = String(
      row.schema_type ||
        (pageKey === "home" ||
        pageKey === "calculator" ||
        pageKey === "zodiac-compatibility" ||
        pageKey === "flames-calculator"
          ? "WebApplication"
          : pageKey === "faq"
            ? "FAQPage"
            : pageKey === "about-us"
              ? "AboutPage"
              : pageKey === "contact-us"
                ? "ContactPage"
                : pageKey === "blog"
                  ? "Blog"
                  : "WebPage"),
    );

    const defaults = [
      {
        id: "default-primary",
        name: schemaType,
        json: JSON.stringify(
          schemaType === "WebApplication"
            ? {
                "@context": "https://schema.org",
                "@type": "WebApplication",
                name: String(row.seo_title || "LoveCalculator"),
                description: String(row.meta_description || ""),
                url: fullUrl,
                applicationCategory: "EntertainmentApplication",
                operatingSystem: "Any",
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              }
            : {
                "@context": "https://schema.org",
                "@type": schemaType,
                name: String(row.seo_title || "LoveCalculator"),
                description: String(row.meta_description || ""),
                url: fullUrl,
              },
          null,
          2,
        ),
      },
      {
        id: "default-breadcrumb",
        name: "BreadcrumbList",
        json: JSON.stringify(
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
              ...(String(row.route_path) !== "/"
                ? [
                    {
                      "@type": "ListItem",
                      position: 2,
                      name: String(row.seo_title || pageKey).split("|")[0].trim(),
                      item: fullUrl,
                    },
                  ]
                : []),
            ],
          },
          null,
          2,
        ),
      },
    ];

    res.json({ success: true, isCustom: false, schemas: defaults });
  } catch (err) {
    console.error("Load page schemas error:", err);
    res.status(500).json({ error: "Failed to load page schemas." });
  }
});

router.get("/pages", async (_req, res) => {
  try {
    const rows = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_page_seo ORDER BY id ASC",
    );
    const items = rows.map((row) => {
      let secondaryKeywords: string[] = [];
      let schemas = null;
      try {
        secondaryKeywords = JSON.parse(String(row.secondary_keywords_json || "[]"));
      } catch {
        secondaryKeywords = [];
      }
      if (row.schemas_json) {
        try {
          schemas = JSON.parse(String(row.schemas_json));
        } catch {
          schemas = null;
        }
      }
      return {
        ...row,
        robots_index: Boolean(row.robots_index),
        robots_follow: Boolean(row.robots_follow),
        include_in_sitemap: Boolean(row.include_in_sitemap),
        secondary_keywords: secondaryKeywords,
        schemas,
      };
    });
    res.json({ pages: items });
  } catch (err) {
    console.error("List page SEO error:", err);
    res.status(500).json({ error: "Failed to load page SEO list." });
  }
});

router.put("/pages/:pageKey", async (req, res) => {
  try {
    const pageKey = String(req.params.pageKey || "").trim();
    const existing = await queryRows<RowDataPacket[]>(
      "SELECT id, route_path FROM cms_page_seo WHERE page_key = ? LIMIT 1",
      [pageKey],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Page SEO entry not found." });
      return;
    }

    const b = req.body || {};
    const structuredData = String(b.structuredDataJson || "").trim();
    if (structuredData) {
      try {
        JSON.parse(structuredData);
      } catch {
        res.status(400).json({ error: "Structured data must be valid JSON." });
        return;
      }
    }

    const schemasJson = Array.isArray(b.schemas)
      ? JSON.stringify(b.schemas)
      : null;

    const secondaryKeywords = Array.isArray(b.secondaryKeywords)
      ? b.secondaryKeywords.map((k: unknown) => String(k).trim()).filter(Boolean)
      : String(b.secondaryKeywords || "")
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean);

    await executeSql(
      `UPDATE cms_page_seo SET
        seo_title = ?,
        meta_description = ?,
        h1_heading = ?,
        image_alt = ?,
        focus_keyword = ?,
        secondary_keywords_json = ?,
        canonical_url = ?,
        robots_index = ?,
        robots_follow = ?,
        schema_type = ?,
        schemas_json = ?,
        og_title = ?,
        og_description = ?,
        og_image = ?,
        twitter_title = ?,
        twitter_description = ?,
        twitter_image = ?,
        structured_data_json = ?,
        include_in_sitemap = ?,
        sitemap_priority = ?,
        sitemap_changefreq = ?
      WHERE page_key = ?`,
      [
        String(b.seoTitle || "").trim().slice(0, 255),
        String(b.metaDescription || "").trim(),
        String(b.h1Heading || "").trim().slice(0, 255) || null,
        String(b.imageAlt || "").trim().slice(0, 255) || null,
        String(b.focusKeyword || "").trim().slice(0, 140),
        JSON.stringify(secondaryKeywords),
        String(b.canonicalUrl || "").trim().slice(0, 512),
        b.robotsIndex === false ? 0 : 1,
        b.robotsFollow === false ? 0 : 1,
        String(b.schemaType || "WebPage").trim().slice(0, 80),
        schemasJson,
        String(b.ogTitle || b.seoTitle || "").trim().slice(0, 255),
        String(b.ogDescription || b.metaDescription || "").trim(),
        String(b.ogImage || "/images/blog/love-score-guide.jpg").trim(),
        String(b.twitterTitle || b.seoTitle || "").trim().slice(0, 255),
        String(b.twitterDescription || b.metaDescription || "").trim(),
        String(b.twitterImage || b.ogImage || "/images/blog/love-score-guide.jpg").trim(),
        structuredData || null,
        b.includeInSitemap === false ? 0 : 1,
        Number(b.sitemapPriority ?? 0.7),
        String(b.sitemapChangefreq || "monthly").trim().slice(0, 20),
        pageKey,
      ],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "PAGE_SEO_UPDATED",
      entityType: "page_seo",
      entityId: pageKey,
      details: `Updated SEO metadata for ${existing[0].route_path}`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      String(existing[0].route_path),
      "/sitemap.xml",
      "/robots.txt",
    ]);

    res.json({ ok: true });
  } catch (err) {
    console.error("Update page SEO error:", err);
    res.status(500).json({ error: "Failed to save page SEO." });
  }
});

router.get("/technical", async (_req, res) => {
  try {
    const [globalRow] = await queryRows<RowDataPacket[]>(
      `SELECT robots_txt_extra, sitemap_include_blogs, sitemap_include_pages, canonical_base_url
       FROM cms_global_seo_settings WHERE id = 1 LIMIT 1`,
    );
    const redirects = await queryRows<RowDataPacket[]>(
      "SELECT * FROM cms_redirects ORDER BY id DESC",
    );
    const indexedPages = await queryRows<RowDataPacket[]>(
      `SELECT page_key, route_path, robots_index, robots_follow, include_in_sitemap, sitemap_priority, canonical_url
       FROM cms_page_seo ORDER BY id ASC`,
    );
    const publishedBlogCountRows = await queryRows<RowDataPacket[]>(
      "SELECT COUNT(*) AS count FROM cms_blogs WHERE status = 'published'",
    );

    res.json({
      robotsTxtExtra: String(globalRow?.robots_txt_extra || ""),
      sitemapIncludeBlogs: Boolean(globalRow?.sitemap_include_blogs ?? 1),
      sitemapIncludePages: Boolean(globalRow?.sitemap_include_pages ?? 1),
      canonicalBaseUrl: String(
        globalRow?.canonical_base_url || "https://lovecalculatorname.com.co",
      ),
      publishedBlogCount: Number(publishedBlogCountRows[0]?.count || 0),
      redirects: redirects.map((r) => ({ ...r, is_active: Boolean(r.is_active) })),
      pageIndexing: indexedPages.map((p) => ({
        ...p,
        robots_index: Boolean(p.robots_index),
        robots_follow: Boolean(p.robots_follow),
        include_in_sitemap: Boolean(p.include_in_sitemap),
      })),
    });
  } catch (err) {
    console.error("Load technical SEO error:", err);
    res.status(500).json({ error: "Failed to load technical SEO settings." });
  }
});

router.put("/technical", async (req, res) => {
  try {
    const b = req.body || {};
    await executeSql(
      `UPDATE cms_global_seo_settings SET
        robots_txt_extra = ?,
        sitemap_include_blogs = ?,
        sitemap_include_pages = ?
      WHERE id = 1`,
      [
        String(b.robotsTxtExtra || ""),
        b.sitemapIncludeBlogs === false ? 0 : 1,
        b.sitemapIncludePages === false ? 0 : 1,
      ],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "TECHNICAL_SEO_UPDATED",
      entityType: "technical_seo",
      entityId: "1",
      details: "Updated robots.txt / sitemap technical settings",
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(["/robots.txt", "/sitemap.xml"]);
    res.json({ ok: true });
  } catch (err) {
    console.error("Update technical SEO error:", err);
    res.status(500).json({ error: "Failed to save technical SEO settings." });
  }
});

router.post("/redirects", async (req, res) => {
  try {
    let sourcePath = String(req.body?.sourcePath || "").trim();
    const destinationPath = String(req.body?.destinationPath || "").trim();
    const statusCode = Number(req.body?.statusCode) === 302 ? 302 : 301;

    if (!sourcePath || !destinationPath) {
      res
        .status(400)
        .json({ error: "Source path and destination path are required." });
      return;
    }
    if (!sourcePath.startsWith("/")) sourcePath = `/${sourcePath}`;
    if (sourcePath.startsWith("/admin") || sourcePath.startsWith("/api")) {
      res
        .status(400)
        .json({ error: "Cannot create redirects for /admin or /api paths." });
      return;
    }

    const result = await executeSql(
      "INSERT INTO cms_redirects (source_path, destination_path, status_code, is_active) VALUES (?, ?, ?, 1)",
      [sourcePath, destinationPath, statusCode],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REDIRECT_CREATED",
      entityType: "redirect",
      entityId: result.insertId,
      details: `${sourcePath} -> ${destinationPath} (${statusCode})`,
      ipAddress: getClientIp(req),
    });

    res.status(201).json({
      id: result.insertId,
      source_path: sourcePath,
      destination_path: destinationPath,
      status_code: statusCode,
      is_active: true,
    });
  } catch (err) {
    console.error("Create redirect error:", err);
    res
      .status(400)
      .json({ error: "A redirect for this source path already exists." });
  }
});

router.patch("/redirects/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const isActive = req.body?.isActive ? 1 : 0;
    await executeSql("UPDATE cms_redirects SET is_active = ? WHERE id = ?", [
      isActive,
      id,
    ]);
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REDIRECT_TOGGLED",
      entityType: "redirect",
      entityId: id,
      details: isActive ? "Enabled redirect" : "Paused redirect",
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Toggle redirect error:", err);
    res.status(500).json({ error: "Failed to update redirect." });
  }
});

router.delete("/redirects/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await executeSql("DELETE FROM cms_redirects WHERE id = ?", [id]);
    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "REDIRECT_DELETED",
      entityType: "redirect",
      entityId: id,
      ipAddress: getClientIp(req),
    });
    res.json({ ok: true });
  } catch (err) {
    console.error("Delete redirect error:", err);
    res.status(500).json({ error: "Failed to delete redirect." });
  }
});

export default router;
