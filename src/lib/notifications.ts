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
    const recipient = config.inquiryRecipientEmail || "vagheladevr@gmail.com";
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

        const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${payload.title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.06); border: 1px solid #e2e8f0;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #090e1a 0%, #1e3a8a 100%); padding: 28px 32px; color: #ffffff;">
      <div style="display: inline-block; background: #ffffff; padding: 6px 14px; border-radius: 10px; margin-bottom: 14px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 32px; width: auto; display: block;" />
      </div>
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <div style="font-size: 18px; font-weight: 800; letter-spacing: -0.5px; color: #ffffff;">
          ${COMPANY_INFO.name}
        </div>
      </div>
      <div style="margin-top: 10px;">
        <span style="background: ${currentBadge.color}; color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; display: inline-block;">
          ${currentBadge.label}
        </span>
      </div>
      <h2 style="font-size: 20px; font-weight: 800; margin: 12px 0 4px 0; color: #ffffff; line-height: 1.3;">
        ${payload.title}
      </h2>
      <p style="margin: 0; font-size: 12px; color: #94a3b8;">
        Dispatched automatically from www.xpertwebsolution.com
      </p>
    </div>

    <!-- Body -->
    <div style="padding: 28px 32px;">
      <div style="font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-wrap; background: #ffffff;">${payload.message}</div>

      ${metadataRows}

      <div style="margin: 28px 0 16px; text-align: center;">
        <a href="https://www.xpertwebsolution.com${link}" 
           style="background: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
          Open in Admin Console &rarr;
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 32px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.6;">
      <p style="margin: 0; font-weight: 700; color: #0f172a;">${COMPANY_INFO.name}</p>
      <p style="margin: 2px 0 0;">505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA</p>
      <p style="margin: 4px 0 0;">
        Web: <a href="https://www.xpertwebsolution.com" style="color: #2563eb; text-decoration: none;">www.xpertwebsolution.com</a> &bull; Phone: +91 84888 99089 &bull; Recipient: ${recipient}
      </p>
    </div>
  </div>
</body>
</html>
        `;

      const mailRes = await sendMailWithFailover({
        fromName: "Xpert Web Solution System",
        to: recipient,
        bcc: config.bccEmail && config.bccEmail !== recipient ? config.bccEmail : undefined,
        subject: `[Notification] ${payload.title} — ${COMPANY_INFO.name}`,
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
