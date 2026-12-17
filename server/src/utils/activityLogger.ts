import { executeSql } from "../config/db";

type ActivityInput = {
  adminId?: number | null;
  adminEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | number | null;
  details?: string | null;
  ipAddress?: string | null;
};

export async function logAdminActivity({
  adminId = null,
  adminEmail = null,
  action,
  entityType,
  entityId = null,
  details = null,
  ipAddress = null,
}: ActivityInput): Promise<void> {
  try {
    await executeSql(
      `INSERT INTO cms_activity_logs
        (admin_id, admin_email, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        adminId,
        adminEmail,
        action,
        entityType,
        entityId !== null ? String(entityId) : null,
        details,
        ipAddress,
      ],
    );
  } catch (err) {
    console.error("Failed to record admin activity log:", err);
  }
}
