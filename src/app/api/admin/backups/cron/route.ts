import { NextRequest, NextResponse } from "next/server";
import { ensureFullBackupTables, getBackupSystemSettings } from "@/lib/full-backup-db";
import { runFullProjectAndDatabaseBackup } from "@/lib/full-backup-engine";

function getZonedDayInfo(tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    weekday: "short",
    day: "2-digit",
  }).formatToParts(new Date());
  const weekday = parts.find((p) => p.type === "weekday")?.value || "";
  const day = parts.find((p) => p.type === "day")?.value || "01";
  return { weekday, day };
}

async function handleCronRun() {
  await ensureFullBackupTables();
  const sys = await getBackupSystemSettings();
  const tz = sys.system_timezone || "Asia/Kolkata";
  const freq = (sys.backup_schedule_frequency || "daily") as "daily" | "weekly" | "monthly";
  const { weekday, day } = getZonedDayInfo(tz);

  if (freq === "weekly" && weekday !== "Sun") {
    return NextResponse.json({
      success: true,
      skipped: true,
      reason: `Weekly backup runs on Sunday (today is ${weekday}).`,
    });
  }
  if (freq === "monthly" && day !== "01") {
    return NextResponse.json({
      success: true,
      skipped: true,
      reason: `Monthly backup runs on day 01 (today is ${day}).`,
    });
  }

  // Retry up to 2 attempts for transient errors
  let lastResult: any = null;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      lastResult = await runFullProjectAndDatabaseBackup({
        scheduleType: freq,
        backupType: "full",
        triggeredBy: `cron-scheduler (attempt ${attempt})`,
      });
      if (lastResult.success) break;
    } catch (err: any) {
      lastResult = { success: false, error: err?.message || "Cron backup error" };
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  return NextResponse.json(lastResult, { status: lastResult?.success ? 200 : 500 });
}

export async function GET() {
  try {
    return await handleCronRun();
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST() {
  try {
    return await handleCronRun();
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
