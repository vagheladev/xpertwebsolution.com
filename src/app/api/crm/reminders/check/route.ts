import { NextResponse } from "next/server";
import { getUncontactedLeads, getDueFollowUps, initCrmTables } from "@/lib/crm-db";
import { executeDb } from "@/lib/db";
import { sendMailWithFailover } from "@/lib/mailer";
import { generateAdminWhatsAppLink } from "@/lib/crm-mailer";

export async function GET(request: Request) {
  try {
    await initCrmTables();

    // 1. Fetch uncontacted leads older than 2 hours in 'new' stage
    const uncontacted = await getUncontactedLeads(2);

    // 2. Fetch overdue/due-today reminders that have not been completed
    const dueReminders = await getDueFollowUps();

    if (uncontacted.length === 0 && dueReminders.length === 0) {
      return NextResponse.json({
        success: true,
        uncontactedCount: 0,
        dueRemindersCount: 0,
        alertSent: false,
        message: "All leads contacted within SLA and no reminders overdue.",
      });
    }

    // 3. Compose consolidated alert email
    const subject = `[CRM Alert] ${uncontacted.length} Uncontacted Lead(s) & ${dueReminders.length} Due Reminder(s)`;

    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background: #0b1120; color: #e2e8f0; padding: 24px; margin: 0; }
    .card { background: #0f172a; border: 1px solid #1e293b; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
    .title { font-size: 20px; font-weight: 800; color: #ffffff; margin-top: 0; }
    .badge-uncontacted { background: #dc2626; color: #ffffff; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; }
    .badge-due { background: #d97706; color: #ffffff; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; }
    .item-box { background: #1e293b; border-left: 3px solid #3b82f6; padding: 12px 16px; margin-bottom: 10px; border-radius: 0 8px 8px 0; }
    .wa-link { background: #16a34a; color: #ffffff; padding: 6px 12px; border-radius: 6px; font-weight: 700; text-decoration: none; font-size: 11px; display: inline-block; margin-top: 6px; }
  </style>
</head>
<body>
  <div style="max-width: 650px; margin: 0 auto;">
    <div style="background: linear-gradient(135deg, #1e3a8a 0%, #4338ca 100%); padding: 24px; border-radius: 12px; margin-bottom: 20px;">
      <h2 style="margin: 0; color: #ffffff;">XWS CRM Alert &amp; Follow-Up Dispatcher</h2>
      <p style="margin: 4px 0 0; color: #bfdbfe; font-size: 13px;">Automated SLA compliance alert for Lead Architect Devsinh Vaghela.</p>
    </div>

    ${
      uncontacted.length > 0
        ? `
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <span class="title">Uncontacted Leads (> 2 Hours Old)</span>
        <span class="badge-uncontacted">${uncontacted.length} Leads</span>
      </div>
      <p style="font-size: 13px; color: #94a3b8; margin-top: 0;">The following leads submitted requirements over 2 hours ago and have not received an initial WhatsApp or phone consultation:</p>
      ${uncontacted
        .map(
          (l) => `
        <div class="item-box" style="border-color: #ef4444;">
          <div style="font-weight: 700; color: #ffffff; font-size: 14px;">${l.name} ${l.company ? `(${l.company})` : ""}</div>
          <div style="font-size: 12px; color: #94a3b8; margin-top: 2px;">
            Ref: <strong>${l.lead_number}</strong> &bull; Solution: ${l.solution_type || "General Inquiry"} &bull; Score: <strong style="color: #f87171;">${l.score.toUpperCase()}</strong>
          </div>
          <div style="font-size: 12px; color: #cbd5e1; margin-top: 4px;">Phone: ${l.phone} &bull; Email: ${l.email}</div>
          <a href="${generateAdminWhatsAppLink(l)}" class="wa-link">WhatsApp Lead Now &rarr;</a>
        </div>
      `
        )
        .join("")}
    </div>`
        : ""
    }

    ${
      dueReminders.length > 0
        ? `
    <div class="card">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <span class="title">Due &amp; Overdue Follow-Up Reminders</span>
        <span class="badge-due">${dueReminders.length} Reminders</span>
      </div>
      ${dueReminders
        .map(
          (r) => `
        <div class="item-box" style="border-color: #f59e0b;">
          <div style="font-weight: 700; color: #ffffff; font-size: 13px;">${r.lead_name || "Lead"} ${r.company ? `(${r.company})` : ""}</div>
          <div style="font-size: 13px; color: #fde68a; margin-top: 2px;">&bull; Note: ${r.reminder_note}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">Scheduled Due: ${new Date(r.due_at).toLocaleString()}</div>
          <a href="https://www.xpertwebsolution.com/admin" class="wa-link" style="background: #2563eb;">Open Admin CRM &rarr;</a>
        </div>
      `
        )
        .join("")}
    </div>`
        : ""
    }

    <div style="text-align: center; margin-top: 20px;">
      <a href="https://www.xpertwebsolution.com/admin" style="background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
        Open Admin CRM Command Center &rarr;
      </a>
    </div>
  </div>
</body>
</html>
    `;

    // 4. Send email alert to admin
    try {
      await sendMailWithFailover({
        fromName: "XWS CRM Alert Engine",
        to: "dev@xpertwebsolution.com",
        subject,
        html: htmlBody,
      });
      console.log("[CRM REMINDER ALERT DISPATCHED] Email delivered to dev@xpertwebsolution.com");
    } catch (mailErr: any) {
      console.warn("CRM Reminder email dispatch warning:", mailErr.message);
    }

    // 5. Insert system notification into notifications table
    try {
      await executeDb(
        `INSERT INTO notifications (type, module, title, message, link, is_read, created_at)
         VALUES ('crm', 'crm', ?, ?, '/admin', 0, NOW())`,
        [
          subject,
          `Action required: ${uncontacted.length} uncontacted inbound lead(s) exceeding 2-hour SLA and ${dueReminders.length} follow-up reminder(s) due today.`,
        ]
      );
    } catch (notifErr: any) {
      console.warn("Could not insert notification:", notifErr.message);
    }

    // 6. Mark alert_sent = 1 on reminders
    if (dueReminders.length > 0) {
      const ids = dueReminders.map((r) => r.id);
      await executeDb(
        `UPDATE follow_up_reminders SET alert_sent = 1 WHERE id IN (${ids.map(() => "?").join(",")})`,
        ids
      );
    }

    return NextResponse.json({
      success: true,
      uncontactedCount: uncontacted.length,
      dueRemindersCount: dueReminders.length,
      alertSent: true,
      message: `Consolidated alert dispatched for ${uncontacted.length} uncontacted lead(s) and ${dueReminders.length} due reminder(s).`,
    });
  } catch (error: any) {
    console.error("GET /api/crm/reminders/check error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to process follow-up reminders" },
      { status: 500 }
    );
  }
}
