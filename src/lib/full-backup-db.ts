import { executeDb, queryDb } from "@/lib/db";

let tablesInitialized = false;

export async function ensureFullBackupTables(): Promise<void> {
  if (tablesInitialized) return;

  await executeDb(`
    CREATE TABLE IF NOT EXISTS backup_history (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      backup_uid VARCHAR(64) NOT NULL UNIQUE,
      backup_type ENUM('full', 'project', 'database', 'safety_pre_restore') NOT NULL DEFAULT 'full',
      schedule_type ENUM('daily', 'weekly', 'monthly', 'manual', 'safety') NOT NULL DEFAULT 'manual',
      status ENUM('running', 'verified', 'failed', 'deleted') NOT NULL DEFAULT 'running',
      project_file VARCHAR(255) NULL,
      project_size_bytes BIGINT NOT NULL DEFAULT 0,
      project_sha256 VARCHAR(128) NULL,
      project_files_count INT NOT NULL DEFAULT 0,
      project_status VARCHAR(32) NOT NULL DEFAULT 'pending',
      database_file VARCHAR(255) NULL,
      database_size_bytes BIGINT NOT NULL DEFAULT 0,
      database_sha256 VARCHAR(128) NULL,
      database_tables_count INT NOT NULL DEFAULT 0,
      database_rows_count INT NOT NULL DEFAULT 0,
      database_status VARCHAR(32) NOT NULL DEFAULT 'pending',
      complete_file VARCHAR(255) NULL,
      complete_size_bytes BIGINT NOT NULL DEFAULT 0,
      complete_sha256 VARCHAR(128) NULL,
      storage_dir VARCHAR(512) NOT NULL,
      is_encrypted TINYINT(1) NOT NULL DEFAULT 1,
      verified_at DATETIME NULL,
      email_sent TINYINT(1) NOT NULL DEFAULT 0,
      email_recipient VARCHAR(255) NULL,
      error_message TEXT NULL,
      triggered_by VARCHAR(120) NOT NULL DEFAULT 'scheduler',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_backup_status_created (status, created_at),
      INDEX idx_backup_schedule_created (schedule_type, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS backup_download_tokens (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      token VARCHAR(128) NOT NULL UNIQUE,
      backup_id BIGINT NOT NULL,
      file_kind ENUM('project', 'database', 'complete') NOT NULL,
      expires_at DATETIME NOT NULL,
      download_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_token_expires (token, expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await executeDb(`
    CREATE TABLE IF NOT EXISTS backup_restore_logs (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      backup_id BIGINT NOT NULL,
      restore_scope ENUM('database', 'project', 'full') NOT NULL,
      safety_backup_id BIGINT NULL,
      status ENUM('started', 'completed', 'failed') NOT NULL DEFAULT 'started',
      details TEXT NULL,
      restored_by VARCHAR(120) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_restore_backup_id (backup_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  tablesInitialized = true;
}

export async function getBackupSystemSettings(): Promise<Record<string, string>> {
  const rows: any[] = await queryDb(
    `SELECT setting_key, setting_value FROM system_settings`
  );
  const map: Record<string, string> = {};
  for (const r of rows) {
    map[r.setting_key] = r.setting_value || "";
  }
  return map;
}

export async function verifySuperAdminActor(actorId?: number | string | null): Promise<{
  allowed: boolean;
  actorName: string;
  reason?: string;
}> {
  if (!actorId) {
    return { allowed: false, actorName: "Unknown", reason: "Super Admin authentication required." };
  }
  const rows: any[] = await queryDb(
    `SELECT id, first_name, last_name, email, role, permissions, status FROM users WHERE id = ? LIMIT 1`,
    [Number(actorId)]
  );
  if (!rows.length) {
    return { allowed: false, actorName: "Unknown", reason: "User account not found." };
  }
  const user = rows[0];
  const fullName = `${user.first_name || ""} ${user.last_name || ""}`.trim() || user.email || "Admin";
  if (user.status && String(user.status).toLowerCase() !== "active") {
    return { allowed: false, actorName: fullName, reason: "Account is inactive." };
  }
  const role = String(user.role || "").toLowerCase();
  let modules: string[] = [];
  try {
    const perms = typeof user.permissions === "string" ? JSON.parse(user.permissions) : user.permissions;
    if (Array.isArray(perms?.modules)) modules = perms.modules;
  } catch {}

  const isSuper = role === "admin" || role === "super_admin" || modules.includes("*");
  if (!isSuper) {
    return {
      allowed: false,
      actorName: fullName,
      reason: "Permission denied: Only Super Admin can access Backup & Restore.",
    };
  }
  return { allowed: true, actorName: fullName };
}
