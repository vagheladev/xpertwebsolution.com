import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { ensureFullBackupTables, verifySuperAdminActor } from "@/lib/full-backup-db";
import { readDecryptedBackupFile } from "@/lib/full-backup-engine";

export async function GET(req: NextRequest) {
  try {
    await ensureFullBackupTables();
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    const backupIdParam = searchParams.get("backupId");
    const kindParam = searchParams.get("kind");
    const actorId = searchParams.get("actorId");

    let backupId = Number(backupIdParam || 0);
    let fileKind: "project" | "database" | "complete" =
      kindParam === "project" || kindParam === "database" || kindParam === "complete"
        ? kindParam
        : "complete";
    let actorLabel = "Token Download";

    if (token) {
      const tRows: any[] = await queryDb(
        `SELECT * FROM backup_download_tokens WHERE token = ? AND expires_at > NOW() LIMIT 1`,
        [token]
      );
      if (!tRows.length) {
        return NextResponse.json(
          { success: false, error: "Download link is invalid or has expired." },
          { status: 403 }
        );
      }
      backupId = Number(tRows[0].backup_id);
      fileKind = tRows[0].file_kind;
      await executeDb(
        `UPDATE backup_download_tokens SET download_count = download_count + 1 WHERE id = ?`,
        [tRows[0].id]
      );
    } else {
      const auth = await verifySuperAdminActor(actorId);
      if (!auth.allowed) {
        return NextResponse.json({ success: false, error: auth.reason }, { status: 403 });
      }
      actorLabel = auth.actorName;
    }

    const bRows: any[] = await queryDb(
      `SELECT * FROM backup_history WHERE id = ? AND status != 'deleted' LIMIT 1`,
      [backupId]
    );
    if (!bRows.length) {
      return NextResponse.json({ success: false, error: "Backup record not found." }, { status: 404 });
    }
    const bkp = bRows[0];
    const fileName =
      fileKind === "project"
        ? bkp.project_file
        : fileKind === "database"
        ? bkp.database_file
        : bkp.complete_file;

    if (!fileName) {
      return NextResponse.json({ success: false, error: `Requested ${fileKind} file not present in this backup.` }, { status: 404 });
    }

    const fileBuf = readDecryptedBackupFile(bkp.storage_dir, fileName);
    const contentType = fileName.endsWith(".sql") ? "application/sql; charset=utf-8" : "application/zip";

    await logAudit({
      userName: actorLabel,
      action: "BACKUP_DOWNLOADED",
      module: "backup",
      recordId: backupId,
      details: `Downloaded ${fileName} (${fileKind})`,
    });

    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (err: any) {
    console.error("GET /api/admin/backups/download error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
