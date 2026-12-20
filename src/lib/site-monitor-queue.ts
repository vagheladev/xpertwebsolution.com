import { executeDb, queryDb, logAudit } from "@/lib/db";
import { sendMailWithFailover } from "@/lib/mailer";
import {
  ensureSiteMonitorTables,
  auditAndSaveWebsite,
  buildSiteMonitorEmailPayload,
} from "@/lib/site-monitor";

function getZonedParts(date: Date, timeZone: string) {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      weekday: "short",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
    const wkMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const hour = get("hour") === "24" ? "00" : get("hour");
    return {
      year: Number(get("year")),
      month: Number(get("month")),
      day: Number(get("day")),
      hour: Number(hour),
      minute: Number(get("minute")),
      weekday: wkMap[get("weekday")] ?? date.getDay(),
      dateStr: `${get("year")}-${get("month")}-${get("day")}`,
    };
  } catch {
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
      hour: date.getHours(),
      minute: date.getMinutes(),
      weekday: date.getDay(),
      dateStr: date.toISOString().slice(0, 10),
    };
  }
}

export function getPeriodKey(freq: "daily" | "weekly" | "monthly", timeZone: string, now = new Date()): string {
  const p = getZonedParts(now, timeZone);
  if (freq === "monthly") {
    return `${p.year}-${String(p.month).padStart(2, "0")}`;
  }
  if (freq === "weekly") {
    const d = new Date(Date.UTC(p.year, p.month - 1, p.day));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
  }
  return p.dateStr;
}

export function isSiteDueToday(site: any, now = new Date()): boolean {
  if (!site.is_active) return false;
  const tz = site.timezone || "Asia/Kolkata";
  const p = getZonedParts(now, tz);
  const freq = String(site.report_frequency || "daily").toLowerCase();
  if (freq === "weekly") {
    return p.weekday === Number(site.report_weekday ?? 1);
  }
  if (freq === "monthly") {
    return p.day === Math.min(28, Math.max(1, Number(site.report_month_day ?? 1)));
  }
  return true;
}

// Convert zoned date + HH:MM to UTC Date (supports Asia/Kolkata +05:30 accurately and falls back cleanly)
function buildScheduledDateInZone(dateStr: string, hhmm: string, timeZone: string): Date {
  const [hh, mm] = (hhmm || "23:15").split(":").map((n) => Number(n) || 0);
  const cleanHH = String(Math.min(23, Math.max(0, hh))).padStart(2, "0");
  const cleanMM = String(Math.min(59, Math.max(0, mm))).padStart(2, "0");
  if (timeZone === "Asia/Kolkata") {
    return new Date(`${dateStr}T${cleanHH}:${cleanMM}:00+05:30`);
  }
  const naive = new Date(`${dateStr}T${cleanHH}:${cleanMM}:00Z`);
  return isNaN(naive.getTime()) ? new Date() : naive;
}

export function computeNextUpcomingDate(
  officialDate: Date,
  freq: "daily" | "weekly" | "monthly"
): Date {
  const next = new Date(officialDate.getTime());
  if (freq === "weekly") {
    next.setDate(next.getDate() + 7);
  } else if (freq === "monthly") {
    next.setMonth(next.getMonth() + 1);
  } else {
    next.setDate(next.getDate() + 1);
  }
  return next;
}

export async function getSiteMonitorRateSettings(): Promise<{
  dailyLimit: number;
  hourlyLimit: number;
  minIntervalSec: number;
}> {
  const rows: any[] = await queryDb(
    `SELECT setting_key, setting_value FROM system_settings
     WHERE setting_key IN ('site_monitor_daily_email_limit', 'site_monitor_hourly_email_limit', 'site_monitor_min_interval_sec')`
  );
  const map: Record<string, string> = {};
  for (const r of rows) map[r.setting_key] = r.setting_value || "";
  return {
    dailyLimit: Math.max(1, Number(map.site_monitor_daily_email_limit || 400)),
    hourlyLimit: Math.max(1, Number(map.site_monitor_hourly_email_limit || 50)),
    minIntervalSec: Math.max(10, Number(map.site_monitor_min_interval_sec || 90)),
  };
}

// ============================================================================
// 1. 11:00 PM AUDIT + QUEUE SCHEDULING (SEPARATE FROM EMAIL DELIVERY)
// ============================================================================

