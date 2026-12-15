import { queryDb, executeDb, logAudit } from "@/lib/db";
import { buildBrandedEmailTemplate, sendMailWithFailover } from "@/lib/mailer";
import { createSystemNotification } from "@/lib/notifications";
import { COMPANY_INFO } from "@/data/company";
import { ensureOccasionsSchema } from "@/lib/occasions/schema";

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

export function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getDateInTimeZone(date: Date = new Date(), timeZone = "Asia/Kolkata") {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "00";
    const year = Number(get("year"));
    const month = Number(get("month"));
    const day = Number(get("day"));
    const hour = get("hour") === "24" ? "00" : get("hour");
    const minute = get("minute");
    const dateStr = `${get("year")}-${get("month")}-${get("day")}`;
    return { dateStr, year, month, day, hour, minute, hhmm: `${hour}:${minute}` };
  } catch {
    const iso = date.toISOString();
    return {
      dateStr: iso.slice(0, 10),
      year: date.getUTCFullYear(),
      month: date.getUTCMonth() + 1,
      day: date.getUTCDate(),
      hour: iso.slice(11, 13),
      minute: iso.slice(14, 16),
      hhmm: iso.slice(11, 16),
    };
  }
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getMappedDateForYear(
  month: number,
  day: number,
  targetYear: number,
  feb29Policy: "feb28" | "mar1" = "feb28"
): string {
  if (month === 2 && day === 29 && !isLeapYear(targetYear)) {
    return feb29Policy === "mar1" ? `${targetYear}-03-01` : `${targetYear}-02-28`;
  }
  return `${targetYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const [fy, fm, fd] = fromDateStr.split("-").map(Number);
  const [ty, tm, td] = toDateStr.split("-").map(Number);
  const a = Date.UTC(fy, fm - 1, fd);
  const b = Date.UTC(ty, tm - 1, td);
  return Math.round((b - a) / 86400000);
}

export function getNextOccurrence(
  storedDateStr: string,
  recurrenceType: "annual" | "one_time" | string,
  todayStr: string,
  feb29Policy: "feb28" | "mar1" = "feb28"
): { nextDate: string; daysRemaining: number; isPastOneTime: boolean } {
  const clean = String(storedDateStr).slice(0, 10);
  if (recurrenceType === "one_time") {
    const d = diffDays(todayStr, clean);
    return { nextDate: clean, daysRemaining: d, isPastOneTime: d < 0 };
  }
  const [, mStr, dStr] = clean.split("-");
  const m = Number(mStr) || 1;
  const d = Number(dStr) || 1;
  const todayYear = Number(todayStr.slice(0, 4));
  let candidate = getMappedDateForYear(m, d, todayYear, feb29Policy);
  if (candidate < todayStr) {
    candidate = getMappedDateForYear(m, d, todayYear + 1, feb29Policy);
  }
  return {
    nextDate: candidate,
    daysRemaining: diffDays(todayStr, candidate),
    isPastOneTime: false,
  };
}

export function renderOccasionTemplate(
  subjectTpl: string,
  bodyHtmlTpl: string,
  vars: {
    personName: string;
    eventName: string;
    eventDate: string;
    companyName?: string;
    currentYear?: number;
  }
) {
  const company = vars.companyName || COMPANY_INFO.name;
  const year = String(vars.currentYear || new Date().getFullYear());
  const replaceTokens = (txt: string, escapeVals: boolean) => {
    const v = (s: string) => (escapeVals ? escapeHtml(s) : s);
    return String(txt || "")
      .replace(/\{\{\s*person_name\s*\}\}/gi, v(vars.personName))
      .replace(/\{\{\s*event_name\s*\}\}/gi, v(vars.eventName))
      .replace(/\{\{\s*event_date\s*\}\}/gi, v(vars.eventDate))
      .replace(/\{\{\s*company_name\s*\}\}/gi, v(company))
      .replace(/\{\{\s*current_year\s*\}\}/gi, v(year));
  };

  const subject = replaceTokens(subjectTpl, false);
  const innerHtml = replaceTokens(bodyHtmlTpl, true);
  const fullHtml = buildBrandedEmailTemplate({
    title: vars.eventName,
    subtitle: `${vars.personName} • ${vars.eventDate}`,
    badgeText: "Warm Greetings",
    bodyHtml: innerHtml,
  });

  return { subject, innerHtml, fullHtml };
}

export async function getOccasionSettings() {
  await ensureOccasionsSchema();
  const rows: any[] = await queryDb(`SELECT * FROM occasion_settings WHERE id = 1`);
  return rows[0] || {
    id: 1,
    personal_master_enabled: 1,
    personal_scheduler_enabled: 1,
    send_time: "00:00",
    timezone: "Asia/Kolkata",
    feb29_policy: "feb28",
    birthday_enabled: 1,
    wedding_anniversary_enabled: 1,
    work_anniversary_enabled: 1,
    other_personal_event_enabled: 1,
    festival_campaign_enabled: 1,
    approval_required: 1,
    approval_reminder_enabled: 1,
    preferred_festival_time: "09:00",
    calendar_language: "both",
    panchang_location: "Vadodara, Gujarat, India",
    panchang_lat: 22.3072,
    panchang_lon: 73.1812,
    reminder_timings_json: "[0,1,3,7]",
    admin_reminder_emails: "",
  };
}

export async function resolveCampaignAudience(
  audienceType: string,
  customPayload?: { contactIds?: number[]; customEmails?: string[] }
) {
  await ensureOccasionsSchema();
  const allContacts: any[] = await queryDb(`SELECT * FROM occasion_contacts ORDER BY full_name ASC`);

  const seenEmails = new Set<string>();
  const eligible: Array<{ contact_id: number | null; full_name: string; email: string; category: string }> = [];
  const excluded: Array<{ full_name: string; email: string; reason: string }> = [];

  const matchesAudience = (c: any) => {
    if (audienceType === "all_active") return true;
    if (audienceType === "customers") return c.category === "customer";
    if (audienceType === "leads") return c.category === "lead";
    if (audienceType === "business") return c.category === "business";
    if (audienceType === "employees") return c.category === "employee";
    if (audienceType === "selected_contacts") {
      return Array.isArray(customPayload?.contactIds) && customPayload!.contactIds.includes(c.id);
    }
    return false;
  };

  if (audienceType === "custom_list" && Array.isArray(customPayload?.customEmails)) {
    for (const raw of customPayload.customEmails) {
      const email = String(raw || "").trim().toLowerCase();
      if (!email) continue;
      if (!isValidEmail(email)) {
        excluded.push({ full_name: email, email, reason: "Invalid email format" });
        continue;
      }
      if (seenEmails.has(email)) {
        excluded.push({ full_name: email, email, reason: "Duplicate email" });
        continue;
      }
      seenEmails.add(email);
      eligible.push({ contact_id: null, full_name: email.split("@")[0], email, category: "custom" });
    }
    return { eligible, excluded, eligibleCount: eligible.length, excludedCount: excluded.length };
  }

  for (const c of allContacts) {
    if (!matchesAudience(c)) continue;
    const email = String(c.email || "").trim().toLowerCase();
    if (c.status !== "active") {
      excluded.push({ full_name: c.full_name, email, reason: "Inactive contact" });
      continue;
    }
    if (c.unsubscribed || !c.email_consent) {
      excluded.push({ full_name: c.full_name, email, reason: "Unsubscribed / No consent" });
      continue;
    }
    if (!isValidEmail(email)) {
      excluded.push({ full_name: c.full_name, email, reason: "Invalid email" });
      continue;
    }
    if (seenEmails.has(email)) {
      excluded.push({ full_name: c.full_name, email, reason: "Duplicate email" });
      continue;
    }
    seenEmails.add(email);
    eligible.push({ contact_id: c.id, full_name: c.full_name, email, category: c.category });
  }

  return { eligible, excluded, eligibleCount: eligible.length, excludedCount: excluded.length };
}

export async function runPersonalOccasionAutomation(options?: { forceDate?: string; manualTrigger?: boolean }) {
  const settings = await getOccasionSettings();
  if (!settings.personal_master_enabled) {
    return { success: true, skipped: true, reason: "Master personal automation is OFF", sentCount: 0, failedCount: 0 };
  }
  if (!options?.manualTrigger && !settings.personal_scheduler_enabled) {
    return { success: true, skipped: true, reason: "Personal scheduler is OFF", sentCount: 0, failedCount: 0 };
  }

  const tz = settings.timezone || "Asia/Kolkata";
  const todayInfo = getDateInTimeZone(new Date(), tz);
  const todayStr = options?.forceDate || todayInfo.dateStr;
  const feb29Policy: "feb28" | "mar1" = settings.feb29_policy === "mar1" ? "mar1" : "feb28";

  const events: any[] = await queryDb(
    `SELECT e.*, c.full_name, c.email, c.status AS contact_status, c.email_consent, c.unsubscribed
     FROM occasion_contact_events e
     INNER JOIN occasion_contacts c ON c.id = e.contact_id
     WHERE e.status = 'active' AND e.email_enabled = 1
       AND c.status = 'active' AND c.email_consent = 1 AND c.unsubscribed = 0`
  );

  const templates: any[] = await queryDb(`SELECT * FROM occasion_templates WHERE status = 'active'`);
  const categoryEnabled = (cat: string) => {
    if (cat === "birthday") return Boolean(settings.birthday_enabled);
    if (cat === "wedding_anniversary") return Boolean(settings.wedding_anniversary_enabled);
    if (cat === "work_anniversary") return Boolean(settings.work_anniversary_enabled);
    return Boolean(settings.other_personal_event_enabled);
  };

  let sentCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  for (const ev of events) {
    if (!categoryEnabled(ev.event_type)) {
      skippedCount++;
      continue;
    }
    const email = String(ev.email || "").trim().toLowerCase();
    if (!isValidEmail(email)) {
      skippedCount++;
      continue;
    }

    const storedDate = typeof ev.event_date === "string"
      ? ev.event_date.slice(0, 10)
      : new Date(ev.event_date).toISOString().slice(0, 10);

    const occ = getNextOccurrence(storedDate, ev.recurrence_type, todayStr, feb29Policy);
    if (occ.daysRemaining !== 0) continue;

    const occurrenceKey = `personal:${ev.id}:${todayStr}`;
    const existingLog: any[] = await queryDb(
      `SELECT id, status FROM occasion_email_logs WHERE occurrence_key = ? LIMIT 1`,
      [occurrenceKey]
    );
    if (existingLog.length > 0 && existingLog[0].status === "sent") {
      skippedCount++;
      continue;
    }

    const tpl =
      templates.find((t) => t.id === ev.template_id) ||
      templates.find((t) => t.category === ev.event_type && t.is_default === 1) ||
      templates.find((t) => t.category === ev.event_type) ||
      templates[0];

    const formattedDate = new Date(`${todayStr}T00:00:00Z`).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });

    const rendered = renderOccasionTemplate(
      tpl?.subject || `Warm Wishes on {{event_name}}, {{person_name}}!`,
      tpl?.body_html || `<p>Dear {{person_name}}, wishing you a wonderful {{event_name}}!</p>`,
      {
        personName: ev.full_name,
        eventName: ev.event_name || ev.event_type,
        eventDate: formattedDate,
        companyName: COMPANY_INFO.name,
        currentYear: Number(todayStr.slice(0, 4)),
      }
    );

    try {
      const mailRes = await sendMailWithFailover({
        fromName: COMPANY_INFO.name,
        to: email,
        subject: rendered.subject,
        html: rendered.fullHtml,
      });

      await executeDb(
        `INSERT INTO occasion_email_logs
          (contact_id, event_id, template_id, occurrence_key, recipient_email, recipient_name, event_name, event_type, event_date, subject, email_content, provider_message_id, sent_at, status, retry_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), 'sent', 0)
         ON DUPLICATE KEY UPDATE
           status = 'sent', sent_at = NOW(), provider_message_id = VALUES(provider_message_id), error_message = NULL`,
        [
          ev.contact_id,
          ev.id,
          tpl?.id || null,
          occurrenceKey,
          email,
          ev.full_name,
          ev.event_name,
          ev.event_type,
          todayStr,
          rendered.subject,
          rendered.innerHtml,
          mailRes.messageId || null,
        ]
      );
      sentCount++;
    } catch (err: any) {
      await executeDb(
        `INSERT INTO occasion_email_logs
          (contact_id, event_id, template_id, occurrence_key, recipient_email, recipient_name, event_name, event_type, event_date, subject, email_content, status, error_message, retry_count)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'failed', ?, 1)
         ON DUPLICATE KEY UPDATE
           status = 'failed', error_message = VALUES(error_message), retry_count = retry_count + 1`,
        [
          ev.contact_id,
          ev.id,
          tpl?.id || null,
          occurrenceKey,
          email,
          ev.full_name,
          ev.event_name,
          ev.event_type,
          todayStr,
          rendered.subject,
          rendered.innerHtml,
          err.message || "SMTP send error",
        ]
      );
      failedCount++;
    }
  }

  if (sentCount > 0 || failedCount > 0) {
    await logAudit({
      action: "PERSONAL_OCCASION_AUTOMATION_RUN",
      module: "occasions",
      details: `Processed ${todayStr}: ${sentCount} sent, ${failedCount} failed, ${skippedCount} skipped.`,
    });
  }

  return { success: true, date: todayStr, sentCount, failedCount, skippedCount };
}

export async function executeApprovedFestivalCampaign(campaignId: number, actorName = "Admin") {
  await ensureOccasionsSchema();
  const rows: any[] = await queryDb(`SELECT * FROM occasion_campaigns WHERE id = ? LIMIT 1`, [campaignId]);
  if (rows.length === 0) throw new Error("Campaign not found");
  const camp = rows[0];

  // MANDATORY APPROVAL GUARD
  if (camp.approval_status !== "approved") {
    throw new Error("Festival campaign cannot be sent without explicit admin approval.");
  }
  if (camp.sending_status === "cancelled" || camp.approval_status === "cancelled" || camp.approval_status === "rejected") {
    throw new Error("Campaign is cancelled or rejected.");
  }

  await executeDb(`UPDATE occasion_campaigns SET sending_status = 'sending' WHERE id = ?`, [campaignId]);

  const recipients: any[] = await queryDb(
    `SELECT * FROM occasion_campaign_recipients WHERE campaign_id = ? AND delivery_status != 'sent'`,
    [campaignId]
  );

  let sent = 0;
  let failed = 0;
  const festivalRows: any[] = camp.festival_id
    ? await queryDb(`SELECT * FROM occasion_festivals WHERE id = ? LIMIT 1`, [camp.festival_id])
    : [];
  const fest = festivalRows[0];
  const eventName = fest?.event_name || camp.campaign_name;
  const eventDate = fest?.event_date ? String(fest.event_date).slice(0, 10) : new Date().toISOString().slice(0, 10);

  for (const rec of recipients) {
    // Re-check approval & cancellation before each send
    const check: any[] = await queryDb(
      `SELECT approval_status, sending_status FROM occasion_campaigns WHERE id = ? LIMIT 1`,
      [campaignId]
    );
    if (!check[0] || check[0].approval_status !== "approved" || check[0].sending_status === "cancelled") {
      break;
    }

    const email = String(rec.recipient_email || "").trim().toLowerCase();
    const occurrenceKey = `campaign:${campaignId}:${email}`;
    const rendered = renderOccasionTemplate(camp.subject, camp.email_content, {
      personName: rec.recipient_name || "Valued Partner",
      eventName,
      eventDate,
      companyName: COMPANY_INFO.name,
      currentYear: new Date().getFullYear(),
    });

    try {
      const mailRes = await sendMailWithFailover({
        fromName: COMPANY_INFO.name,
        to: email,
        subject: rendered.subject,
        html: rendered.fullHtml,
      });

      await executeDb(
        `UPDATE occasion_campaign_recipients SET delivery_status = 'sent', sent_at = NOW(), error_message = NULL WHERE id = ?`,
        [rec.id]
      );
      await executeDb(
        `INSERT INTO occasion_email_logs
          (contact_id, campaign_id, occurrence_key, recipient_email, recipient_name, event_name, event_type, event_date, subject, email_content, provider_message_id, sent_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'festival', ?, ?, ?, ?, NOW(), 'sent')
         ON DUPLICATE KEY UPDATE status = 'sent', sent_at = NOW(), provider_message_id = VALUES(provider_message_id), error_message = NULL`,
        [
          rec.contact_id || null,
          campaignId,
          occurrenceKey,
          email,
          rec.recipient_name || "",
          eventName,
          eventDate,
          rendered.subject,
          rendered.innerHtml,
          mailRes.messageId || null,
        ]
      );
      sent++;
    } catch (err: any) {
      await executeDb(
        `UPDATE occasion_campaign_recipients SET delivery_status = 'failed', error_message = ?, retry_count = retry_count + 1 WHERE id = ?`,
        [err.message || "Failed", rec.id]
      );
      await executeDb(
        `INSERT INTO occasion_email_logs
          (contact_id, campaign_id, occurrence_key, recipient_email, recipient_name, event_name, event_type, event_date, subject, email_content, status, error_message, retry_count)
         VALUES (?, ?, ?, ?, ?, ?, 'festival', ?, ?, ?, 'failed', ?, 1)
         ON DUPLICATE KEY UPDATE status = 'failed', error_message = VALUES(error_message), retry_count = retry_count + 1`,
        [
          rec.contact_id || null,
          campaignId,
          occurrenceKey,
          email,
          rec.recipient_name || "",
          eventName,
          eventDate,
          rendered.subject,
          rendered.innerHtml,
          err.message || "Failed",
        ]
      );
      failed++;
    }
  }

  const remainingFailed: any[] = await queryDb(
    `SELECT COUNT(*) AS cnt FROM occasion_campaign_recipients WHERE campaign_id = ? AND delivery_status != 'sent'`,
    [campaignId]
  );
  const rem = remainingFailed[0]?.cnt || 0;
  const finalStatus = rem === 0 ? "sent" : sent > 0 ? "partially_sent" : "failed";

  await executeDb(`UPDATE occasion_campaigns SET sending_status = ? WHERE id = ?`, [finalStatus, campaignId]);
  await logAudit({
    userName: actorName,
    action: "FESTIVAL_CAMPAIGN_EXECUTED",
    module: "occasions",
    recordId: campaignId,
    details: `Campaign #${campaignId} (${camp.campaign_name}) finished with status=${finalStatus} (sent=${sent}, failed=${failed}).`,
  });

  return { success: true, campaignId, sendingStatus: finalStatus, sent, failed };
}

