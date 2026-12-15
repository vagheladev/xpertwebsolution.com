import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { ensureOccasionsSchema, DEFAULT_FESTIVALS_SEED } from "@/lib/occasions/schema";
import { getGujaratiPanchang } from "@/lib/occasions/panchang";
import {
  diffDays,
  executeApprovedFestivalCampaign,
  getDateInTimeZone,
  getNextOccurrence,
  getOccasionSettings,
  isValidEmail,
  renderOccasionTemplate,
  resolveCampaignAudience,
  runPersonalOccasionAutomation,
} from "@/lib/occasions/engine";
import { sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

export async function GET(request: NextRequest) {
  try {
    await ensureOccasionsSchema();
    const { searchParams } = new URL(request.url);
    const pDate = searchParams.get("panchangDate");
    const settings = await getOccasionSettings();

    const tz = settings.timezone || "Asia/Kolkata";
    const locName = settings.panchang_location || "Vadodara, Gujarat, India";
    const lat = Number(settings.panchang_lat || 22.3072);
    const lon = Number(settings.panchang_lon || 73.1812);
    const feb29Policy: "feb28" | "mar1" = settings.feb29_policy === "mar1" ? "mar1" : "feb28";

    const todayInfo = getDateInTimeZone(new Date(), tz);
    const todayStr = todayInfo.dateStr;
    const tomorrowDate = new Date(Date.UTC(todayInfo.year, todayInfo.month - 1, todayInfo.day + 1));
    const tomorrowStr = tomorrowDate.toISOString().slice(0, 10);

    if (pDate) {
      const panchang = getGujaratiPanchang(pDate, { locationName: locName, latitude: lat, longitude: lon, timeZone: tz });
      return NextResponse.json({ success: true, panchang });
    }

    const [contacts, events, templates, festivals, campaigns, emailLogs] = await Promise.all([
      queryDb(`SELECT * FROM occasion_contacts ORDER BY full_name ASC`),
      queryDb(
        `SELECT e.*, c.full_name, c.email, c.status AS contact_status
         FROM occasion_contact_events e
         INNER JOIN occasion_contacts c ON c.id = e.contact_id
         ORDER BY e.event_date ASC`
      ),
      queryDb(`SELECT * FROM occasion_templates ORDER BY is_default DESC, id ASC`),
      queryDb(`SELECT * FROM occasion_festivals ORDER BY event_date ASC`),
      queryDb(`SELECT * FROM occasion_campaigns ORDER BY created_at DESC`),
      queryDb(`SELECT * FROM occasion_email_logs ORDER BY created_at DESC LIMIT 200`),
    ]);

    // Group events by contact
    const eventsByContact = new Map<number, any[]>();
    for (const ev of events as any[]) {
      const arr = eventsByContact.get(ev.contact_id) || [];
      arr.push(ev);
      eventsByContact.set(ev.contact_id, arr);
    }
    const contactsWithEvents = (contacts as any[]).map((c) => ({
      ...c,
      events: eventsByContact.get(c.id) || [],
    }));

    // Build unified calendar items
    const calendarItems: any[] = [];
    for (const ev of events as any[]) {
      if (ev.status !== "active" || ev.contact_status !== "active") continue;
      const stored = typeof ev.event_date === "string"
        ? ev.event_date.slice(0, 10)
        : new Date(ev.event_date).toISOString().slice(0, 10);
      const occ = getNextOccurrence(stored, ev.recurrence_type, todayStr, feb29Policy);
      if (occ.isPastOneTime) continue;
      const panchang = getGujaratiPanchang(occ.nextDate, { locationName: locName, latitude: lat, longitude: lon, timeZone: tz });
      calendarItems.push({
        uid: `personal-${ev.id}`,
        source: "personal",
        id: ev.id,
        contact_id: ev.contact_id,
        title: `${ev.full_name} — ${ev.event_name}`,
        person_name: ev.full_name,
        email: ev.email,
        category: ev.event_type,
        english_date: occ.nextDate,
        stored_date: stored,
        days_remaining: occ.daysRemaining,
        gujarati_date: panchang.gujaratiDateLabelEn,
        gujarati_date_gu: panchang.gujaratiDateLabelGu,
        email_enabled: Boolean(ev.email_enabled),
        recurrence_type: ev.recurrence_type,
      });
    }

    for (const f of festivals as any[]) {
      if (f.status !== "active") continue;
      const fDate = typeof f.event_date === "string"
        ? f.event_date.slice(0, 10)
        : new Date(f.event_date).toISOString().slice(0, 10);
      const daysRem = diffDays(todayStr, fDate);
      if (daysRem < 0) continue;
      const panchang = getGujaratiPanchang(fDate, { locationName: locName, latitude: lat, longitude: lon, timeZone: tz });
      calendarItems.push({
        uid: `festival-${f.id}`,
        source: "festival",
        id: f.id,
        title: f.event_name,
        title_gu: f.event_name_gujarati,
        category: f.event_category,
        is_public_holiday: Boolean(f.is_public_holiday),
        english_date: fDate,
        days_remaining: daysRem,
        gujarati_date: panchang.gujaratiDateLabelEn,
        gujarati_date_gu: panchang.gujaratiDateLabelGu,
        verification_status: f.verification_status,
        source_provider: f.source_provider,
      });
    }

    calendarItems.sort((a, b) => a.days_remaining - b.days_remaining);

    const todayEvents = calendarItems.filter((i) => i.days_remaining === 0);
    const tomorrowEvents = calendarItems.filter((i) => i.days_remaining === 1);
    const next7Days = calendarItems.filter((i) => i.days_remaining >= 0 && i.days_remaining <= 7);
    const next30Days = calendarItems.filter((i) => i.days_remaining >= 0 && i.days_remaining <= 30);

    const nextPersonal7 = calendarItems.filter((i) => i.source === "personal" && i.days_remaining <= 7);
    const nextPersonal30 = calendarItems.filter((i) => i.source === "personal" && i.days_remaining <= 30);

    const todayPanchang = getGujaratiPanchang(todayStr, { locationName: locName, latitude: lat, longitude: lon, timeZone: tz });
    const tomorrowPanchang = getGujaratiPanchang(tomorrowStr, { locationName: locName, latitude: lat, longitude: lon, timeZone: tz });

    const sentLogs = (emailLogs as any[]).filter((l) => l.status === "sent").length;
    const failedLogs = (emailLogs as any[]).filter((l) => l.status === "failed").length;
    const pendingApprovals = (campaigns as any[]).filter((c) => c.approval_status === "pending_approval").length;

    const summary = {
      totalContacts: (contacts as any[]).length,
      activeEvents: (events as any[]).filter((e) => e.status === "active").length,
      todayEventsCount: todayEvents.length,
      tomorrowEventsCount: tomorrowEvents.length,
      upcomingEventsCount: calendarItems.length,
      upcomingBirthdays: calendarItems.filter((i) => i.category === "birthday").length,
      upcomingAnniversaries: calendarItems.filter(
        (i) => i.category === "wedding_anniversary" || i.category === "work_anniversary"
      ).length,
      upcomingFestivals: calendarItems.filter((i) => i.source === "festival").length,
      pendingFestivalApprovals: pendingApprovals,
      emailsSent: sentLogs,
      failedEmails: failedLogs,
      automationEnabled: Boolean(settings.personal_master_enabled && settings.personal_scheduler_enabled),
    };

    return NextResponse.json({
      success: true,
      todayStr,
      tomorrowStr,
      todayPanchang,
      tomorrowPanchang,
      summary,
      todayEvents,
      tomorrowEvents,
      next7Days,
      next30Days,
      nextPersonal7,
      nextPersonal30,
      calendarItems,
      contacts: contactsWithEvents,
      templates,
      festivals,
      campaigns,
      emailLogs,
      settings,
    });
  } catch (error: any) {
    console.error("GET /api/occasions error:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureOccasionsSchema();
    const body = await request.json();
    const { action, actorName = "Admin", actorRole = "admin" } = body;

    const isAuthorizedAdmin = ["admin", "super_admin", "staff"].includes(String(actorRole || "admin").toLowerCase());
    if (!isAuthorizedAdmin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
    }

    // 1. SAVE CONTACT (WITH MULTIPLE EVENTS)
    if (action === "save_contact") {
      const { id, full_name, email, mobile, company_name, category, notes, status, email_consent, unsubscribed, events } = body;
      const cleanEmail = String(email || "").trim().toLowerCase();
      if (!full_name || !isValidEmail(cleanEmail)) {
        return NextResponse.json({ success: false, error: "Valid full name and email are required." }, { status: 400 });
      }

      let contactId = id ? Number(id) : 0;
      if (contactId) {
        await executeDb(
          `UPDATE occasion_contacts SET full_name=?, email=?, mobile=?, company_name=?, category=?, notes=?, status=?, email_consent=?, unsubscribed=? WHERE id=?`,
          [full_name.trim(), cleanEmail, mobile || null, company_name || null, category || "customer", notes || null, status || "active", email_consent ? 1 : 0, unsubscribed ? 1 : 0, contactId]
        );
      } else {
        const dup: any[] = await queryDb(`SELECT id FROM occasion_contacts WHERE email = ?`, [cleanEmail]);
        if (dup.length > 0) {
          return NextResponse.json({ success: false, error: `A contact with email ${cleanEmail} already exists.` }, { status: 409 });
        }
        const res: any = await executeDb(
          `INSERT INTO occasion_contacts (full_name, email, mobile, company_name, category, notes, status, email_consent, unsubscribed)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [full_name.trim(), cleanEmail, mobile || null, company_name || null, category || "customer", notes || null, status || "active", email_consent !== false ? 1 : 0, unsubscribed ? 1 : 0]
        );
        contactId = res.insertId;
      }

      if (Array.isArray(events)) {
        for (const ev of events) {
          if (!ev.event_date || !ev.event_type) continue;
          const evName = (ev.event_name || ev.event_type.replace(/_/g, " ")).trim();
          if (ev.id) {
            await executeDb(
              `UPDATE occasion_contact_events SET event_type=?, event_name=?, event_date=?, recurrence_type=?, template_id=?, email_enabled=?, status=? WHERE id=? AND contact_id=?`,
              [ev.event_type, evName, ev.event_date.slice(0, 10), ev.recurrence_type || "annual", ev.template_id || null, ev.email_enabled !== false ? 1 : 0, ev.status || "active", ev.id, contactId]
            );
          } else {
            await executeDb(
              `INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, template_id, email_enabled, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
              [contactId, ev.event_type, evName, ev.event_date.slice(0, 10), ev.recurrence_type || "annual", ev.template_id || null, ev.email_enabled !== false ? 1 : 0, ev.status || "active"]
            );
          }
        }
      }

      await logAudit({ userName: actorName, action: "SAVE_OCCASION_CONTACT", module: "occasions", recordId: contactId, details: `Saved contact ${full_name} (${cleanEmail})` });
      return NextResponse.json({ success: true, contactId });
    }

    if (action === "delete_contact") {
      const { id } = body;
      await executeDb(`DELETE FROM occasion_contact_events WHERE contact_id = ?`, [id]);
      await executeDb(`DELETE FROM occasion_contacts WHERE id = ?`, [id]);
      return NextResponse.json({ success: true });
    }

    if (action === "save_event") {
      const { id, contact_id, event_type, event_name, event_date, recurrence_type, template_id, email_enabled, reminder_days_json, status } = body;
      if (!contact_id || !event_date) {
        return NextResponse.json({ success: false, error: "contact_id and event_date are required." }, { status: 400 });
      }
      const evName = (event_name || String(event_type || "other").replace(/_/g, " ")).trim();
      if (id) {
        await executeDb(
          `UPDATE occasion_contact_events SET event_type=?, event_name=?, event_date=?, recurrence_type=?, template_id=?, email_enabled=?, reminder_days_json=?, status=? WHERE id=?`,
          [event_type || "birthday", evName, event_date.slice(0, 10), recurrence_type || "annual", template_id || null, email_enabled !== false ? 1 : 0, reminder_days_json || "[0,1]", status || "active", id]
        );
      } else {
        await executeDb(
          `INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, template_id, email_enabled, reminder_days_json, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [contact_id, event_type || "birthday", evName, event_date.slice(0, 10), recurrence_type || "annual", template_id || null, email_enabled !== false ? 1 : 0, reminder_days_json || "[0,1]", status || "active"]
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete_event") {
      await executeDb(`DELETE FROM occasion_contact_events WHERE id = ?`, [body.id]);
      return NextResponse.json({ success: true });
    }

    if (action === "toggle_event_email") {
      await executeDb(`UPDATE occasion_contact_events SET email_enabled = ? WHERE id = ?`, [body.email_enabled ? 1 : 0, body.id]);
      return NextResponse.json({ success: true });
    }

    if (action === "sync_from_users_and_crm") {
      let added = 0;
      const users: any[] = await queryDb(`SELECT id, first_name, last_name, email, mobile, role, birthdate, anniversary_date, status FROM users WHERE email IS NOT NULL AND email != ''`);
      for (const u of users) {
        const email = String(u.email).trim().toLowerCase();
        if (!isValidEmail(email)) continue;
        const exists: any[] = await queryDb(`SELECT id FROM occasion_contacts WHERE email = ?`, [email]);
        if (exists.length === 0) {
          const fullName = `${u.first_name || ""} ${u.last_name || ""}`.trim() || email;
          const cat = u.role === "employee" || u.role === "admin" ? "employee" : "customer";
          const res: any = await executeDb(
            `INSERT INTO occasion_contacts (full_name, email, mobile, company_name, category, status, source_type, source_id)
             VALUES (?, ?, ?, 'Xpert Web Solution', ?, ?, 'users', ?)`,
            [fullName, email, u.mobile || null, cat, u.status === "inactive" ? "inactive" : "active", u.id]
          );
          const cid = res.insertId;
          if (u.birthdate) {
            await executeDb(`INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, email_enabled, status) VALUES (?, 'birthday', 'Birthday', ?, 'annual', 1, 'active')`, [cid, new Date(u.birthdate).toISOString().slice(0, 10)]);
          }
          if (u.anniversary_date) {
            await executeDb(`INSERT INTO occasion_contact_events (contact_id, event_type, event_name, event_date, recurrence_type, email_enabled, status) VALUES (?, 'work_anniversary', 'Work Anniversary', ?, 'annual', 1, 'active')`, [cid, new Date(u.anniversary_date).toISOString().slice(0, 10)]);
          }
          added++;
        }
      }
      try {
        const leads: any[] = await queryDb(`SELECT id, name, email, phone, company FROM crm_leads WHERE email IS NOT NULL AND email != ''`);
        for (const l of leads) {
          const email = String(l.email).trim().toLowerCase();
          if (!isValidEmail(email)) continue;
          const exists: any[] = await queryDb(`SELECT id FROM occasion_contacts WHERE email = ?`, [email]);
          if (exists.length === 0) {
            await executeDb(
              `INSERT INTO occasion_contacts (full_name, email, mobile, company_name, category, status, source_type, source_id)
               VALUES (?, ?, ?, ?, 'lead', 'active', 'crm_leads', ?)`,
              [l.name || email, email, l.phone || null, l.company || null, l.id]
            );
            added++;
          }
        }
      } catch {}
      return NextResponse.json({ success: true, added });
    }

    // 2. TEMPLATES
    if (action === "save_template") {
      const { id, template_name, category, festival_slug, subject, body_html, is_default, status } = body;
      if (!template_name || !subject || !body_html) {
        return NextResponse.json({ success: false, error: "Template name, subject, and body are required." }, { status: 400 });
      }
      if (is_default) {
        await executeDb(`UPDATE occasion_templates SET is_default = 0 WHERE category = ?`, [category || "birthday"]);
      }
      if (id) {
        await executeDb(
          `UPDATE occasion_templates SET template_name=?, category=?, festival_slug=?, subject=?, body_html=?, is_default=?, status=? WHERE id=?`,
          [template_name.trim(), category || "birthday", festival_slug || null, subject, body_html, is_default ? 1 : 0, status || "active", id]
        );
      } else {
        await executeDb(
          `INSERT INTO occasion_templates (template_name, category, festival_slug, subject, body_html, is_default, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [template_name.trim(), category || "birthday", festival_slug || null, subject, body_html, is_default ? 1 : 0, status || "active"]
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete_template") {
      await executeDb(`DELETE FROM occasion_templates WHERE id = ?`, [body.id]);
      return NextResponse.json({ success: true });
    }

    if (action === "send_test_email") {
      const { toEmail, subject, body_html, personName = "Valued Guest", eventName = "Special Celebration" } = body;
      if (!isValidEmail(toEmail)) {
        return NextResponse.json({ success: false, error: "Valid test recipient email required." }, { status: 400 });
      }
      const rendered = renderOccasionTemplate(subject, body_html, {
        personName,
        eventName,
        eventDate: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }),
        companyName: COMPANY_INFO.name,
        currentYear: new Date().getFullYear(),
      });
      await sendMailWithFailover({
        fromName: COMPANY_INFO.name,
        to: toEmail.trim(),
        subject: `[TEST] ${rendered.subject}`,
        html: rendered.fullHtml,
      });
      return NextResponse.json({ success: true });
    }

    // 3. FESTIVALS & GUJARATI CALENDAR
    if (action === "save_festival") {
      const { id, event_name, event_name_gujarati, event_category, is_public_holiday, event_date, recurrence_type, description, template_id, status } = body;
      if (!event_name || !event_date) {
        return NextResponse.json({ success: false, error: "Festival name and date are required." }, { status: 400 });
      }
      const year = Number(event_date.slice(0, 4));
      if (id) {
        await executeDb(
          `UPDATE occasion_festivals
           SET event_name=?, event_name_gujarati=?, event_category=?, is_public_holiday=?, event_date=?, calendar_year=?, recurrence_type=?, description=?, template_id=?, status=?, manual_override=1, verification_status='manual_override', source_provider='Admin Manual Override', last_synced_at=NOW()
           WHERE id=?`,
          [event_name.trim(), event_name_gujarati || null, event_category || "religious_festival", is_public_holiday ? 1 : 0, event_date.slice(0, 10), year, recurrence_type || "tithi_annual", description || null, template_id || null, status || "active", id]
        );
      } else {
        await executeDb(
          `INSERT INTO occasion_festivals
            (event_name, event_name_gujarati, event_category, is_public_holiday, event_date, calendar_year, recurrence_type, description, template_id, status, manual_override, verification_status, source_provider, last_synced_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'verified', 'Admin Entry', NOW())`,
          [event_name.trim(), event_name_gujarati || null, event_category || "religious_festival", is_public_holiday ? 1 : 0, event_date.slice(0, 10), year, recurrence_type || "tithi_annual", description || null, template_id || null, status || "active"]
        );
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete_festival") {
      await executeDb(`DELETE FROM occasion_festivals WHERE id = ?`, [body.id]);
      return NextResponse.json({ success: true });
    }

    if (action === "sync_festivals_year") {
      let synced = 0;
      for (const f of DEFAULT_FESTIVALS_SEED) {
        const existing: any[] = await queryDb(
          `SELECT id, manual_override FROM occasion_festivals WHERE event_name = ? AND calendar_year = ?`,
          [f.event_name, f.calendar_year]
        );
        if (existing.length > 0) {
          if (existing[0].manual_override) continue; // Preserve manual corrections!
          await executeDb(
            `UPDATE occasion_festivals SET event_date=?, event_name_gujarati=?, event_category=?, is_public_holiday=?, description=?, last_synced_at=NOW() WHERE id=?`,
            [f.event_date, f.event_name_gujarati, f.event_category, f.is_public_holiday, f.description, existing[0].id]
          );
        } else {
          await executeDb(
            `INSERT INTO occasion_festivals (event_name, event_name_gujarati, event_category, is_public_holiday, event_date, calendar_year, recurrence_type, description, source_provider, verification_status, manual_override, last_synced_at, status)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Verified Calendar Dataset', 'verified', 0, NOW(), 'active')`,
            [f.event_name, f.event_name_gujarati, f.event_category, f.is_public_holiday, f.event_date, f.calendar_year, f.recurrence_type, f.description]
          );
        }
        synced++;
      }
      await executeDb(`UPDATE occasion_settings SET last_synced_at = NOW() WHERE id = 1`);
      return NextResponse.json({ success: true, synced });
    }

    // 4. FESTIVAL CAMPAIGNS (MANDATORY HUMAN APPROVAL)
    if (action === "preview_audience") {
      const result = await resolveCampaignAudience(body.audience_type || "all_active", {
        contactIds: body.contactIds,
        customEmails: body.customEmails,
      });
      return NextResponse.json({ success: true, ...result });
    }

    if (action === "create_campaign") {
      const { festival_id, campaign_name, subject, email_content, audience_type, contactIds, customEmails, scheduled_at } = body;
      if (!campaign_name || !subject || !email_content) {
        return NextResponse.json({ success: false, error: "Campaign name, subject, and email content are required." }, { status: 400 });
      }
      const audience = await resolveCampaignAudience(audience_type || "all_active", { contactIds, customEmails });
      const res: any = await executeDb(
        `INSERT INTO occasion_campaigns
          (festival_id, campaign_name, subject, email_content, audience_type, recipient_ids_json, recipient_count, excluded_count, scheduled_at, approval_status, sending_status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending_approval', 'not_started', ?)`,
        [
          festival_id || null,
          campaign_name.trim(),
          subject,
          email_content,
          audience_type || "all_active",
          JSON.stringify(audience.eligible.map((r) => r.email)),
          audience.eligibleCount,
          audience.excludedCount,
          scheduled_at || null,
          actorName,
        ]
      );
      const campaignId = res.insertId;
      for (const r of audience.eligible) {
        await executeDb(
          `INSERT IGNORE INTO occasion_campaign_recipients (campaign_id, contact_id, recipient_email, recipient_name, delivery_status)
           VALUES (?, ?, ?, ?, 'pending')`,
          [campaignId, r.contact_id, r.email, r.full_name]
        );
      }
      await logAudit({ userName: actorName, action: "FESTIVAL_CAMPAIGN_CREATED", module: "occasions", recordId: campaignId, details: `Created pending-approval campaign "${campaign_name}" (${audience.eligibleCount} recipients)` });
      return NextResponse.json({ success: true, campaignId, eligibleCount: audience.eligibleCount, excludedCount: audience.excludedCount });
    }

    if (action === "approve_and_send_campaign") {
      if (!["admin", "super_admin"].includes(String(actorRole).toLowerCase())) {
        return NextResponse.json({ success: false, error: "Only Admin or Super Admin may approve festival campaigns." }, { status: 403 });
      }
      const { campaignId } = body;
      await executeDb(
        `UPDATE occasion_campaigns SET approval_status = 'approved', approved_by = ?, approved_at = NOW() WHERE id = ? AND approval_status IN ('pending_approval', 'draft', 'approved')`,
        [actorName, campaignId]
      );
      const sendRes = await executeApprovedFestivalCampaign(Number(campaignId), actorName);
      return NextResponse.json(sendRes);
    }

    if (action === "approve_and_schedule_campaign") {
      if (!["admin", "super_admin"].includes(String(actorRole).toLowerCase())) {
        return NextResponse.json({ success: false, error: "Only Admin or Super Admin may approve festival campaigns." }, { status: 403 });
      }
      const { campaignId, scheduled_at } = body;
      if (!scheduled_at) {
        return NextResponse.json({ success: false, error: "Scheduled date/time is required." }, { status: 400 });
      }
      await executeDb(
        `UPDATE occasion_campaigns SET approval_status = 'approved', approved_by = ?, approved_at = NOW(), scheduled_at = ?, sending_status = 'scheduled' WHERE id = ?`,
        [actorName, scheduled_at.replace("T", " ").slice(0, 19), campaignId]
      );
      await logAudit({ userName: actorName, action: "FESTIVAL_CAMPAIGN_APPROVED_SCHEDULED", module: "occasions", recordId: campaignId, details: `Approved & scheduled campaign #${campaignId} for ${scheduled_at}` });
      return NextResponse.json({ success: true });
    }

    if (action === "reject_campaign" || action === "cancel_campaign") {
      const nextStatus = action === "reject_campaign" ? "rejected" : "cancelled";
      await executeDb(
        `UPDATE occasion_campaigns SET approval_status = ?, sending_status = 'cancelled', rejection_reason = ? WHERE id = ?`,
        [nextStatus, body.reason || null, body.campaignId]
      );
      return NextResponse.json({ success: true });
    }

    // 5. RETRY FAILED EMAIL LOG
    if (action === "retry_failed_log") {
      const logs: any[] = await queryDb(`SELECT * FROM occasion_email_logs WHERE id = ? LIMIT 1`, [body.logId]);
      if (logs.length === 0) return NextResponse.json({ success: false, error: "Log not found" }, { status: 404 });
      const log = logs[0];
      if (log.status === "sent") return NextResponse.json({ success: true, message: "Already sent" });
      try {
        const rendered = renderOccasionTemplate(log.subject, log.email_content || log.subject, {
          personName: log.recipient_name || "Valued Partner",
          eventName: log.event_name || "Greetings",
          eventDate: log.event_date ? String(log.event_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
        });
        const mailRes = await sendMailWithFailover({
          fromName: COMPANY_INFO.name,
          to: log.recipient_email,
          subject: log.subject,
          html: rendered.fullHtml,
        });
        await executeDb(
          `UPDATE occasion_email_logs SET status = 'sent', sent_at = NOW(), provider_message_id = ?, error_message = NULL, retry_count = retry_count + 1 WHERE id = ?`,
          [mailRes.messageId || null, log.id]
        );
        return NextResponse.json({ success: true });
      } catch (err: any) {
        await executeDb(
          `UPDATE occasion_email_logs SET status = 'failed', error_message = ?, retry_count = retry_count + 1 WHERE id = ?`,
          [err.message, log.id]
        );
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
      }
    }

    // 6. SAVE SETTINGS (MANDATORY APPROVAL ALWAYS ON)
    if (action === "save_settings") {
      const s = body.settings || {};
      await executeDb(
        `UPDATE occasion_settings SET
          personal_master_enabled = ?,
          personal_scheduler_enabled = ?,
          send_time = ?,
          timezone = ?,
          feb29_policy = ?,
          birthday_enabled = ?,
          wedding_anniversary_enabled = ?,
          work_anniversary_enabled = ?,
          other_personal_event_enabled = ?,
          festival_campaign_enabled = ?,
          approval_required = 1,
          approval_reminder_enabled = ?,
          preferred_festival_time = ?,
          calendar_language = ?,
          panchang_location = ?,
          panchang_lat = ?,
          panchang_lon = ?,
          reminder_timings_json = ?,
          admin_reminder_emails = ?
         WHERE id = 1`,
        [
          s.personal_master_enabled ? 1 : 0,
          s.personal_scheduler_enabled ? 1 : 0,
          s.send_time || "00:00",
          s.timezone || "Asia/Kolkata",
          s.feb29_policy === "mar1" ? "mar1" : "feb28",
          s.birthday_enabled ? 1 : 0,
          s.wedding_anniversary_enabled ? 1 : 0,
          s.work_anniversary_enabled ? 1 : 0,
          s.other_personal_event_enabled ? 1 : 0,
          s.festival_campaign_enabled ? 1 : 0,
          s.approval_reminder_enabled ? 1 : 0,
          s.preferred_festival_time || "09:00",
          s.calendar_language || "both",
          s.panchang_location || "Vadodara, Gujarat, India",
          Number(s.panchang_lat || 22.3072),
          Number(s.panchang_lon || 73.1812),
          JSON.stringify(Array.isArray(s.reminder_timings) ? s.reminder_timings : [0, 1, 3, 7]),
          s.admin_reminder_emails || null,
        ]
      );
      await logAudit({ userName: actorName, action: "UPDATE_OCCASION_SETTINGS", module: "occasions", details: `Updated occasion automation & Panchang settings (send_time=${s.send_time}, tz=${s.timezone})` });
      return NextResponse.json({ success: true });
    }

    // 7. MANUAL AUTOMATION TRIGGER
    if (action === "run_personal_automation_now") {
      const res = await runPersonalOccasionAutomation({ manualTrigger: true });
      return NextResponse.json(res);
    }

    return NextResponse.json({ success: false, error: "Unknown action" }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/occasions error:", error.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
