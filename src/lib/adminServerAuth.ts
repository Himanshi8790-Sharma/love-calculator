import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { RowDataPacket } from "mysql2/promise";
import { nextQueryRows } from "./serverDb";

export type ServerAdminSession = {
  id: number;
  email: string;
  name: string;
  role: string;
};

export async function getServerAdminSession(): Promise<ServerAdminSession | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get("lc_admin_session")?.value;
    if (!rawToken || rawToken.length < 32) return null;

    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const rows = await nextQueryRows<RowDataPacket[]>(
      `SELECT a.id, a.email, a.name, a.role
       FROM cms_admin_sessions s
       INNER JOIN cms_admins a ON a.id = s.admin_id
       WHERE s.token_hash = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [tokenHash],
    );

    if (rows.length === 0) return null;
    const row = rows[0];
    return {
      id: Number(row.id),
      email: String(row.email),
      name: String(row.name),
      role: String(row.role),
    };
  } catch {
    return null;
  }
}