export async function runDueScheduledCampaignsAndReminders() {
  const settings = await getOccasionSettings();
  const tz = settings.timezone || "Asia/Kolkata";
  const todayInfo = getDateInTimeZone(new Date(), tz);

  // 1. Dispatch ONLY explicitly approved scheduled campaigns whose scheduled_at <= NOW()
  if (settings.festival_campaign_enabled) {
    const dueCampaigns: any[] = await queryDb(
      `SELECT id FROM occasion_campaigns
       WHERE approval_status = 'approved'
         AND sending_status = 'scheduled'
         AND scheduled_at IS NOT NULL
         AND scheduled_at <= NOW()`
    );
    for (const c of dueCampaigns) {
      await executeApprovedFestivalCampaign(c.id, "Scheduled Worker").catch(() => {});
    }
  }

  // 2. Approval reminder notifications (never approves or sends campaigns)
  if (settings.approval_reminder_enabled) {
    const pending: any[] = await queryDb(
      `SELECT id, campaign_name FROM occasion_campaigns WHERE approval_status = 'pending_approval'`
    );
    if (pending.length > 0 && todayInfo.hhmm === (settings.preferred_festival_time || "09:00")) {
      await createSystemNotification({
        type: "reminder",
        title: `Festival Campaign Approval Needed (${pending.length})`,
        message: `${pending.length} festival campaign(s) are awaiting admin review & explicit approval before sending.`,
        link: "/admin",
      }).catch(() => {});
    }
  }
}
