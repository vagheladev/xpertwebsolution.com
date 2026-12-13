/**
 * Phase 3 - Module 5: Automated Renewal Reminder & Subscription Lifecycle Engine
 *
 * Checks all active subscriptions against current date:
 * - Automatically transitions billing statuses (active -> expiring_soon -> expired -> suspended)
 * - Identifies T-30, T-7, T-1, T+1, T+7 reminder windows
 * - Dispatches professional renewal notices via email with Punjab National Bank settlement details
 * - Generates admin executive summary alerts with 1-click WhatsApp links
 */

import { queryDb, executeDb, logAudit } from "@/lib/db";
import { sendMailWithFailover } from "@/lib/mailer";
import { getBillingSettings } from "@/lib/revenue-db";
import { ClientSubscription } from "@/types/revenue";
import {
  formatCurrencyINR,
  calculateDaysRemaining,
  generateClientRenewalWhatsAppLink,
} from "@/lib/revenue-client-utils";

export interface RenewalCheckResult {
  totalSubscriptionsChecked: number;
  statusTransitionsCount: number;
  remindersDispatchedCount: number;
  expiringCount: number;
  expiredCount: number;
  suspendedCount: number;
  details: string[];
}

export async function checkAndProcessRenewals(): Promise<RenewalCheckResult> {
  const details: string[] = [];
  let statusTransitionsCount = 0;
  let remindersDispatchedCount = 0;

  // 1. Fetch settings for bank settlement and official contacts
  const settings = await getBillingSettings();

  // 2. Fetch all subscriptions from database
  const rows: any[] = await queryDb(
    `SELECT *, DATEDIFF(expiry_date, CURDATE()) as days_left FROM client_subscriptions`
  );

  const totalSubscriptionsChecked = rows.length;
  let expiringCount = 0;
  let expiredCount = 0;
  let suspendedCount = 0;

  for (const row of rows) {
    const daysLeft = Number(row.days_left);
    const currentStatus = row.billing_status;
    let newStatus = currentStatus;

    // A. Lifecycle Status Transitions
    if (daysLeft < -7) {
      newStatus = "suspended";
      suspendedCount++;
    } else if (daysLeft < 0) {
      newStatus = "expired";
      expiredCount++;
    } else if (daysLeft <= 30) {
      newStatus = "expiring_soon";
      expiringCount++;
    } else {
      newStatus = "active";
    }

    if (newStatus !== currentStatus) {
      await executeDb(
        `UPDATE client_subscriptions SET billing_status = ? WHERE id = ?`,
        [newStatus, row.id]
      );
      statusTransitionsCount++;
      details.push(
        `Status transitioned: ${row.domain_or_url} [${currentStatus} -> ${newStatus}] (${daysLeft}d left)`
      );
    }

    // B. Check Reminder Windows (T-30, T-7, T-1, T+1, T+7)
    // Send if within reminder windows and not sent within the last 24 hours
    const isReminderWindow =
      (daysLeft <= 30 && daysLeft >= 28) || // 30-day notice
      (daysLeft <= 7 && daysLeft >= 6) ||   // 7-day notice
      (daysLeft <= 1 && daysLeft >= 0) ||   // Final 1-day notice / today
      (daysLeft <= -1 && daysLeft >= -2) || // 1-day overdue grace notice
      (daysLeft <= -7 && daysLeft >= -8);   // Final 7-day grace notice

    // Check if reminder was already sent today
    let alreadySentToday = false;
    if (row.last_reminder_sent) {
      const lastSent = new Date(row.last_reminder_sent);
      const today = new Date();
      if (
        lastSent.getFullYear() === today.getFullYear() &&
        lastSent.getMonth() === today.getMonth() &&
        lastSent.getDate() === today.getDate()
      ) {
        alreadySentToday = true;
      }
    }

    if (isReminderWindow && !alreadySentToday) {
      // Compose and dispatch renewal reminder email
      const subObj: ClientSubscription = {
        id: row.id,
        client_name: row.client_name,
        company_name: row.company_name,
        client_email: row.client_email,
        client_phone: row.client_phone,
        domain_or_url: row.domain_or_url,
        package_id: row.package_id,
        package_name: row.package_name,
        billing_cycle: row.billing_cycle,
        amount: Number(row.amount),
        currency: row.currency || "INR",
        start_date: row.start_date,
        expiry_date: row.expiry_date,
        auto_renew: Boolean(row.auto_renew),
        billing_status: newStatus,
        last_reminder_sent: row.last_reminder_sent,
        reminders_sent_count: Number(row.reminders_sent_count || 0),
        notes: row.notes,
      };

      const dispatchSuccess = await dispatchRenewalNoticeEmail(subObj, daysLeft, settings);
      if (dispatchSuccess) {
        await executeDb(
          `UPDATE client_subscriptions SET last_reminder_sent = NOW(), reminders_sent_count = reminders_sent_count + 1 WHERE id = ?`,
          [row.id]
        );
        remindersDispatchedCount++;
        details.push(
          `Dispatched renewal notice email to ${row.client_name} (${row.client_email}) for ${row.domain_or_url}`
        );
      }
    }
  }

  // 3. Log Audit entry
  await logAudit({
    action: "revenue_reminders_worker_run",
    module: "subscriptions",
    recordId: 1,
    details: `Processed ${totalSubscriptionsChecked} subscriptions: ${statusTransitionsCount} status transitions, ${remindersDispatchedCount} emails dispatched.`,
  });

  return {
    totalSubscriptionsChecked,
    statusTransitionsCount,
    remindersDispatchedCount,
    expiringCount,
    expiredCount,
    suspendedCount,
    details,
  };
}