export async function runScheduled11PmAudits(options?: {
  siteId?: number;
  defaultRecipient?: string;
}): Promise<{
  success: boolean;
  auditedCount: number;
  queuedCount: number;
  reports: any[];
}> {
  await ensureSiteMonitorTables();
  const sites: any[] = options?.siteId
    ? await queryDb(`SELECT * FROM monitored_websites WHERE id = ? LIMIT 1`, [options.siteId])
    : await queryDb(`SELECT * FROM monitored_websites WHERE is_active = 1 ORDER BY is_own_site DESC, id ASC`);

  const rate = await getSiteMonitorRateSettings();
  const now = new Date();
  const reports: any[] = [];
  let queuedCount = 0;
  let slotOffsetSeconds = 0;

  for (const site of sites) {
    const { report, reportId } = await auditAndSaveWebsite(site);
    reports.push({ siteId: site.id, siteName: site.site_name, reportId, allOk: report.allOk, score: report.overallHealthScore });

    // Inactive websites must NEVER receive automated reports
    if (!site.is_active) continue;
    if (!isSiteDueToday(site, now)) continue;

    const tz = site.timezone || "Asia/Kolkata";
    const freq = (site.report_frequency || "daily") as "daily" | "weekly" | "monthly";
    const periodKey = getPeriodKey(freq, tz, now);
    const p = getZonedParts(now, tz);
    const officialAt = buildScheduledDateInZone(p.dateStr, site.report_send_time || "23:15", tz);
    const windowMins = Math.max(1, Number(site.report_window_minutes || 45));

    // Randomized delivery slot inside permitted window + spaced by minIntervalSec
    const randomDelaySec = Math.floor(Math.random() * (windowMins * 60));
    const totalOffsetSec = Math.max(slotOffsetSeconds, randomDelaySec);
    const randomizedAt = new Date(officialAt.getTime() + totalOffsetSec * 1000);
    slotOffsetSeconds += rate.minIntervalSec;

    const nextUpcomingAt = computeNextUpcomingDate(officialAt, freq);
    const recipient = String(site.client_email || options?.defaultRecipient || "vagheladevr@gmail.com").trim();
    if (!recipient) continue;

    // Fetch previous sent/scheduled info for Advance & Reverse Time Tracking
    const prevRows: any[] = await queryDb(
      `SELECT official_scheduled_at, actual_sent_at FROM site_monitor_email_queue
       WHERE site_id = ? AND status = 'sent' ORDER BY actual_sent_at DESC LIMIT 1`,
      [site.id]
    );
    const prevScheduled = prevRows[0]?.official_scheduled_at || site.previous_scheduled_email_at || null;
    const prevSent = prevRows[0]?.actual_sent_at || site.last_report_sent_at || null;

    const ins: any = await executeDb(
      `INSERT IGNORE INTO site_monitor_email_queue
        (site_id, audit_report_id, recipient_email, report_frequency, report_period_key, auto_flag,
         email_scheduled, email_sent, status, official_scheduled_at, randomized_send_at,
         previous_scheduled_at, previous_sent_at, next_upcoming_at)
       VALUES (?, ?, ?, ?, ?, 1, 1, 0, 'pending', ?, ?, ?, ?, ?)`,
      [
        site.id,
        reportId,
        recipient,
        freq,
        periodKey,
        officialAt,
        randomizedAt,
        prevScheduled,
        prevSent,
        nextUpcomingAt,
      ]
    );

    if (ins.affectedRows > 0) {
      queuedCount++;
      await executeDb(
        `UPDATE monitored_websites
         SET previous_scheduled_email_at = next_scheduled_email_at,
             next_scheduled_email_at = ?
         WHERE id = ?`,
        [randomizedAt, site.id]
      );
    }
  }

  await logAudit({
    action: "SITE_MONITOR_11PM_AUDIT",
    module: "site_monitor",
    details: `Audited ${reports.length} site(s), queued ${queuedCount} report email(s) into controlled delivery queue.`,
  });

  return { success: true, auditedCount: reports.length, queuedCount, reports };
}

// ============================================================================
// 2. CONTROLLED EMAIL QUEUE DISPATCHER (GMAIL LIMITS, INTERVALS, RETRIES)
// ============================================================================

