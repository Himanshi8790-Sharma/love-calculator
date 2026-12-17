import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { generateOpaqueToken, slugifyText } from "../utils/crypto";

export const UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");

export function ensureUploadsDir(): string {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  return UPLOADS_DIR;
}

const ALLOWED_MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, ensureUploadsDir());
  },
  filename: (_req, file, cb) => {
    const base = slugifyText(path.parse(file.originalname).name) || "image";
    const ext =
      ALLOWED_MIME_TO_EXT[file.mimetype.toLowerCase()] ||
      path.extname(file.originalname).toLowerCase() ||
      ".jpg";
    const uniqueSuffix = generateOpaqueToken(4);
    cb(null, `${base.slice(0, 60)}-${uniqueSuffix}${ext}`);
  },
});

export const mediaUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const mime = file.mimetype.toLowerCase();
    if (!ALLOWED_MIME_TO_EXT[mime]) {
      cb(
        new Error(
          "Invalid file type. Allowed formats: JPG, PNG, WebP, GIF, and AVIF.",
        ),
      );
      return;
    }
    cb(null, true);
  },
});