async function dispatchRenewalNoticeEmail(
  sub: ClientSubscription,
  daysLeft: number,
  settings: any
): Promise<boolean> {
  try {
    const formattedAmount = formatCurrencyINR(sub.amount);
    let urgencyBadge = "RENEWAL NOTICE";
    let urgencyColor = "#0284c7";
    let messageIntro = `This is a friendly reminder that your subscription for <strong>${sub.domain_or_url}</strong> is due for renewal in <strong>${daysLeft} days</strong>.`;

    if (daysLeft < 0) {
      urgencyBadge = "OVERDUE NOTICE";
      urgencyColor = "#dc2626";
      messageIntro = `⚠️ Your subscription for <strong>${sub.domain_or_url}</strong> expired <strong>${Math.abs(daysLeft)} days ago</strong>. Your service is currently in a temporary grace period. Please process renewal immediately to avoid suspension.`;
    } else if (daysLeft <= 1) {
      urgencyBadge = "URGENT: EXPIRES TODAY";
      urgencyColor = "#d97706";
      messageIntro = `⚠️ Your subscription for <strong>${sub.domain_or_url}</strong> expires <strong>TODAY</strong> (${sub.expiry_date}). Please process renewal to maintain continuous uptime.`;
    }

    const subject = `[${urgencyBadge}] Renewal for ${sub.domain_or_url} (${sub.package_name}) - Xpert Web Solution`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${urgencyBadge}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a;">
  <div style="max-width: 640px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
    
    <div style="background: linear-gradient(135deg, #0B132B 0%, #1C2541 100%); padding: 28px; color: #ffffff;">
      <h1 style="margin: 0; font-size: 22px; font-weight: 800; color: #38bdf8;">XPERT WEB SOLUTION</h1>
      <div style="font-size: 11px; color: #94a3b8; margin-top: 4px;">Subscription Renewal & Automated Support Notification</div>
    </div>

    <div style="padding: 24px 32px; border-bottom: 1px solid #e2e8f0;">
      <div style="display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #ffffff; background-color: ${urgencyColor}; margin-bottom: 12px;">
        ${urgencyBadge}
      </div>
      <div style="font-size: 14px; line-height: 1.6; color: #334155;">
        Dear <strong>${sub.client_name}</strong>${sub.company_name ? ` (${sub.company_name})` : ""},<br><br>
        ${messageIntro}
      </div>
    </div>

    <!-- Subscription Details Card -->
    <div style="padding: 24px 32px; background-color: #f8fafc;">
      <table style="width: 100%; font-size: 13px; border-collapse: collapse;">
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Domain / Service URL:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #0284c7; text-align: right;">${sub.domain_or_url}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Active Package / Plan:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #0f172a; text-align: right;">${sub.package_name}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b;">Expiry Date:</td>
          <td style="padding: 6px 0; font-weight: bold; color: #0f172a; text-align: right;">${sub.expiry_date}</td>
        </tr>
        <tr style="border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1;">
          <td style="padding: 10px 0; font-size: 14px; font-weight: bold; color: #0f172a;">Renewal Amount:</td>
          <td style="padding: 10px 0; font-size: 16px; font-weight: 900; color: #0284c7; text-align: right;">${formattedAmount} (${sub.billing_cycle})</td>
        </tr>
      </table>
    </div>

    <!-- Settlement Bank Details -->
    <div style="margin: 20px 32px; padding: 18px; background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; font-size: 12px; color: #1e3a8a;">
      <div style="font-weight: 800; text-transform: uppercase; margin-bottom: 8px;">
        💳 Punjab National Bank Settlement Account:
      </div>
      <div><strong>Bank Name:</strong> ${settings.bank_name}</div>
      <div><strong>Account Name:</strong> ${settings.bank_account_name}</div>
      <div><strong>Account Number:</strong> <span style="font-family: monospace; font-weight: bold;">${settings.bank_account_no}</span></div>
      <div><strong>IFSC Code:</strong> <span style="font-family: monospace; font-weight: bold;">${settings.bank_ifsc}</span></div>
      <div><strong>Branch:</strong> ${settings.bank_branch}</div>
      <div><strong>Official UPI ID:</strong> <span style="font-family: monospace; font-weight: bold; color: #059669;">${settings.bank_upi_id}</span></div>
    </div>

    <div style="padding: 16px 32px 24px 32px; font-size: 11px; color: #64748b; line-height: 1.5;">
      Once transferred, please share the payment screenshot or UTR number via WhatsApp (<strong style="color: #0f172a;">+91 8488899089</strong>) for instant confirmation.<br><br>
      Warm regards,<br>
      <strong>Devsinh Vaghela | Founder & Project Lead</strong><br>
      XPERT WEB SOLUTION • Vadodara, Gujarat State, India
    </div>

  </div>
</body>
</html>
    `;

    const res = await sendMailWithFailover({
      to: sub.client_email,
      cc: ["dev@xpertwebsolution.com", "vagheladevr@gmail.com"],
      subject,
      html,
    });

    return res.success;
  } catch (err) {
    console.error("dispatchRenewalNoticeEmail error:", err);
    return false;
  }
}