export async function processSiteMonitorEmailQueue(): Promise<{
  success: boolean;
  sentCount: number;
  postponedCount: number;
  failedCount: number;
  skippedReason?: string;
}> {
  await ensureSiteMonitorTables();
  const rate = await getSiteMonitorRateSettings();

  // Check daily & hourly Gmail/SMTP quotas
  const [[dailyRow]]: any = await queryDb(
    `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE status = 'sent' AND DATE(actual_sent_at) = CURDATE()`
  );
  const [[hourlyRow]]: any = await queryDb(
    `SELECT COUNT(*) AS c FROM site_monitor_email_queue WHERE status = 'sent' AND actual_sent_at >= DATE_SUB(NOW(), INTERVAL 1 HOUR)`
  );
  const [[lastSentRow]]: any = await queryDb(
    `SELECT actual_sent_at FROM site_monitor_email_queue WHERE status = 'sent' ORDER BY actual_sent_at DESC LIMIT 1`
  );

  const sentToday = Number(dailyRow?.c || 0);
  const sentLastHour = Number(hourlyRow?.c || 0);

  if (sentToday >= rate.dailyLimit || sentLastHour >= rate.hourlyLimit) {
    const postponeRes: any = await executeDb(
      `UPDATE site_monitor_email_queue
       SET status = 'postponed',
           randomized_send_at = DATE_ADD(NOW(), INTERVAL 65 MINUTE),
           error_message = ?
       WHERE status IN ('pending', 'postponed') AND randomized_send_at <= NOW()`,
      [`Postponed: Gmail/SMTP rate limit reached (${sentToday}/${rate.dailyLimit} daily, ${sentLastHour}/${rate.hourlyLimit} hourly)`]
    );
    return {
      success: true,
      sentCount: 0,
      postponedCount: Number(postponeRes.affectedRows || 0),
      failedCount: 0,
      skippedReason: "Rate limit reached; postponed remaining items to next window.",
    };
  }

  // Enforce minimum interval between sends
  if (lastSentRow?.actual_sent_at) {
    const elapsedSec = (Date.now() - new Date(lastSentRow.actual_sent_at).getTime()) / 1000;
    if (elapsedSec < rate.minIntervalSec) {
      return {
        success: true,
        sentCount: 0,
        postponedCount: 0,
        failedCount: 0,
        skippedReason: `Minimum interval active (${Math.ceil(rate.minIntervalSec - elapsedSec)}s remaining).`,
      };
    }
  }

  const dueItems: any[] = await queryDb(
    `SELECT q.*, w.is_active, w.site_name
     FROM site_monitor_email_queue q
     INNER JOIN monitored_websites w ON q.site_id = w.id
     WHERE q.status IN ('pending', 'postponed')
       AND q.randomized_send_at <= NOW()
     ORDER BY q.randomized_send_at ASC
     LIMIT 3`
  );

  let sentCount = 0;
  let postponedCount = 0;
  let failedCount = 0;

  for (const item of dueItems) {
    if (!item.is_active) {
      await executeDb(
        `UPDATE site_monitor_email_queue SET status = 'cancelled', error_message = 'Website deactivated' WHERE id = ?`,
        [item.id]
      );
      continue;
    }

    // Re-check quota inside loop
    if (sentToday + sentCount >= rate.dailyLimit || sentLastHour + sentCount >= rate.hourlyLimit) {
      await executeDb(
        `UPDATE site_monitor_email_queue
         SET status = 'postponed', randomized_send_at = DATE_ADD(NOW(), INTERVAL 65 MINUTE)
         WHERE id = ?`,
        [item.id]
      );
      postponedCount++;
      continue;
    }

    try {
      const reportRows: any[] = await queryDb(
        `SELECT * FROM site_audit_reports WHERE id = ? LIMIT 1`,
        [item.audit_report_id]
      );
      if (!reportRows.length || !reportRows[0].summary_json) {
        throw new Error("Audit report payload not found.");
      }
      const report = JSON.parse(reportRows[0].summary_json);
      const payload = buildSiteMonitorEmailPayload(report);

      await sendMailWithFailover({
        fromName: `Xpert Web Solution Site Monitor`,
        to: item.recipient_email,
        subject: payload.subject,
        html: payload.html,
        attachments: payload.attachments,
      });

      const actualSent = new Date();
      const officialAt = new Date(item.official_scheduled_at);
      const diffSec = Math.round((actualSent.getTime() - officialAt.getTime()) / 1000);

      await executeDb(
        `UPDATE site_monitor_email_queue
         SET status = 'sent',
             email_sent = 1,
             actual_sent_at = NOW(),
             time_diff_seconds = ?,
             error_message = NULL
         WHERE id = ?`,
        [diffSec, item.id]
      );

      await executeDb(
        `UPDATE monitored_websites SET last_report_sent_at = NOW() WHERE id = ?`,
        [item.site_id]
      );

      sentCount++;
      // Space out multiple sends within one tick
      if (dueItems.length > 1) {
        await new Promise((r) => setTimeout(r, Math.min(5000, rate.minIntervalSec * 1000)));
      }
    } catch (err: any) {
      const nextRetry = Number(item.retry_count || 0) + 1;
      const errMsg = err?.message || "SMTP delivery failed";
      if (nextRetry >= 3) {
        await executeDb(
          `UPDATE site_monitor_email_queue
           SET status = 'failed', retry_count = ?, error_message = ?
           WHERE id = ?`,
          [nextRetry, errMsg, item.id]
        );
        failedCount++;
      } else {
        await executeDb(
          `UPDATE site_monitor_email_queue
           SET status = 'postponed', retry_count = ?, randomized_send_at = DATE_ADD(NOW(), INTERVAL 5 MINUTE), error_message = ?
           WHERE id = ?`,
          [nextRetry, errMsg, item.id]
        );
        postponedCount++;
      }
    }
  }

  return { success: true, sentCount, postponedCount, failedCount };
}

