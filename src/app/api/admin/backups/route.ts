import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  ensureFullBackupTables,
  getBackupSystemSettings,
  verifySuperAdminActor,
} from "@/lib/full-backup-db";
import {
  runFullProjectAndDatabaseBackup,
  runRetentionCleanup,
  testRestoreDatabaseIntoTemp,
  restoreFromBackup,
} from "@/lib/full-backup-engine";

function computeNextScheduledDisplay(freq: string, timeHHMM: string, tz: string): string {
  const cleanTime = /^\d{2}:\d{2}$/.test(timeHHMM) ? timeHHMM : "00:00";
  if (freq === "weekly") return `Every Sunday at ${cleanTime} (${tz})`;
  if (freq === "monthly") return `1st of Every Month at ${cleanTime} (${tz})`;
  return `Daily at ${cleanTime} (${tz})`;
}

export async function GET(req: NextRequest) {
  try {
    await ensureFullBackupTables();
    const { searchParams } = new URL(req.url);
    const actorId = searchParams.get("actorId");
    const auth = await verifySuperAdminActor(actorId);
    if (!auth.allowed) {
      return NextResponse.json({ success: false, error: auth.reason }, { status: 403 });
    }

    const backups: any[] = await queryDb(
      `SELECT id, backup_uid, backup_type, schedule_type, status,
              project_file, project_size_bytes, project_files_count, project_status,
              database_file, database_size_bytes, database_tables_count, database_rows_count, database_status,
              complete_file, complete_size_bytes, is_encrypted, verified_at,
              email_sent, email_recipient, error_message, triggered_by, created_at
       FROM backup_history
       WHERE status != 'deleted'
       ORDER BY created_at DESC
       LIMIT 100`
    );

    const restoreLogs: any[] = await queryDb(
      `SELECT * FROM backup_restore_logs ORDER BY created_at DESC LIMIT 30`
    );

    const sys = await getBackupSystemSettings();
    const tz = sys.system_timezone || "Asia/Kolkata";
    const freq = sys.backup_schedule_frequency || "daily";
    const schedTime = sys.cron_full_project_db_backup_time || sys.backup_schedule_time || "00:00";
    const enabledRaw = sys.cron_full_project_db_backup_enabled;
    const enabled =
      enabledRaw !== undefined && enabledRaw !== ""
        ? enabledRaw !== "false" && enabledRaw !== "0" && enabledRaw !== "off"
        : true;

    const verifiedList = backups.filter((b) => b.status === "verified");
    const latestVerified = verifiedList[0] || null;
    const totalStorageBytes = backups.reduce(
      (acc, b) => acc + Number(b.project_size_bytes || 0) + Number(b.database_size_bytes || 0) + Number(b.complete_size_bytes || 0),
      0
    );

    return NextResponse.json({
      success: true,
      backups,
      restoreLogs,
      summary: {
        lastSuccessDate: latestVerified?.verified_at || latestVerified?.created_at || null,
        nextScheduledBackup: enabled ? computeNextScheduledDisplay(freq, schedTime, tz) : "Paused (Disabled)",
        projectStatus: latestVerified?.project_status || "none",
        databaseStatus: latestVerified?.database_status || "none",
        totalStorageBytes,
        availableCount: verifiedList.length,
      },
      settings: {
        enabled,
        frequency: freq,
        time: schedTime,
        notificationEmail: sys.backup_notification_email || sys.inquiry_recipient_email || "vagheladevr@gmail.com",
        retentionDailyDays: Number(sys.backup_retention_daily_days || 30),
        retentionWeeklyWeeks: Number(sys.backup_retention_weekly_weeks || 12),
        retentionMonthlyMonths: Number(sys.backup_retention_monthly_months || 12),
        attachmentLimitMb: Number(sys.backup_email_attachment_limit_mb || 15),
        timezone: tz,
      },
    });
  } catch (err: any) {
    console.error("GET /api/admin/backups error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureFullBackupTables();
    const body = await req.json().catch(() => ({}));
    const { action, actorId } = body;

    const auth = await verifySuperAdminActor(actorId);
    if (!auth.allowed) {
      return NextResponse.json({ success: false, error: auth.reason }, { status: 403 });
    }

    if (action === "run_backup_now") {
      const backupType = ["full", "project", "database"].includes(body.backupType)
        ? body.backupType
        : "full";
      const result = await runFullProjectAndDatabaseBackup({
        scheduleType: "manual",
        backupType,
        triggeredBy: auth.actorName,
        targetEmail: body.targetEmail,
        skipEmail: Boolean(body.skipEmail),
      });
      return NextResponse.json(result, { status: result.success ? 200 : 500 });
    }

    if (action === "save_settings") {
      const pairs: Record<string, string> = {
        cron_full_project_db_backup_enabled: body.enabled ? "true" : "false",
        cron_full_project_db_backup_time: String(body.time || "00:00"),
        backup_schedule_time: String(body.time || "00:00"),
        backup_schedule_frequency: ["daily", "weekly", "monthly"].includes(body.frequency) ? body.frequency : "daily",
        backup_notification_email: String(body.notificationEmail || "").trim(),
        backup_retention_daily_days: String(Math.max(1, Number(body.retentionDailyDays || 30))),
        backup_retention_weekly_weeks: String(Math.max(1, Number(body.retentionWeeklyWeeks || 12))),
        backup_retention_monthly_months: String(Math.max(1, Number(body.retentionMonthlyMonths || 12))),
        backup_email_attachment_limit_mb: String(Math.max(1, Number(body.attachmentLimitMb || 15))),
      };
      for (const [k, v] of Object.entries(pairs)) {
        await executeDb(
          `INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [k, v]
        );
      }
      await logAudit({
        userId: Number(actorId),
        userName: auth.actorName,
        action: "UPDATE_BACKUP_SETTINGS",
        module: "backup",
        details: `Updated backup schedule (${pairs.backup_schedule_frequency} at ${pairs.backup_schedule_time}), retention (${pairs.backup_retention_daily_days}d/${pairs.backup_retention_weekly_weeks}w/${pairs.backup_retention_monthly_months}m)`,
      });
      return NextResponse.json({ success: true, message: "Backup & retention settings saved." });
    }

    if (action === "delete_backup") {
      const backupId = Number(body.backupId);
      if (!backupId) {
        return NextResponse.json({ success: false, error: "backupId is required." }, { status: 400 });
      }
      const latestVerified: any[] = await queryDb(
        `SELECT id FROM backup_history WHERE status = 'verified' ORDER BY created_at DESC LIMIT 2`
      );
      if (latestVerified.length === 1 && Number(latestVerified[0].id) === backupId) {
        return NextResponse.json(
          { success: false, error: "Cannot delete the only/latest verified backup unless a newer verified backup exists." },
          { status: 400 }
        );
      }
      const rows: any[] = await queryDb(`SELECT * FROM backup_history WHERE id = ? LIMIT 1`, [backupId]);
      if (!rows.length) {
        return NextResponse.json({ success: false, error: "Backup not found." }, { status: 404 });
      }
      const row = rows[0];
      for (const f of [row.project_file, row.database_file, row.complete_file]) {
        if (!f) continue;
        const p = path.join(row.storage_dir, f);
        if (fs.existsSync(p)) {
          try {
            fs.unlinkSync(p);
          } catch {}
        }
      }
      await executeDb(`UPDATE backup_history SET status = 'deleted' WHERE id = ?`, [backupId]);
      await logAudit({
        userId: Number(actorId),
        userName: auth.actorName,
        action: "DELETE_BACKUP",
        module: "backup",
        recordId: backupId,
        details: `Deleted backup ${row.backup_uid}`,
      });
      return NextResponse.json({ success: true, message: "Backup deleted." });
    }

    if (action === "run_retention") {
      const res = await runRetentionCleanup();
      return NextResponse.json({ success: true, ...res });
    }

    if (action === "test_restore_db") {
      const backupId = Number(body.backupId);
      if (!backupId) {
        return NextResponse.json({ success: false, error: "backupId is required." }, { status: 400 });
      }
      const res = await testRestoreDatabaseIntoTemp(backupId);
      return NextResponse.json(res);
    }

    if (action === "restore_backup") {
      const backupId = Number(body.backupId);
      const scope = ["database", "project", "full"].includes(body.scope) ? body.scope : "database";
      if (body.confirmText !== "RESTORE") {
        return NextResponse.json(
          { success: false, error: "Explicit confirmation ('RESTORE') is required before restoring." },
          { status: 400 }
        );
      }
      const res = await restoreFromBackup({
        backupId,
        scope,
        restoredBy: auth.actorName,
      });
      return NextResponse.json(res);
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (err: any) {
    console.error("POST /api/admin/backups error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
