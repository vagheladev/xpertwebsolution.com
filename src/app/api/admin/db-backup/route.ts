import { NextRequest, NextResponse } from "next/server";
import { generateSqlDumpBuffer, runDailyDatabaseBackupAndEmail } from "@/lib/db-backup";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get("download") === "1") {
      const dump = await generateSqlDumpBuffer();
      return new NextResponse(new Uint8Array(dump.zipBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${dump.zipFileName}"`,
        },
      });
    }

    const res = await runDailyDatabaseBackupAndEmail();
    return NextResponse.json(res);
  } catch (err: any) {
    console.error("GET /api/admin/db-backup error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const res = await runDailyDatabaseBackupAndEmail(body?.targetEmail);
    return NextResponse.json(res);
  } catch (err: any) {
    console.error("POST /api/admin/db-backup error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
