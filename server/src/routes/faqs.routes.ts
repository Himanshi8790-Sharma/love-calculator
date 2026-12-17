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

const PAGE_REVALIDATE_MAP: Record<string, string> = {
  home: "/",
  "about-us": "/about-us/",
  "how-it-works": "/how-it-works/",
  "zodiac-compatibility": "/zodiac-compatibility/",
  "flames-calculator": "/flames-calculator/",
  calculator: "/calculator/",
  faq: "/faq/",
};

async function fetchAllFaqs() {
  const rows = await queryRows<RowDataPacket[]>(
    "SELECT * FROM cms_faqs ORDER BY page_key ASC, sort_order ASC, id ASC",
  );
  return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }));
}

router.get("/", async (_req, res) => {
  try {
    const faqs = await fetchAllFaqs();
    res.json({ success: true, faqs });
  } catch (err) {
    console.error("List FAQs error:", err);
    res.status(500).json({ error: "Failed to load FAQs." });
  }
});

router.post("/", async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim().slice(0, 500);
    const answer = String(req.body?.answer || "").trim();
    const pageKey = String(req.body?.pageKey || "home").trim().slice(0, 80);
    const isActive = req.body?.isActive === false ? 0 : 1;

    if (!question || !answer) {
      res.status(400).json({ error: "Question and answer are required." });
      return;
    }

    const [maxRow] = await queryRows<RowDataPacket[]>(
      "SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM cms_faqs WHERE page_key = ?",
      [pageKey],
    );
    const sortOrder = Number(maxRow?.max_order || 0) + 1;

    const result = await executeSql(
      "INSERT INTO cms_faqs (page_key, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, ?)",
      [pageKey, question, answer, sortOrder, isActive],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "FAQ_CREATED",
      entityType: "faq",
      entityId: result.insertId,
      details: `[${pageKey}] ${question.slice(0, 80)}`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      PAGE_REVALIDATE_MAP[pageKey] || "/",
      "/faq/",
    ]);

    res.json({ success: true, faqs: await fetchAllFaqs() });
  } catch (err) {
    console.error("Create FAQ error:", err);
    res.status(500).json({ error: "Failed to create FAQ." });
  }
});

router.put("/", async (req, res) => {
  try {
    const id = Number(req.body?.id);
    const question = String(req.body?.question || "").trim().slice(0, 500);
    const answer = String(req.body?.answer || "").trim();
    const pageKey = String(req.body?.pageKey || "home").trim().slice(0, 80);
    const isActive = req.body?.isActive === false ? 0 : 1;

    if (!Number.isFinite(id) || id <= 0 || !question || !answer) {
      res.status(400).json({ error: "Valid FAQ ID, question, and answer are required." });
      return;
    }

    await executeSql(
      "UPDATE cms_faqs SET page_key = ?, question = ?, answer = ?, is_active = ? WHERE id = ?",
      [pageKey, question, answer, isActive, id],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "FAQ_UPDATED",
      entityType: "faq",
      entityId: id,
      details: `[${pageKey}] ${question.slice(0, 80)}`,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths([
      PAGE_REVALIDATE_MAP[pageKey] || "/",
      "/faq/",
    ]);

    res.json({ success: true, faqs: await fetchAllFaqs() });
  } catch (err) {
    console.error("Update FAQ error:", err);
    res.status(500).json({ error: "Failed to update FAQ." });
  }
});

router.patch("/", async (req, res) => {
  try {
    const orderedIds = Array.isArray(req.body?.orderedIds)
      ? req.body.orderedIds.map((x: unknown) => Number(x)).filter((n: number) => Number.isFinite(n) && n > 0)
      : [];

    for (let idx = 0; idx < orderedIds.length; idx++) {
      await executeSql("UPDATE cms_faqs SET sort_order = ? WHERE id = ?", [
        idx + 1,
        orderedIds[idx],
      ]);
    }

    await revalidateNextPaths(Object.values(PAGE_REVALIDATE_MAP));
    res.json({ success: true, faqs: await fetchAllFaqs() });
  } catch (err) {
    console.error("Reorder FAQs error:", err);
    res.status(500).json({ error: "Failed to reorder FAQs." });
  }
});

router.delete("/", async (req, res) => {
  try {
    const id = Number(req.query.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid FAQ ID." });
      return;
    }

    await executeSql("DELETE FROM cms_faqs WHERE id = ?", [id]);

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "FAQ_DELETED",
      entityType: "faq",
      entityId: id,
      ipAddress: getClientIp(req),
    });

    await revalidateNextPaths(Object.values(PAGE_REVALIDATE_MAP));
    res.json({ success: true, faqs: await fetchAllFaqs() });
  } catch (err) {
    console.error("Delete FAQ error:", err);
    res.status(500).json({ error: "Failed to delete FAQ." });
  }
});

export default router;
