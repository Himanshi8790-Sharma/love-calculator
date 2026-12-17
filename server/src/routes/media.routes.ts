import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import type { RowDataPacket } from "mysql2/promise";
import { executeSql, queryRows } from "../config/db";
import { getClientIp, requireAdmin } from "../middleware/auth";
import { requireCsrf } from "../middleware/csrf";
import { mediaUpload, UPLOADS_DIR } from "../middleware/upload";
import { logAdminActivity } from "../utils/activityLogger";

const router = Router();
router.use(requireAdmin);
router.use(requireCsrf);

router.get("/", async (req, res) => {
  try {
    const search = String(req.query.search || "").trim().toLowerCase();
    const params: unknown[] = [];
    let where = "";
    if (search) {
      where =
        "WHERE LOWER(filename) LIKE ? OR LOWER(original_name) LIKE ? OR LOWER(COALESCE(alt_text, '')) LIKE ?";
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    const items = await queryRows<RowDataPacket[]>(
      `SELECT id, filename, original_name, file_url, mime_type, file_size, alt_text, created_at, updated_at
       FROM cms_media_library
       ${where}
       ORDER BY created_at DESC`,
      params,
    );
    res.json({ media: items });
  } catch (err) {
    console.error("List media error:", err);
    res.status(500).json({ error: "Failed to load media library." });
  }
});

router.post("/upload", (req, res) => {
  mediaUpload.single("file")(req, res, async (uploadErr) => {
    if (uploadErr) {
      const message =
        uploadErr instanceof Error ? uploadErr.message : "Upload failed.";
      res.status(400).json({ error: message });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: "Please select an image file to upload." });
      return;
    }

    try {
      const fileUrl = `/uploads/${req.file.filename}`;
      const altText = String(req.body?.altText || req.file.originalname || "")
        .trim()
        .slice(0, 255);

      const insertRes = await executeSql(
        `INSERT INTO cms_media_library (
          filename, original_name, file_url, mime_type, file_size, alt_text, uploaded_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          req.file.filename,
          req.file.originalname.slice(0, 255),
          fileUrl,
          req.file.mimetype,
          req.file.size,
          altText,
          req.admin!.id,
        ],
      );

      await logAdminActivity({
        adminId: req.admin!.id,
        adminEmail: req.admin!.email,
        action: "MEDIA_UPLOADED",
        entityType: "media",
        entityId: insertRes.insertId,
        details: `${req.file.filename} (${Math.round(req.file.size / 1024)} KB)`,
        ipAddress: getClientIp(req),
      });

      res.status(201).json({
        media: {
          id: insertRes.insertId,
          filename: req.file.filename,
          original_name: req.file.originalname,
          file_url: fileUrl,
          mime_type: req.file.mimetype,
          file_size: req.file.size,
          alt_text: altText,
        },
      });
    } catch (err) {
      console.error("Save media metadata error:", err);
      res.status(500).json({ error: "Failed to register uploaded image." });
    }
  });
});

router.patch("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid media ID." });
      return;
    }
    const existing = await queryRows<RowDataPacket[]>(
      "SELECT filename, alt_text FROM cms_media_library WHERE id = ? LIMIT 1",
      [id],
    );
    if (existing.length === 0) {
      res.status(404).json({ error: "Media item not found." });
      return;
    }

    const filename = String(
      req.body?.filename || existing[0].filename,
    )
      .trim()
      .slice(0, 255);
    const altText = String(req.body?.altText ?? existing[0].alt_text ?? "")
      .trim()
      .slice(0, 255);

    await executeSql(
      "UPDATE cms_media_library SET filename = ?, alt_text = ? WHERE id = ?",
      [filename, altText, id],
    );

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "MEDIA_UPDATED",
      entityType: "media",
      entityId: id,
      details: `Updated ${filename}`,
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("Update media error:", err);
    res.status(500).json({ error: "Failed to update media item." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "Invalid media ID." });
      return;
    }

    const rows = await queryRows<RowDataPacket[]>(
      "SELECT filename, file_url FROM cms_media_library WHERE id = ? LIMIT 1",
      [id],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Media item not found." });
      return;
    }

    const fileUrl = String(rows[0].file_url);
    await executeSql("DELETE FROM cms_media_library WHERE id = ?", [id]);

    // Remove uploaded file from public/uploads safely; preserve static /images/blog/* files
    if (fileUrl.startsWith("/uploads/")) {
      const targetName = path.basename(fileUrl);
      const diskPath = path.resolve(UPLOADS_DIR, targetName);
      if (diskPath.startsWith(UPLOADS_DIR) && fs.existsSync(diskPath)) {
        fs.unlinkSync(diskPath);
      }
    }

    await logAdminActivity({
      adminId: req.admin!.id,
      adminEmail: req.admin!.email,
      action: "MEDIA_DELETED",
      entityType: "media",
      entityId: id,
      details: `Removed ${rows[0].filename}`,
      ipAddress: getClientIp(req),
    });

    res.json({ ok: true });
  } catch (err) {
    console.error("Delete media error:", err);
    res.status(500).json({ error: "Failed to delete media item." });
  }
});

export default router;