// ============================================================================
// 3. DUPLICATE PREVENTION & EXPLICIT MANUAL RESEND
// ============================================================================

export async function manualResendSiteReport(params: {
  queueId?: number;
  siteId?: number;
  confirmResend?: boolean;
  actorName?: string;
}): Promise<{
  success: boolean;
  requiresConfirmation?: boolean;
  message: string;
}> {
  await ensureSiteMonitorTables();

  let siteId = Number(params.siteId || 0);
  let recipient = "";
  let periodKey = "";
  let freq: "daily" | "weekly" | "monthly" = "daily";
  let auditReportId = 0;

  if (params.queueId) {
    const qRows: any[] = await queryDb(`SELECT * FROM site_monitor_email_queue WHERE id = ? LIMIT 1`, [params.queueId]);
    if (!qRows.length) return { success: false, message: "Queue record not found." };
    const q = qRows[0];
    siteId = Number(q.site_id);
    recipient = q.recipient_email;
    periodKey = q.report_period_key;
    freq = q.report_frequency;
    auditReportId = Number(q.audit_report_id || 0);
  } else if (siteId) {
    const sRows: any[] = await queryDb(`SELECT * FROM monitored_websites WHERE id = ? LIMIT 1`, [siteId]);
    if (!sRows.length) return { success: false, message: "Website not found." };
    const s = sRows[0];
    recipient = String(s.client_email || "vagheladevr@gmail.com").trim();
    freq = (s.report_frequency || "daily") as any;
    periodKey = getPeriodKey(freq, s.timezone || "Asia/Kolkata");
  } else {
    return { success: false, message: "queueId or siteId is required." };
  }

  // Check if already sent for this website + recipient + period
  const alreadySentRows: any[] = await queryDb(
    `SELECT id, actual_sent_at FROM site_monitor_email_queue
     WHERE site_id = ? AND recipient_email = ? AND report_period_key = ? AND status = 'sent'
     ORDER BY actual_sent_at DESC LIMIT 1`,
    [siteId, recipient, periodKey]
  );

  if (alreadySentRows.length > 0 && params.confirmResend !== true) {
    return {
      success: false,
      requiresConfirmation: true,
      message: "This report has already been sent to the configured email address. Do you want to send it again?",
    };
  }

  // Load or generate audit report
  if (!auditReportId) {
    const repRows: any[] = await queryDb(
      `SELECT id FROM site_audit_reports WHERE site_id = ? ORDER BY id DESC LIMIT 1`,
      [siteId]
    );
    if (repRows.length) {
      auditReportId = Number(repRows[0].id);
    } else {
      const sRows: any[] = await queryDb(`SELECT * FROM monitored_websites WHERE id = ? LIMIT 1`, [siteId]);
      const audited = await auditAndSaveWebsite(sRows[0]);
      auditReportId = audited.reportId;
    }
  }

  const repDataRows: any[] = await queryDb(`SELECT * FROM site_audit_reports WHERE id = ? LIMIT 1`, [auditReportId]);
  if (!repDataRows.length || !repDataRows[0].summary_json) {
    return { success: false, message: "No audit report data available to send." };
  }

  const report = JSON.parse(repDataRows[0].summary_json);
  const payload = buildSiteMonitorEmailPayload(report);

  await sendMailWithFailover({
    fromName: `Xpert Web Solution Site Monitor`,
    to: recipient,
    subject: `[Manual Resend] ${payload.subject}`,
    html: payload.html,
    attachments: payload.attachments,
  });

  await executeDb(
    `INSERT INTO site_monitor_email_queue
      (site_id, audit_report_id, recipient_email, report_frequency, report_period_key, auto_flag,
       email_scheduled, email_sent, status, official_scheduled_at, randomized_send_at,
       previous_sent_at, actual_sent_at, time_diff_seconds, is_manual_resend)
     VALUES (?, ?, ?, ?, ?, NULL, 0, 1, 'sent', NOW(), NOW(), ?, NOW(), 0, 1)`,
    [siteId, auditReportId, recipient, freq, periodKey, alreadySentRows[0]?.actual_sent_at || null]
  );

  await executeDb(`UPDATE monitored_websites SET last_report_sent_at = NOW() WHERE id = ?`, [siteId]);

  await logAudit({
    userName: params.actorName || "Admin",
    action: "SITE_MONITOR_MANUAL_RESEND",
    module: "site_monitor",
    recordId: siteId,
    details: `Manually resent report for ${report.siteName} (${periodKey}) to ${recipient}`,
  });

  return { success: true, message: `Report sent to ${recipient}.` };
}
