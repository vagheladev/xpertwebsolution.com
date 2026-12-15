import { queryDb, executeDb, logAudit } from "@/lib/db";
import { getSmtpConfig, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

export interface SystemNotificationPayload {
  type:
    | "inquiry"
    | "job_application"
    | "domain_quotation"
    | "hosting_order"
    | "invoice"
    | "reminder"
    | "system";
  title: string;
  message: string;
  link?: string;
  metadata?: Record<string, any>;
}

export async function createSystemNotification(payload: SystemNotificationPayload): Promise<{
  success: boolean;
  notificationId?: number;
  emailSent?: boolean;
  recipient?: string;
  error?: string;
}> {
  try {
    const config = await getSmtpConfig();
    const recipient = (config.inquiryRecipientEmail || "").trim();
    const link = payload.link || "/admin";

    // 1. Insert into MySQL notifications table
    let notificationId: number | undefined;
    try {
      const res: any = await executeDb(
        `INSERT INTO notifications (type, module, title, message, link, is_read, created_at)
         VALUES (?, ?, ?, ?, ?, 0, NOW())`,
        [payload.type, payload.type, payload.title, payload.message, link]
      );
      notificationId = res?.insertId;
    } catch (dbErr: any) {
      console.warn("Could not insert notification into database:", dbErr.message);
    }

    // Respect master Email Notifications ON/OFF setting, per-module ON/OFF setting & blank recipient
    let moduleEnabled = true;
    try {
      const modRows: any[] = await queryDb(
        `SELECT setting_value FROM system_settings WHERE setting_key = ? LIMIT 1`,
        [`email_notify_${payload.type}`]
      );
      if (modRows.length > 0) {
        const v = String(modRows[0].setting_value ?? "").trim().toLowerCase();
        if (v === "false" || v === "0" || v === "off") moduleEnabled = false;
      }
    } catch {}

    if (!config.emailNotificationsEnabled || !moduleEnabled || !recipient) {
      return {
        success: true,
        notificationId,
        emailSent: false,
        recipient,
      };
    }

    // 2. Format and Dispatch Email Notification (with Vice-Versa failover between Server and Gmail)
    let emailSent = false;
    let smtpError: string | null = null;

    try {
      const typeLabels: Record<string, { label: string; color: string }> = {
        inquiry: { label: "NEW INBOUND INQUIRY", color: "#2563eb" },
        job_application: { label: "NEW JOB APPLICATION", color: "#059669" },
        domain_quotation: { label: "DOMAIN QUOTATION", color: "#7c3aed" },
        hosting_order: { label: "NEW HOSTING ORDER", color: "#0284c7" },
        invoice: { label: "PROJECT INVOICE", color: "#d97706" },
        reminder: { label: "REMINDER ALERT", color: "#e11d48" },
        system: { label: "SYSTEM NOTIFICATION", color: "#475569" },
      };

        const currentBadge = typeLabels[payload.type] || {
          label: "SYSTEM NOTIFICATION",
          color: "#2563eb",
        };

        let metadataRows = "";
        if (payload.metadata && Object.keys(payload.metadata).length > 0) {
          metadataRows = `
            <div style="margin: 20px 0; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px;">
              <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 8px;">
                Event Details:
              </div>
              <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                ${Object.entries(payload.metadata)
                  .map(
                    ([k, v]) => `
                  <tr>
                    <td style="padding: 4px 8px 4px 0; color: #64748b; font-weight: 600; width: 35%; text-transform: capitalize;">${k.replace(/_/g, " ")}:</td>
                    <td style="padding: 4px 0; color: #0f172a; font-weight: 600; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">${String(v)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </table>
            </div>
          `;
        }

        const { buildBrandedEmailTemplate } = await import("@/lib/mailer");
        const cleanTitle = payload.title
          .replace(/\[([^\]]+)\]\s*/g, "$1: ")
          .replace(/:\s*:/g, ":")
          .replace(/_/g, " ")
          .trim();

        const emailBodyHtml = `
          <div style="font-size: 14px; line-height: 1.65; color: #334155; white-space: pre-wrap; background: #ffffff;">${payload.message}</div>
          ${metadataRows}
        `;

        const emailHtml = buildBrandedEmailTemplate({
          title: cleanTitle,
          badgeText: currentBadge.label,
          bodyHtml: emailBodyHtml,
          ctaLabel: "Open in Admin Console",
          ctaUrl: `https://www.xpertwebsolution.com${link}`,
        });

      const mailRes = await sendMailWithFailover({
        fromName: "Xpert Web Solution System",
        to: recipient,
        bcc: config.bccEmail && config.bccEmail !== recipient ? config.bccEmail : undefined,
        subject: `${cleanTitle} — ${COMPANY_INFO.name}`,
        html: emailHtml,
      });

      emailSent = mailRes.success;
      console.log(`[NOTIFICATION EMAIL DISPATCHED] "${payload.title}" sent to ${recipient} (Provider: ${mailRes.provider}, Failover: ${mailRes.failedOver})`);
    } catch (mailErr: any) {
      smtpError = mailErr.message;
      console.error(`[NOTIFICATION EMAIL FAILED] ${mailErr.message}`);
    }

    return {
      success: true,
      notificationId,
      emailSent,
      recipient,
      error: smtpError || undefined,
    };
  } catch (err: any) {
    console.error("createSystemNotification error:", err);
    return {
      success: false,
      error: err.message,
    };
  }
}
