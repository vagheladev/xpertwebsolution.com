import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb } from "@/lib/db";
import { executeScheduledJob, runDueSchedules } from "@/lib/seo-intel/scheduler";
import { syncGscMetricsToPhase4, fetchAhrefsBacklinks } from "@/lib/seo-intel/providers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [schedules, jobRuns, alerts, alertRules] = await Promise.all([
      queryDb<any>(`SELECT * FROM seo_intel_schedules ORDER BY interval_days ASC`),
      queryDb<any>(`SELECT * FROM seo_intel_job_runs ORDER BY started_at DESC LIMIT 30`),
      queryDb<any>(`SELECT * FROM seo_intel_alerts ORDER BY is_read ASC, created_at DESC LIMIT 50`),
      queryDb<any>(`SELECT * FROM seo_intel_alert_rules ORDER BY id ASC`),
    ]);
    return NextResponse.json({ success: true, schedules, jobRuns, alerts, alertRules });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action, job_key } = body;

    if (action === "run_due") {
      const res = await runDueSchedules();
      return NextResponse.json({ success: true, ...res });
    }

    if (action === "run_job" && job_key) {
      const res = await executeScheduledJob(job_key, body.trigger_source || "manual");
      return NextResponse.json(res);
    }

    if (action === "sync_gsc") {
      const res = await syncGscMetricsToPhase4(body.target_website || "xpertwebsolution.com");
      return NextResponse.json(res);
    }

    if (action === "sync_ahrefs") {
      const res = await fetchAhrefsBacklinks(body.target_website || "xpertwebsolution.com");
      return NextResponse.json(res);
    }

    if (action === "mark_alert_read" && body.id) {
      await executeDb(`UPDATE seo_intel_alerts SET is_read = 1 WHERE id = ?`, [Number(body.id)]);
      return NextResponse.json({ success: true });
    }

    if (action === "update_alert_rule" && body.rule_key) {
      await executeDb(
        `UPDATE seo_intel_alert_rules SET threshold_value = ?, email_enabled = ?, is_enabled = ? WHERE rule_key = ?`,
        [
          Number(body.threshold_value),
          body.email_enabled ? 1 : 0,
          body.is_enabled ? 1 : 0,
          body.rule_key,
        ]
      );
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Invalid scheduler action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message }, { status: 500 });
  }
}
