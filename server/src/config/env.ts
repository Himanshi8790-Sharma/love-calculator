import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), ".env"), quiet: true });

function requireEnv(key: string, fallback?: string): string {
  const val = process.env[key]?.trim();
  if (val) return val;
  if (fallback !== undefined) return fallback;
  throw new Error(`Missing required environment variable: ${key}`);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT || 3000),
  appUrl: (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, ""),
  siteUrl: (
    process.env.NEXT_PUBLIC_SITE_URL || "https://lovecalculatorname.com.co"
  ).replace(/\/$/, ""),
  db: {
    host: requireEnv("DB_HOST"),
    port: Number(process.env.DB_PORT || 3306),
    name: requireEnv("DB_NAME"),
    user: requireEnv("DB_USER"),
    password: requireEnv("DB_PASSWORD"),
  },
  admin: {
    email: requireEnv("ADMIN_EMAIL", "love@gmail.com").toLowerCase(),
    password: requireEnv("ADMIN_PASSWORD", "love1234"),
  },
  sessionSecret: requireEnv(
    "SESSION_SECRET",
    "dev-fallback-session-secret-change-in-production",
  ),
  smtp: {
    host: process.env.SMTP_HOST?.trim() || "",
    port: Number(process.env.SMTP_PORT || 465),
    user: process.env.SMTP_USER?.trim() || "",
    pass: process.env.SMTP_PASS?.trim() || "",
    from: process.env.SMTP_FROM?.trim() || "",
  },
} as const;
