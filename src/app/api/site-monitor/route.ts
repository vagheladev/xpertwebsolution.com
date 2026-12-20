import { NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import {
  ensureSiteMonitorTables,
  generateAuditPdfBuffer,
  generatePerformancePdfBuffer,
  runDailySiteMonitorJob,
} from "@/lib/site-monitor";
import {
  getSiteMonitorRateSettings,
  manualResendSiteReport,
  processSiteMonitorEmailQueue,
  runScheduled11PmAudits,
} from "@/lib/site-monitor-queue";

async function checkAdminPrivilege(actorId?: number | string | null): Promise<boolean> {
  if (!actorId) return true; // Internal/admin session fallback when called from authenticated admin UI
  try {
    const rows: any[] = await queryDb(`SELECT role, permissions FROM users WHERE id = ? LIMIT 1`, [Number(actorId)]);
    if (!rows.length) return false;
    const role = String(rows[0].role || "").toLowerCase();
    let mods: string[] = [];
    try {
      const p = typeof rows[0].permissions === "string" ? JSON.parse(rows[0].permissions) : rows[0].permissions;
      if (Array.isArray(p?.modules)) mods = p.modules;
    } catch {}
    return role === "admin" || role === "super_admin" || mods.includes("*");
  } catch {
    return false;
  }
}

export async function GET(req: Request) {
  try {
    await ensureSiteMonitorTables();
    const { searchParams } = new URL(req.url);
    const pdfReportId = searchParams.get("pdfReportId");
    const pdfType = searchParams.get("type") || "health";

    if (pdfReportId) {
      const rows: any[] = await queryDb(
        `SELECT * FROM site_audit_reports WHERE id = ? LIMIT 1`,
        [Number(pdfReportId)]
      );
      if (rows.length === 0 || !rows[0].summary_json) {
        return NextResponse.json({ success: false, message: "Report not found" }, { status: 404 });
      }
      const report = JSON.parse(rows[0].summary_json);
      const pdfBuf =
        pdfType === "performance"
          ? generatePerformancePdfBuffer(report)
          : generateAuditPdfBuffer(report);

      return new NextResponse(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${report.siteName.replace(/[^a-zA-Z0-9_-]/g, "_")}-${pdfType}-report.pdf"`,
        },
      });
    }

    const sites: any[] = await queryDb(
      `SELECT * FROM monitored_websites ORDER BY is_own_site DESC, id DESC`
    );
    const reports: any[] = await queryDb(
      `SELECT id, site_id, site_name, base_url, total_pages, passed_pages, failed_pages, overall_score, mobile_score, seo_score, performance_score, all_ok, repair_attempted, repair_succeeded, created_at
       FROM site_audit_reports ORDER BY id DESC LIMIT 40`
    );

    // Email Queue & History with Filters
    const siteStatus = searchParams.get("siteStatus") || "";
    const frequency = searchParams.get("frequency") || "";
    const emailStatus = searchParams.get("emailStatus") || "";
    const dateFrom = searchParams.get("dateFrom") || "";
    const dateTo = searchParams.get("dateTo") || "";
    const clientSearch = String(searchParams.get("clientSearch") || "").trim().toLowerCase();

    const whereParts: string[] = ["1=1"];
    const params: any[] = [];
    if (siteStatus === "active") whereParts.push("w.is_active = 1");
    if (siteStatus === "inactive") whereParts.push("w.is_active = 0");
    if (["daily", "weekly", "monthly"].includes(frequency)) {
      whereParts.push("q.report_frequency = ?");
      params.push(frequency);
    }
    if (["pending", "sent", "failed", "cancelled", "postponed"].includes(emailStatus)) {
      whereParts.push("q.status = ?");
      params.push(emailStatus);
    }
    if (dateFrom) {
      whereParts.push("DATE(q.official_scheduled_at) >= ?");
      params.push(dateFrom);
    }
    if (dateTo) {
      whereParts.push("DATE(q.official_scheduled_at) <= ?");
      params.push(dateTo);
    }
    if (clientSearch) {
      whereParts.push("(LOWER(w.site_name) LIKE ? OR LOWER(COALESCE(w.client_name,'')) LIKE ? OR LOWER(q.recipient_email) LIKE ?)");
      params.push(`%${clientSearch}%`, `%${clientSearch}%`, `%${clientSearch}%`);
    }

    const queue: any[] = await queryDb(
      `SELECT q.*, w.site_name, w.client_name, w.base_url, w.is_active AS site_is_active
       FROM site_monitor_email_queue q
       LEFT JOIN monitored_websites w ON q.site_id = w.id
       WHERE ${whereParts.join(" AND ")}
       ORDER BY q.created_at DESC, q.id DESC
       LIMIT 100`,
      params
    );

    // 11 Dashboard KPIs
    const totalWebsites = sites.length;
    const activeWebsites = sites.filter((s) => Number(s.is_active) === 1).length;
    const inactiveWebsites = totalWebsites - activeWebsites;
    const healthyWebsites = sites.filter((s) => s.last_status === "ALL_OK").length;
    const issueWebsites = sites.filter((s) => s.last_status === "NEEDS_ATTENTION").length;
    const lastAuditCompleted = sites
      .map((s) => s.last_checked_at)
      .filter(Boolean)
      .sort()
      .reverse()[0] || null;

    const [[schedTodayRow]]: any = await queryDb(
      `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE DATE(official_scheduled_at) = CURDATE()`
    );
    const [[sentTodayRow]]: any = await queryDb(
      `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE status = 'sent' AND DATE(actual_sent_at) = CURDATE()`
    );
    const [[pendingRow]]: any = await queryDb(
      `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE status IN ('pending', 'postponed')`
    );
    const [[failedRow]]: any = await queryDb(
      `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE status = 'failed'`
    );
    const [[nextSchedRow]]: any = await queryDb(
      `SELECT randomized_send_at FROM site_monitor_email_queue WHERE status IN ('pending', 'postponed') ORDER BY randomized_send_at ASC LIMIT 1`
    );

    const rateSettings = await getSiteMonitorRateSettings();

    return NextResponse.json({
      success: true,
      sites,
      reports,
      queue,
      rateSettings,
      dashboard: {
        totalWebsites,
        activeWebsites,
        inactiveWebsites,
        healthyWebsites,
        issueWebsites,
        lastAuditCompleted,
        reportsScheduledToday: Number(schedTodayRow?.c || 0),
        emailsSentToday: Number(sentTodayRow?.c || 0),
        emailsPending: Number(pendingRow?.c || 0),
        emailsFailed: Number(failedRow?.c || 0),
        nextScheduledEmail: nextSchedRow?.randomized_send_at || null,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await ensureSiteMonitorTables();
    const body = await req.json();
    const { action, actorId, actorName } = body;

    const allowed = await checkAdminPrivilege(actorId);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Permission denied: Admin or Super Admin access required." },
        { status: 403 }
      );
    }

    if (action === "add_site") {
      const siteName = String(body.siteName || "").trim();
      let baseUrl = String(body.baseUrl || "").trim();
      const clientName = String(body.clientName || "").trim();
      const clientEmail = String(body.clientEmail || "").trim();
      const reportFrequency = ["daily", "weekly", "monthly"].includes(body.reportFrequency)
        ? body.reportFrequency
        : "daily";
      const reportWeekday = Math.min(6, Math.max(0, Number(body.reportWeekday ?? 1)));
      const reportMonthDay = Math.min(28, Math.max(1, Number(body.reportMonthDay ?? 1)));
      const reportSendTime = /^\d{2}:\d{2}$/.test(String(body.reportSendTime || ""))
        ? String(body.reportSendTime)
        : "23:15";
      const reportWindowMinutes = Math.min(240, Math.max(1, Number(body.reportWindowMinutes ?? 45)));
      const timezone = String(body.timezone || "Asia/Kolkata").trim();
      const isActive = body.isActive === false || body.isActive === 0 ? 0 : 1;

      if (!siteName || !baseUrl) {
        return NextResponse.json(
          { success: false, message: "Site Name and Website URL are required." },
          { status: 400 }
        );
      }
      if (!/^https?:\/\//i.test(baseUrl)) {
        baseUrl = `https://${baseUrl}`;
      }

      const res: any = await executeDb(
        `INSERT INTO monitored_websites
          (site_name, base_url, client_name, client_email, is_own_site, is_active,
           report_frequency, report_weekday, report_month_day, report_send_time, report_window_minutes, timezone)
         VALUES (?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?)`,
        [
          siteName,
          baseUrl.replace(/\/+$/, ""),
          clientName || siteName,
          clientEmail || "",
          isActive,
          reportFrequency,
          reportWeekday,
          reportMonthDay,
          reportSendTime,
          reportWindowMinutes,
          timezone,
        ]
      );

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "SITE_MONITOR_ADDED",
        module: "site_monitor",
        recordId: res.insertId,
        details: `Added website "${siteName}" (${reportFrequency} at ${reportSendTime} ${timezone})`,
      });

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: `Client website "${siteName}" added!`,
      });
    }

    if (action === "edit_site") {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ success: false, message: "id is required" }, { status: 400 });
      let baseUrl = String(body.baseUrl || "").trim();
      if (baseUrl && !/^https?:\/\//i.test(baseUrl)) baseUrl = `https://${baseUrl}`;

      const reportFrequency = ["daily", "weekly", "monthly"].includes(body.reportFrequency)
        ? body.reportFrequency
        : "daily";
      const reportWeekday = Math.min(6, Math.max(0, Number(body.reportWeekday ?? 1)));
      const reportMonthDay = Math.min(28, Math.max(1, Number(body.reportMonthDay ?? 1)));
      const reportSendTime = /^\d{2}:\d{2}$/.test(String(body.reportSendTime || ""))
        ? String(body.reportSendTime)
        : "23:15";
      const reportWindowMinutes = Math.min(240, Math.max(1, Number(body.reportWindowMinutes ?? 45)));
      const timezone = String(body.timezone || "Asia/Kolkata").trim();
      const isActive = body.isActive === false || body.isActive === 0 ? 0 : 1;

      await executeDb(
        `UPDATE monitored_websites
         SET site_name = ?, base_url = ?, client_name = ?, client_email = ?, is_active = ?,
             report_frequency = ?, report_weekday = ?, report_month_day = ?,
             report_send_time = ?, report_window_minutes = ?, timezone = ?
         WHERE id = ?`,
        [
          String(body.siteName || "").trim(),
          baseUrl.replace(/\/+$/, ""),
          String(body.clientName || "").trim(),
          String(body.clientEmail || "").trim(),
          isActive,
          reportFrequency,
          reportWeekday,
          reportMonthDay,
          reportSendTime,
          reportWindowMinutes,
          timezone,
          id,
        ]
      );

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "SITE_MONITOR_UPDATED",
        module: "site_monitor",
        recordId: id,
        details: `Updated website #${id} schedule (${reportFrequency} at ${reportSendTime} ${timezone})`,
      });

      return NextResponse.json({ success: true, message: "Website monitoring settings updated." });
    }

    if (action === "toggle_active") {
      const id = Number(body.id);
      const isActive = body.isActive ? 1 : 0;
      await executeDb(`UPDATE monitored_websites SET is_active = ? WHERE id = ?`, [isActive, id]);
      if (!isActive) {
        await executeDb(
          `UPDATE site_monitor_email_queue SET status = 'cancelled', error_message = 'Website deactivated' WHERE site_id = ? AND status IN ('pending','postponed')`,
          [id]
        );
      }
      return NextResponse.json({
        success: true,
        message: isActive ? "Website monitoring activated." : "Website monitoring deactivated (pending emails cancelled).",
      });
    }

    if (action === "delete_site") {
      const id = Number(body.id);
      await executeDb(`DELETE FROM monitored_websites WHERE id = ? AND is_own_site = 0`, [id]);
      return NextResponse.json({ success: true, message: "Client website removed." });
    }

    if (action === "run_audit_only") {
      const siteId = body.siteId ? Number(body.siteId) : undefined;
      const result = await runScheduled11PmAudits({
        siteId,
        defaultRecipient: String(body.recipientEmail || "vagheladevr@gmail.com").trim(),
      });
      return NextResponse.json({
        ...result,
        message: `Audited ${result.auditedCount} website(s) & scheduled ${result.queuedCount} email(s) into the controlled delivery queue.`,
      });
    }

    if (action === "run_audit") {
      const siteId = body.siteId ? Number(body.siteId) : undefined;
      const recipientEmail = String(body.recipientEmail || "vagheladevr@gmail.com").trim();
      const result = await runDailySiteMonitorJob({ siteId, recipientEmail });
      return NextResponse.json({
        success: true,
        reports: result.reports,
        message: `Audited ${result.reports.length} website(s) and emailed PDF reports to ${recipientEmail}.`,
      });
    }

    if (action === "process_queue") {
      const res = await processSiteMonitorEmailQueue();
      return NextResponse.json(res);
    }

    if (action === "cancel_queue_item") {
      const queueId = Number(body.queueId);
      await executeDb(
        `UPDATE site_monitor_email_queue SET status = 'cancelled', error_message = 'Cancelled by Admin' WHERE id = ? AND status IN ('pending','postponed')`,
        [queueId]
      );
      return NextResponse.json({ success: true, message: "Scheduled email cancelled." });
    }

    if (action === "resend_report") {
      const res = await manualResendSiteReport({
        queueId: body.queueId ? Number(body.queueId) : undefined,
        siteId: body.siteId ? Number(body.siteId) : undefined,
        confirmResend: Boolean(body.confirmResend),
        actorName: actorName || "Admin",
      });
      return NextResponse.json(res);
    }

    if (action === "save_rate_settings") {
      const pairs: Record<string, string> = {
        site_monitor_daily_email_limit: String(Math.max(1, Number(body.dailyLimit || 400))),
        site_monitor_hourly_email_limit: String(Math.max(1, Number(body.hourlyLimit || 50))),
        site_monitor_min_interval_sec: String(Math.max(10, Number(body.minIntervalSec || 90))),
      };
      for (const [k, v] of Object.entries(pairs)) {
        await executeDb(
          `INSERT INTO system_settings (setting_key, setting_value) VALUES (?, ?)
           ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
          [k, v]
        );
      }
      return NextResponse.json({ success: true, message: "Gmail/SMTP queue rate limits saved." });
    }

    return NextResponse.json({ success: false, message: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
