import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";
import { jsPDF } from "jspdf";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { COMPANY_INFO } from "@/data/company";

export const XWS_LOGO_CID = "xws-logo@xpertwebsolution.com";

export function buildBrandedEmailTemplate(params: {
  title: string;
  subtitle?: string;
  badgeText?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  headerGradient?: string;
}): string {
  return `<!-- XWS_BRANDED_TEMPLATE -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${params.title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #ffffff; margin: 0; padding: 20px; color: #0f172a; text-align: left;">
  <table role="presentation" align="left" width="90%" cellspacing="0" cellpadding="0" style="width: 90%; max-width: 1100px; margin: 0; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #cbd5e1;">
    <!-- CLEAN WHITE LETTERHEAD HEADER: LEFT = ADDRESS/CONTACT, RIGHT = LOGO + NAME + SLOGAN -->
    <tr>
      <td style="background-color: #ffffff; padding: 24px 32px 16px 32px; color: #0f172a;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <!-- LEFT SIDE: LOGO + WEBSITE NAME + SLOGAN -->
            <td style="text-align: left; vertical-align: middle; width: 45%;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align: middle;">
                    <img src="cid:${XWS_LOGO_CID}" alt="${COMPANY_INFO.name}" style="height: 38px; width: auto; display: block;" />
                  </td>
                  <td style="vertical-align: middle; padding-left: 12px; text-align: left;">
                    <div style="font-size: 18px; font-weight: 800; color: #0f172a; letter-spacing: -0.2px; line-height: 1.2;">${COMPANY_INFO.name}</div>
                    <div style="font-size: 11px; font-weight: 600; color: #0369a1; margin-top: 2px;">${COMPANY_INFO.tagline}</div>
                  </td>
                </tr>
              </table>
            </td>

            <!-- RIGHT SIDE: ADDRESS & CONTACT DETAILS -->
            <td style="text-align: right; vertical-align: middle; font-size: 11.5px; color: #334155; line-height: 1.55; width: 55%;">
              <div style="font-weight: 700; color: #0f172a;">505 - Valam Hub, The Business Harbour</div>
              <div>Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India</div>
              <div style="margin-top: 3px;">
                Email: <a href="mailto:${COMPANY_INFO.email}" style="color: #1d4ed8; text-decoration: none; font-weight: 600;">${COMPANY_INFO.email}</a>
                &nbsp;&bull;&nbsp;
                Phone: <a href="tel:${COMPANY_INFO.contactNumber}" style="color: #1d4ed8; text-decoration: none; font-weight: 600;">${COMPANY_INFO.contactNumberDisplay}</a>
              </div>
              <div>
                Web: <a href="${COMPANY_INFO.website}" style="color: #1d4ed8; text-decoration: none; font-weight: 600;">www.xpertwebsolution.com</a>
              </div>
            </td>
          </tr>
        </table>

        <!-- ONE SMALL HORIZONTAL DIVIDER LINE -->
        <div style="margin-top: 16px; border-bottom: 1.5px solid #cbd5e1;"></div>

        <!-- TITLE OF THE PRODUCT / REPORT / EMAIL -->
        <div style="margin-top: 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr>
              <td style="vertical-align: middle;">
                <h1 style="margin: 0; font-size: 20px; font-weight: 800; color: #0f172a; line-height: 1.3;">${params.title}</h1>
                ${params.subtitle ? `<p style="margin: 4px 0 0; font-size: 12.5px; color: #475569;">${params.subtitle}</p>` : ""}
              </td>
              ${params.badgeText ? `<td style="text-align: right; vertical-align: middle;"><span style="display: inline-block; border: 1px solid #cbd5e1; color: #0f172a; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; padding: 4px 10px; border-radius: 999px;">${params.badgeText}</span></td>` : ""}
            </tr>
          </table>
        </div>
      </td>
    </tr>

    <!-- EMAIL BODY / DETAILS -->
    <tr>
      <td style="background-color: #ffffff; padding: 12px 32px 28px 32px; font-size: 14px; line-height: 1.65; color: #1e293b;">
        ${params.bodyHtml}
        ${params.ctaLabel && params.ctaUrl ? `
        <div style="text-align: center; margin-top: 26px;">
          <a href="${params.ctaUrl}" style="display: inline-block; background-color: #2563eb; color: #ffffff; padding: 12px 26px; border-radius: 10px; font-weight: 700; font-size: 13px; text-decoration: none;">${params.ctaLabel}</a>
        </div>` : ""}
      </td>
    </tr>

    <!-- CLEAN MINIMAL FOOTER (NO BACKGROUND COLOR, NO ADDRESS/EMAIL/PHONE) -->
    <tr>
      <td style="background-color: #ffffff; border-top: 1px solid #e2e8f0; padding: 16px 32px; text-align: center; font-size: 11px; color: #64748b; line-height: 1.6;">
        <div style="margin-bottom: 4px;">
          <img src="cid:${XWS_LOGO_CID}" alt="${COMPANY_INFO.name}" style="height: 18px; width: auto; display: inline-block; vertical-align: middle; margin-right: 6px;" />
          <strong style="color: #0f172a; font-size: 12px; vertical-align: middle;">${COMPANY_INFO.name}</strong>
          <span style="color: #0369a1; font-weight: 600; vertical-align: middle;"> &bull; ${COMPANY_INFO.tagline}</span>
        </div>
        <p style="margin: 2px 0 0; color: #94a3b8; font-size: 10px;">
          &copy; ${new Date().getFullYear()} ${COMPANY_INFO.name}. All rights reserved. &bull;
          <a href="${COMPANY_INFO.website}" style="color: #1d4ed8; text-decoration: none;">www.xpertwebsolution.com</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function getLogoAttachmentIfExists() {
  try {
    const preferredPath = path.join(process.cwd(), "public", "logo-xpertwebsolution.png");
    const fallbackPath = path.join(process.cwd(), "public", "logo.png");
    const logoPath = fs.existsSync(preferredPath) ? preferredPath : fallbackPath;
    if (fs.existsSync(logoPath)) {
      return {
        filename: "logo-xpertwebsolution.png",
        path: logoPath,
        cid: XWS_LOGO_CID,
      };
    }
  } catch {}
  return null;
}

export function cleanEmailSubject(subject: string): string {
  const acronyms = new Set(["OTP", "API", "PDF", "SEO", "URL", "CRM", "HR", "2FA", "IP", "SMTP", "DB", "UI", "AI", "PIN", "SLA"]);
  let out = String(subject || "")
    .replace(/\[([^\]]+)\]\s*/g, "$1: ")
    .replace(/:\s*:/g, ":")
    .trim();
  // Convert UPPER_SNAKE_CASE or snake_case tokens (containing '_') to clean Title Case words
  out = out.replace(/\b[A-Za-z0-9]+(?:_[A-Za-z0-9]+)+\b/g, (token) =>
    token
      .split("_")
      .filter(Boolean)
      .map((w) => {
        const up = w.toUpperCase();
        if (acronyms.has(up)) return up;
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      })
      .join(" ")
  );
  return out.replace(/:\s*$/, "").trim();
}

function normalizeBrandedHtmlAndAttachments(html: string, subject: string, existingAttachments?: any[]) {
  let finalHtml = html || "";
  if (!finalHtml.includes("XWS_BRANDED_TEMPLATE")) {
    const bodyMatch = finalHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    let innerHtml = bodyMatch ? bodyMatch[1] : finalHtml;
    // Strip legacy outer dark/colored headers & footers so emails never render a double header
    innerHtml = innerHtml
      .replace(/<div\s+class=["']header["'][^>]*>[\s\S]*?(?=<div\s+class=["']content["'][^>]*>)/i, "")
      .replace(/<div\s+class=["']footer["'][^>]*>[\s\S]*?<\/div>\s*(?:<\/div>\s*)?$/i, "")
      .replace(/max-width:\s*(?:580|600|620|640|680|700)px/gi, "width: 100%; max-width: 100%")
      .replace(/https:\/\/www\.xpertwebsolution\.com\/logo\.png/gi, `cid:${XWS_LOGO_CID}`);
    const cleanTitle = cleanEmailSubject(subject)
      .replace(/\s*[—–-]\s*Xpert Web Solution.*$/i, "")
      .trim() || COMPANY_INFO.name;
    finalHtml = buildBrandedEmailTemplate({
      title: cleanTitle,
      badgeText: "Official Notification",
      bodyHtml: innerHtml,
    });
  } else {
    finalHtml = finalHtml.replace(/https:\/\/www\.xpertwebsolution\.com\/logo\.png/gi, `cid:${XWS_LOGO_CID}`);
  }

  const attachments = Array.isArray(existingAttachments) ? [...existingAttachments] : [];
  if (finalHtml.includes(`cid:${XWS_LOGO_CID}`) && !attachments.some((a) => a?.cid === XWS_LOGO_CID)) {
    const logoAtt = getLogoAttachmentIfExists();
    if (logoAtt) attachments.push(logoAtt);
  }
  return { finalHtml, attachments };
}

export interface SmtpProviderDetails {
  host: string;
  port: number;
  user: string;
  pass: string;
  fromEmail: string;
}

export interface SmtpConfig {
  provider: "server" | "gmail";
  host: string;
  port: number;
  user: string;
  pass: string;
  fromEmail: string;
  inquiryRecipientEmail: string;
  bccEmail?: string;
  emailNotificationsEnabled: boolean;
  server: SmtpProviderDetails;
  gmail: SmtpProviderDetails;
}

export async function getSmtpConfig(forcedProvider?: "server" | "gmail"): Promise<SmtpConfig> {
  const defaults = {
    server: {
      host: "mail.xpertwebsolution.com",
      port: 465,
      user: "noreply@xpertwebsolution.com",
      pass: "XpertWebSolution1@",
      fromEmail: "noreply@xpertwebsolution.com",
    },
    gmail: {
      host: "smtp.gmail.com",
      port: 465,
      user: "xpertwebsolution@gmail.com",
      pass: "XpertWebSolution1@",
      fromEmail: "xpertwebsolution@gmail.com",
    },
  };

  try {
    const rows: any[] = await queryDb(
      "SELECT setting_key, setting_value FROM system_settings WHERE setting_key LIKE '%smtp%' OR setting_key LIKE '%inquiry%' OR setting_key = 'admin_email' OR setting_key = 'bcc_email' OR setting_key = 'email_notifications_enabled'"
    );

    const s: Record<string, string> = {};
    for (const r of rows) {
      s[r.setting_key] = r.setting_value ?? "";
    }

    const hasRecipientKey = Object.prototype.hasOwnProperty.call(s, "inquiry_recipient_email");
    const recipient = hasRecipientKey
      ? (s.inquiry_recipient_email || "").trim()
      : process.env.ADMIN_EMAIL || "vagheladevr@gmail.com";

    const hasBccKey = Object.prototype.hasOwnProperty.call(s, "bcc_email");
    const bcc = hasBccKey ? (s.bcc_email || "").trim() : "xpertwebsolution@gmail.com";

    const emailNotificationsEnabled =
      s.email_notifications_enabled !== "false" && s.email_notifications_enabled !== "0";

    const provider: "server" | "gmail" = (s.smtp_provider === "gmail" ? "gmail" : "server");

    const serverDetails: SmtpProviderDetails = {
      host: s.server_smtp_host || s.smtp_host || defaults.server.host,
      port: Number(s.server_smtp_port || s.smtp_port) || defaults.server.port,
      user: s.server_smtp_user || s.smtp_user || defaults.server.user,
      pass: s.server_smtp_pass || s.smtp_pass || defaults.server.pass,
      fromEmail: s.server_smtp_from_email || s.smtp_from_email || s.smtp_user || defaults.server.fromEmail,
    };

    const gmailDetails: SmtpProviderDetails = {
      host: s.gmail_smtp_host || defaults.gmail.host,
      port: Number(s.gmail_smtp_port) || defaults.gmail.port,
      user: s.gmail_smtp_user || defaults.gmail.user,
      pass: s.gmail_smtp_pass || defaults.gmail.pass,
      fromEmail: s.gmail_smtp_from_email || s.gmail_smtp_user || defaults.gmail.fromEmail,
    };

    const activeProvider = forcedProvider || provider;
    const activeDetails = activeProvider === "gmail" ? gmailDetails : serverDetails;

    return {
      provider: activeProvider,
      host: activeDetails.host,
      port: activeDetails.port,
      user: activeDetails.user,
      pass: activeDetails.pass,
      fromEmail: activeDetails.fromEmail,
      inquiryRecipientEmail: recipient,
      bccEmail: bcc,
      emailNotificationsEnabled,
      server: serverDetails,
      gmail: gmailDetails,
    };
  } catch (err) {
    const activeProvider = forcedProvider || "server";
    const activeDetails = activeProvider === "gmail" ? defaults.gmail : defaults.server;
    return {
      provider: activeProvider,
      host: activeDetails.host,
      port: activeDetails.port,
      user: activeDetails.user,
      pass: activeDetails.pass,
      fromEmail: activeDetails.fromEmail,
      inquiryRecipientEmail: "vagheladevr@gmail.com",
      bccEmail: "xpertwebsolution@gmail.com",
      emailNotificationsEnabled: true,
      server: defaults.server,
      gmail: defaults.gmail,
    };
  }
}

export function createTransporterFor(details: SmtpProviderDetails) {
  return nodemailer.createTransport({
    host: details.host,
    port: details.port,
    secure: details.port === 465,
    auth: {
      user: details.user,
      pass: details.pass,
    },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });
}

function createTransporter(config: SmtpConfig) {
  return createTransporterFor({
    host: config.host,
    port: config.port,
    user: config.user,
    pass: config.pass,
    fromEmail: config.fromEmail,
  });
}

export interface SendMailOptions {
  fromName?: string;
  to: string | string[];
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  html: string;
  text?: string;
  attachments?: any[];
  forcedProvider?: "server" | "gmail";
}

export interface SendMailResult {
  success: boolean;
  provider: "server" | "gmail";
  failedOver: boolean;
  messageId?: string;
  primaryError?: string;
}

function mergeBccRecipients(explicitBcc?: string | string[], globalBcc?: string): string | undefined {
  const list: string[] = [];
  const pushItems = (val?: string | string[]) => {
    if (!val) return;
    const arr = Array.isArray(val) ? val : val.split(",");
    for (const item of arr) {
      const clean = item.trim();
      if (clean && clean.includes("@") && !list.some((x) => x.toLowerCase() === clean.toLowerCase())) {
        list.push(clean);
      }
    }
  };
  pushItems(explicitBcc);
  pushItems(globalBcc);
  return list.length > 0 ? list.join(", ") : undefined;
}

export async function sendMailWithFailover(options: SendMailOptions): Promise<SendMailResult> {
  const config = await getSmtpConfig(options.forcedProvider);
  const primaryKey: "server" | "gmail" = options.forcedProvider || config.provider;
  const secondaryKey: "server" | "gmail" = primaryKey === "gmail" ? "server" : "gmail";

  const primaryDetails = primaryKey === "gmail" ? config.gmail : config.server;
  const secondaryDetails = secondaryKey === "gmail" ? config.gmail : config.server;
  const defaultFromName = options.fromName || COMPANY_INFO.name;
  const resolvedBcc = mergeBccRecipients(options.bcc, config.bccEmail);
  const sanitizedSubject = cleanEmailSubject(options.subject);
  const { finalHtml, attachments } = normalizeBrandedHtmlAndAttachments(
    options.html,
    sanitizedSubject,
    options.attachments
  );

  // 1. Attempt Primary Provider
  try {
    const primaryTransporter = createTransporterFor(primaryDetails);
    const from = `"${defaultFromName}" <${primaryDetails.fromEmail || primaryDetails.user}>`;

    const info = await primaryTransporter.sendMail({
      from,
      to: options.to,
      replyTo: options.replyTo,
      cc: options.cc,
      bcc: resolvedBcc,
      subject: sanitizedSubject,
      html: finalHtml,
      text: options.text,
      attachments,
    });

    return {
      success: true,
      provider: primaryKey,
      failedOver: false,
      messageId: info.messageId,
    };
  } catch (primaryErr: any) {
    console.warn(
      `Primary SMTP Engine [${primaryKey}] failed: ${primaryErr.message}. Executing automatic Vice-Versa failover to [${secondaryKey}]...`
    );

    // 2. Automatic Vice-Versa Failover to Secondary Provider
    try {
      const secondaryTransporter = createTransporterFor(secondaryDetails);
      const secondaryFrom = `"${defaultFromName}" <${secondaryDetails.fromEmail || secondaryDetails.user}>`;

      const failoverInfo = await secondaryTransporter.sendMail({
        from: secondaryFrom,
        to: options.to,
        replyTo: options.replyTo,
        cc: options.cc,
        bcc: resolvedBcc,
        subject: sanitizedSubject,
        html: finalHtml,
        text: options.text,
        attachments,
      });

      console.log(`Auto-failover to [${secondaryKey}] SUCCEEDED! MessageId: ${failoverInfo.messageId}`);
      return {
        success: true,
        provider: secondaryKey,
        failedOver: true,
        primaryError: primaryErr.message,
        messageId: failoverInfo.messageId,
      };
    } catch (secondaryErr: any) {
      console.error(
        `Both SMTP Engines failed! Primary (${primaryKey}): ${primaryErr.message} | Secondary (${secondaryKey}): ${secondaryErr.message}`
      );
      throw new Error(
        `Email delivery failed on both SMTP engines. ${primaryKey}: ${primaryErr.message} | ${secondaryKey}: ${secondaryErr.message}`
      );
    }
  }
}

// 1. SEND CONTACT FORM INQUIRY (To vagheladevr@gmail.com from noreply@xpertwebsolution.com)
export interface ContactInquiryParams {
  fullName: string;
  email: string;
  phone: string;
  organization?: string;
  projectType: string;
  timeline?: string;
  budget?: string;
  message: string;
  inquiryId?: string;
}

export async function sendContactInquiryEmail(params: ContactInquiryParams) {
  const config = await getSmtpConfig();
  const recipient = config.inquiryRecipientEmail || "vagheladevr@gmail.com";
  const inquiryRef = params.inquiryId || "XWS-" + Math.floor(100000 + Math.random() * 900000);

  const subject = `[New Project Inquiry] ${params.projectType} — ${params.fullName} [Ref: ${inquiryRef}]`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b; }
    .container { max-width: 650px; margin: 0; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
    .header { background: linear-gradient(135deg, #090e1a 0%, #1e3a8a 100%); padding: 32px; color: #ffffff; }
    .brand-title { font-size: 20px; font-weight: 800; letter-spacing: -0.5px; color: #ffffff; margin-bottom: 8px; }
    .badge { background: #2563eb; color: #ffffff; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: inline-block; }
    .title { font-size: 22px; font-weight: 800; margin: 12px 0 4px 0; }
    .content { padding: 32px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px; margin-bottom: 20px; }
    .meta-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e2e8f0; font-size: 13px; }
    .meta-label { color: #64748b; font-weight: 600; }
    .meta-val { color: #0f172a; font-weight: 700; font-family: monospace; }
    .msg-box { background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; font-size: 14px; line-height: 1.6; color: #334155; white-space: pre-wrap; }
    .footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 32px; font-size: 11px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
        <div style="background: #ffffff; padding: 6px 12px; border-radius: 10px;">
          <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 32px; width: auto; display: block;" />
        </div>
        <span class="badge">Inbound Client Lead</span>
      </div>
      <div class="title">${params.fullName}</div>
      <div style="font-size: 13px; color: #93c5fd; font-family: monospace;">Ref: ${inquiryRef} &bull; Received: ${new Date().toLocaleString()}</div>
    </div>

    <div class="content">
      <div class="card">
        <div class="meta-row">
          <span class="meta-label">Client Name:</span>
          <span class="meta-val">${params.fullName}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Email Address:</span>
          <span class="meta-val"><a href="mailto:${params.email}" style="color: #2563eb; text-decoration: none;">${params.email}</a></span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Mobile Number:</span>
          <span class="meta-val"><a href="tel:${params.phone}" style="color: #2563eb; text-decoration: none;">${params.phone}</a></span>
        </div>
        ${params.organization ? `
        <div class="meta-row">
          <span class="meta-label">Company / Org:</span>
          <span class="meta-val">${params.organization}</span>
        </div>` : ""}
        <div class="meta-row">
          <span class="meta-label">Selected Service:</span>
          <span class="meta-val">${params.projectType}</span>
        </div>
        ${params.timeline ? `
        <div class="meta-row">
          <span class="meta-label">Target Timeline:</span>
          <span class="meta-val">${params.timeline}</span>
        </div>` : ""}
        ${params.budget ? `
        <div class="meta-row">
          <span class="meta-label">Budget Range:</span>
          <span class="meta-val">${params.budget}</span>
        </div>` : ""}
      </div>

      <div style="margin-bottom: 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569;">
        Project Requirements / Client Message:
      </div>
      <div class="msg-box">${params.message}</div>

      <div style="margin-top: 24px; text-align: center;">
        <a href="https://www.xpertwebsolution.com/admin" 
           style="background: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
          Open Admin Lead Dashboard &rarr;
        </a>
      </div>
    </div>

    <div class="footer">
      <strong>XPERT WEB SOLUTION</strong> &bull; Automated Enterprise Lead Dispatcher<br>
      Recipient: <strong>${recipient}</strong> &bull; Confidential &copy; ${new Date().getFullYear()}
    </div>
  </div>
</body>
</html>
  `;

  let sentViaSmtp = false;
  let smtpError: string | null = null;
  let usedProvider: string = config.provider;

  try {
    const result = await sendMailWithFailover({
      fromName: "Xpert Web Solution Inquiries",
      to: recipient,
      replyTo: params.email,
      bcc: config.bccEmail,
      subject,
      html: htmlBody,
    });
    sentViaSmtp = true;
    usedProvider = result.provider;
    console.log(`[SMTP SUCCESS] Inbound inquiry email delivered to ${recipient} via ${result.provider}`);
  } catch (err: any) {
    smtpError = err.message;
    console.warn(`[SMTP DISPATCH NOTICE] ${err.message}. Logging inquiry.`);
  }

  // Also record notification in database table
  try {
    await executeDb(
      `INSERT INTO notifications (type, module, title, message, link, is_read, created_at)
       VALUES ('inquiry', 'inquiry', ?, ?, '/admin', 0, NOW())`,
      [
        `New Inquiry from ${params.fullName}`,
        `${params.projectType}: ${params.message.slice(0, 80)}... (Ph: ${params.phone})`,
      ]
    );
  } catch (dbErr) {
    console.warn("Could not write inquiry notification:", dbErr);
  }

  return {
    success: true,
    inquiryRef,
    sentViaSmtp,
    recipient,
    subject,
    provider: usedProvider,
    smtpError,
  };
}

// 2. SEND DOMAIN & HOSTING FORMAL QUOTATION EMAIL
export interface DomainQuotationEmailParams {
  quotationNumber: string;
  domainName: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  domainType?: string;
  domainFee?: number;
  domainServiceLabel?: string;
  hostingPlanName?: string;
  hostingPlanPrice?: number;
  durationYears?: number;
  subtotal?: number;
  discountAmount?: number;
  gstAmount?: number;
  totalAmount?: number;
  totalPayable?: number;
  target: "admin" | "client";
}

export async function sendDomainQuotationEmail(params: DomainQuotationEmailParams) {
  const config = await getSmtpConfig();
  const recipient =
    params.target === "client" ? params.clientEmail : config.inquiryRecipientEmail || "vagheladevr@gmail.com";
  const ccEmail = params.target === "client" ? config.inquiryRecipientEmail : undefined;

  const subject = `[Quotation ${params.quotationNumber}] ${params.domainName} — ${COMPANY_INFO.name}`;
  const formattedTotal = Number(params.totalAmount || 0).toLocaleString("en-IN");
  const formattedPlan = Number(params.hostingPlanPrice || 0).toLocaleString("en-IN");
  const formattedDiscount = Number(params.discountAmount || 0).toLocaleString("en-IN");

  const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; margin: 0; padding: 24px; color: #e2e8f0; }
    .container { max-width: 680px; margin: 0; background: #0f172a; border-radius: 20px; overflow: hidden; border: 1px solid #1e293b; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
    .header { background: linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%); padding: 36px 32px; color: #ffffff; }
    .title { font-size: 24px; font-weight: 800; margin: 8px 0 0 0; }
    .badge { background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; display: inline-block; }
    .content { padding: 32px; }
    .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px; }
    .meta-table td { padding: 10px 0; border-bottom: 1px solid #1e293b; }
    .meta-label { color: #94a3b8; font-weight: 600; width: 40%; }
    .meta-value { color: #ffffff; font-weight: 700; }
    .pricing-card { background: #1e293b; border: 1px solid #334155; border-radius: 14px; padding: 20px; margin-bottom: 24px; }
    .price-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; color: #cbd5e1; }
    .price-total { display: flex; justify-content: space-between; padding: 14px 0 0 0; border-top: 2px solid #334155; font-size: 18px; font-weight: 800; color: #38bdf8; }
    .bank-box { background: #0c1322; border: 1px dashed #3b82f6; border-radius: 12px; padding: 18px; margin-bottom: 24px; }
    .footer { background: #020617; border-top: 1px solid #1e293b; padding: 24px 32px; font-size: 11px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <div style="background: #ffffff; padding: 6px 14px; border-radius: 10px;">
          <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 32px; width: auto; display: block;" />
        </div>
        <span class="badge">Official Proforma Quotation</span>
      </div>
      <div class="title">${params.domainName}</div>
      <div style="font-size: 13px; color: #bfdbfe; font-family: monospace; margin-top: 4px;">
        Quote No: ${params.quotationNumber} &bull; Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
      </div>
    </div>

    <div class="content">
      <table class="meta-table">
        <tr>
          <td class="meta-label">Client Name:</td>
          <td class="meta-value">${params.clientName}</td>
        </tr>
        <tr>
          <td class="meta-label">Client Email:</td>
          <td class="meta-value"><a href="mailto:${params.clientEmail}" style="color: #38bdf8; text-decoration: none;">${params.clientEmail}</a></td>
        </tr>
        ${params.clientPhone ? `
        <tr>
          <td class="meta-label">Client Phone:</td>
          <td class="meta-value">${params.clientPhone}</td>
        </tr>` : ""}
        <tr>
          <td class="meta-label">Package Type:</td>
          <td class="meta-value">${params.domainType || "Domain + Hosting plan A"}</td>
        </tr>
        <tr>
          <td class="meta-label">Hosting Infrastructure:</td>
          <td class="meta-value">${params.hostingPlanName || "Standard Plan (Cloud Hosting)"}</td>
        </tr>
        <tr>
          <td class="meta-label">Registration Period:</td>
          <td class="meta-value">${params.durationYears || 1} Year(s) High-Availability Tier</td>
        </tr>
      </table>

      <div class="pricing-card">
        <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #94a3b8; margin-bottom: 8px;">
          Cost Breakdown & Taxes
        </div>
        <div class="price-row">
          <span>Domain Registration (1st Year):</span>
          <span style="font-family: monospace;">₹3,500</span>
        </div>
        <div class="price-row">
          <span>${params.hostingPlanName || "Standard Cloud Hosting"} (${params.durationYears || 1} Year):</span>
          <span style="font-family: monospace;">₹${formattedPlan}</span>
        </div>
        ${Number(params.discountAmount || 0) > 0 ? `
        <div class="price-row" style="color: #4ade80;">
          <span>Applied Partner Discount:</span>
          <span style="font-family: monospace;">-₹${formattedDiscount}</span>
        </div>` : ""}
        <div class="price-row">
          <span>Applicable GST (18%):</span>
          <span style="font-family: monospace;">Included / Detailed on Tax Invoice</span>
        </div>
        <div class="price-total">
          <span>Net Total Payable:</span>
          <span style="font-family: monospace;">₹${formattedTotal}</span>
        </div>
      </div>

      <div class="bank-box">
        <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #60a5fa; margin-bottom: 10px;">
          Official Bank Account for Remittance (NEFT / RTGS / IMPS)
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 12px;">
          <div>
            <div style="color: #94a3b8; font-size: 11px;">Beneficiary Name</div>
            <div style="font-weight: 700; color: #ffffff;">VAGHELA DIPALI DHARMENDRASINH</div>
          </div>
          <div>
            <div style="color: #94a3b8; font-size: 11px;">Account Number</div>
            <div style="font-weight: 700; color: #38bdf8; font-family: monospace;">9192000100012502</div>
          </div>
          <div>
            <div style="color: #94a3b8; font-size: 11px;">IFSC Code</div>
            <div style="font-weight: 700; color: #ffffff; font-family: monospace;">PUNB0919200</div>
          </div>
          <div>
            <div style="color: #94a3b8; font-size: 11px;">Branch</div>
            <div style="font-weight: 700; color: #ffffff;">TARSALI, VADODARA</div>
          </div>
        </div>
      </div>

      <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin-bottom: 0;">
        <strong>Payment Terms:</strong> 100% advance against proforma quotation. Transfer amount via NEFT / RTGS / UPI to the bank details above and reply with the transaction UTR number to <strong>dev@xpertwebsolution.com</strong>.
      </p>
    </div>

    <div class="footer">
      <strong>${COMPANY_INFO.name}</strong> &bull; Custom Software, Web & Cloud Engineering<br>
      Vadodara, Gujarat, India &bull; Phone: ${COMPANY_INFO.contactNumberDisplay}<br>
      Confidential &copy; ${new Date().getFullYear()}
    </div>
  </div>
</body>
</html>
  `;

  let sentViaSmtp = false;
  let smtpError: string | null = null;
  let usedProvider = config.provider;

  try {
    const result = await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Billing`,
      to: recipient,
      cc: ccEmail,
      bcc: config.bccEmail,
      subject,
      html: htmlBody,
    });
    sentViaSmtp = true;
    usedProvider = result.provider;
    console.log(`[SMTP SUCCESS] Domain quote sent to ${recipient} via ${result.provider} (CC: ${ccEmail || "none"})`);
  } catch (err: any) {
    smtpError = err.message;
    console.warn(`[SMTP DISPATCH NOTICE] ${err.message}.`);
  }

  return {
    success: true,
    sentViaSmtp,
    recipient,
    cc: ccEmail,
    subject,
    provider: usedProvider,
    smtpError,
  };
}

// 3. SEND TEST SMTP EMAIL (Supports Server, Gmail, or Active Engine)
export async function sendTestSmtpEmail(testRecipient?: string, provider?: "server" | "gmail") {
  const config = await getSmtpConfig(provider);
  const targetProvider = provider || config.provider;
  const targetDetails = targetProvider === "gmail" ? config.gmail : config.server;
  const targetEmail = testRecipient || config.inquiryRecipientEmail || "vagheladevr@gmail.com";

  const diag = {
    provider: targetProvider,
    host: targetDetails.host,
    port: targetDetails.port,
    user: targetDetails.user,
    fromEmail: targetDetails.fromEmail,
    targetEmail,
  };

  try {
    const transporter = createTransporterFor(targetDetails);
    await transporter.verify();

    const testTrackingRef = `XWS-TEST-${Date.now()}`;
    const testSubject = `[SMTP Test OK] Xpert Web Solution (${targetProvider.toUpperCase()} Engine)`;
    const testHtml = buildBrandedEmailTemplate({
      title: "SMTP Test Verification Successful",
      subtitle: `${targetProvider === "gmail" ? "Gmail SMTP" : "Server SMTP Mail Relay"} Engine`,
      badgeText: targetProvider.toUpperCase(),
      bodyHtml: `
        <p style="font-size: 14px; color: #334155;">This verification email confirms that the <strong>${targetProvider === "gmail" ? "Gmail SMTP" : "Server SMTP Mail Relay"}</strong> engine is fully operational and delivering outbound emails with attachments and branded layout.</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Engine:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${targetProvider.toUpperCase()}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">SMTP Host:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${targetDetails.host}:${targetDetails.port}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Sender Account:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${targetDetails.user}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Recipient:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${targetEmail}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Tracking Ref:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 11px;">${testTrackingRef}</td></tr>
          <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Timestamp:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${new Date().toLocaleString()}</td></tr>
        </table>
      `,
    });
    const { finalHtml, attachments } = normalizeBrandedHtmlAndAttachments(testHtml, testSubject);

    const info = await transporter.sendMail({
      from: `"Xpert Web Solution System" <${targetDetails.fromEmail || targetDetails.user}>`,
      to: targetEmail,
      bcc: config.bccEmail,
      subject: testSubject,
      html: finalHtml,
      attachments,
    });

    return {
      success: true,
      message: `Test email successfully dispatched to ${targetEmail} via ${targetProvider.toUpperCase()} SMTP (${targetDetails.host}:${targetDetails.port})!`,
      details: {
        ...diag,
        messageId: info.messageId,
      },
    };
  } catch (err: any) {
    let hint = "";
    if (targetProvider === "gmail" && (err.message?.includes("Application-specific password") || err.code === "EAUTH")) {
      hint = "Google 2-Step Verification is active on xpertwebsolution@gmail.com. Google requires a 16-character App Password (generate at https://myaccount.google.com/apppasswords).";
    }

    return {
      success: false,
      message: `Connection failed on ${targetProvider.toUpperCase()} SMTP (${targetDetails.host}:${targetDetails.port}): ${err.message}`,
      error: err.message,
      code: err.code,
      hint,
      details: diag,
    };
  }
}

// 4. SEND PROJECT INVOICE EMAIL
export interface InvoiceEmailParams {
  toEmail: string;
  clientName: string;
  clientCompany?: string;
  invoiceNumber: string;
  invoiceDate: string;
  billingMonth: string;
  projectName: string;
  amount: number;
  description: string;
  comments?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
  bankIfsc?: string;
  bankBranch?: string;
  receiverAddress?: string;
  ccAdminEmail?: string;
  notes?: string;
  items?: Array<{ description: string; amount: number }>;
}

export function buildInvoicePdfBuffer(params: InvoiceEmailParams): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const formattedAmt = `INR ${Number(params.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  // Load logo PNG if available
  try {
    const logoPath = path.join(process.cwd(), "public", "logo-xpertwebsolution.png");
    if (fs.existsSync(logoPath)) {
      const b64 = fs.readFileSync(logoPath).toString("base64");
      doc.addImage(`data:image/png;base64,${b64}`, "PNG", 14, 12, 16, 11);
    }
  } catch {}

  // Header Left: Logo + Company Name + Slogan
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text(COMPANY_INFO.name, 33, 16.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(2, 132, 199);
  doc.text("Smart Web & AI Innovation", 33, 21.5);

  // Header Right: Address + Email + Phone + Web
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("505 - Valam Hub, The Business Harbour", 196, 14, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setTextColor(51, 65, 85);
  doc.text("Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India", 196, 18.5, { align: "right" });
  doc.text(`Email: ${COMPANY_INFO.email} | Phone: ${COMPANY_INFO.contactNumberDisplay}`, 196, 23, { align: "right" });
  doc.text("Web: www.xpertwebsolution.com", 196, 27.5, { align: "right" });

  // Header separator line
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(14, 32, 196, 32);

  // Centered Bold Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  const titleText = `INVOICE FOR ${(params.projectName || "IT SOFTWARE SUPPORT").toUpperCase()} (${params.billingMonth})`;
  doc.text(titleText, 105, 42, { align: "center", maxWidth: 180 });

  // INVOICE NO, DATE, BILLING MONTH (right side)
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(14, 48, 196, 48);
  doc.setFontSize(10.5);
  doc.setFont("helvetica", "normal");
  doc.text("INVOICE NO:", 118, 54);
  doc.setFont("helvetica", "bold");
  doc.text(params.invoiceNumber, 196, 54, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text("DATE:", 118, 60);
  doc.setFont("helvetica", "bold");
  doc.text(params.invoiceDate, 196, 60, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text("BILLING MONTH:", 118, 66);
  doc.setFont("helvetica", "bold");
  doc.text(params.billingMonth, 196, 66, { align: "right" });
  doc.line(14, 70, 196, 70);

  // Itemized Table Header
  let y = 80;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(14, y - 5, 196, y - 5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text("SR", 18, y);
  doc.text("DESCRIPTION", 32, y);
  doc.text("AMOUNT (INR)", 194, y, { align: "right" });
  doc.line(14, y + 3, 196, y + 3);

  // Table Rows (supports multiple line items)
  const pdfItems =
    Array.isArray(params.items) && params.items.length > 0
      ? params.items
      : [{ description: params.description || params.projectName || "IT Software Support", amount: Number(params.amount || 0) }];
  const pdfTotalAmt = pdfItems.reduce((sum, it) => sum + Number(it.amount || 0), 0);
  const formattedTotalAmt = `INR ${pdfTotalAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

  y += 10;
  doc.setFontSize(10.5);
  pdfItems.forEach((item, idx) => {
    doc.setFont("helvetica", "bold");
    doc.text(String(idx + 1), 18, y);
    const descLines = doc.splitTextToSize(item.description || "IT Software Support", 115);
    doc.text(descLines, 32, y);
    const rowAmt = `INR ${Number(item.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
    doc.text(rowAmt, 194, y, { align: "right" });
    y += Math.max(8, descLines.length * 5) + 4;
  });

  // Total Row
  doc.setDrawColor(203, 213, 225);
  doc.line(14, y - 4, 196, y - 4);
  doc.setFont("helvetica", "bold");
  doc.text("TOTAL AMOUNT (INR):", 145, y + 2, { align: "right" });
  doc.text(formattedTotalAmt, 194, y + 2, { align: "right" });
  doc.line(14, y + 6, 196, y + 6);
  y += 14;

  // Bank Details (Bold heading + colon aligned)
  if (params.bankAccountNo) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("BANK DETAILS", 14, y);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, y + 2.5, 196, y + 2.5);
    y += 9;

    const bankRows: Array<[string, string]> = [
      ["Account No", params.bankAccountNo || "9192000100012502"],
      ["Account Name", params.bankAccountName || "VAGHELA DIPALI DHARMENDRASINH"],
      ["IFSC CODE", params.bankIfsc || "PUNB0919200"],
      ["Branch", params.bankBranch || "TARSALI"],
    ];
    doc.setFontSize(10.5);
    for (const [label, val] of bankRows) {
      doc.setFont("helvetica", "normal");
      doc.text(label, 14, y);
      doc.text(":", 48, y);
      doc.setFont("helvetica", "bold");
      doc.text(val, 52, y);
      y += 6.5;
    }
    y += 6;
  }

  // Notes after Bank Details
  const invoiceNotes =
    params.notes ||
    "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.";
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  const noteLines = doc.splitTextToSize(`NOTES: ${invoiceNotes}`, 176);
  doc.text(noteLines, 14, y);
  y += noteLines.length * 5 + 4;

  // Bottom divider line
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.6);
  doc.line(14, Math.max(y + 6, 265), 196, Math.max(y + 6, 265));

  return Buffer.from(doc.output("arraybuffer"));
}

export async function sendInvoiceEmail(params: InvoiceEmailParams) {
  const config = await getSmtpConfig();
  const subject = `Invoice ${params.invoiceNumber} (${params.billingMonth}) - ${COMPANY_INFO.name}`;
  const emailItems =
    Array.isArray(params.items) && params.items.length > 0
      ? params.items
      : [{ description: params.description || params.projectName || "IT Software Support", amount: Number(params.amount || 0) }];
  const totalAmount = emailItems.reduce((sum, it) => sum + Number(it.amount || 0), 0);
  const formattedAmt = `₹${totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
  const emailItemRowsHtml = emailItems
    .map(
      (it, idx) => `
                  <tr style="border-bottom:1px solid #e2e8f0;">
                    <td style="padding:12px;font-weight:700;">${idx + 1}</td>
                    <td style="padding:12px;">
                      <strong style="color:#0f172a;">${it.description}</strong>
                    </td>
                    <td style="padding:12px;text-align:right;font-weight:700;color:#0f172a;">₹${Number(it.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</td>
                  </tr>`
    )
    .join("");
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.xpertwebsolution.com").replace(/\/+$/, "");

  const html = `<!-- XWS_BRANDED_TEMPLATE -->
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:16px 0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#ffffff;">
    <tr>
      <td align="center" style="padding:8px 12px;">
        <table role="presentation" width="90%" cellspacing="0" cellpadding="0" style="width:90%;max-width:920px;background-color:#ffffff;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;">
          <!-- Header: Logo + Company Name on same line (Left) | Address + Contact (Right) -->
          <tr>
            <td style="padding:22px 26px 14px 26px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="left" valign="middle" style="width:56%;">
                    <table role="presentation" cellspacing="0" cellpadding="0">
                      <tr>
                        <td valign="middle" style="padding-right:12px;">
                          <img src="${siteUrl}/logo-xpertwebsolution.png" alt="${COMPANY_INFO.name}" style="height:44px;width:auto;display:block;" />
                        </td>
                        <td valign="middle">
                          <div style="font-size:14px;font-weight:700;color:#0f172a;line-height:1.2;">${COMPANY_INFO.name}</div>
                          <div style="font-size:14px;font-weight:600;color:#0284c7;margin-top:2px;">Smart Web &amp; AI Innovation</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="top" style="width:44%;font-size:14px;line-height:1.5;color:#334155;">
                    <div style="font-weight:700;color:#0f172a;">505 - Valam Hub, The Business Harbour</div>
                    <div>Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India</div>
                    <div>Email: ${COMPANY_INFO.email} | Phone: ${COMPANY_INFO.contactNumberDisplay}</div>
                    <div>Web: www.xpertwebsolution.com</div>
                  </td>
                </tr>
              </table>
              <div style="border-top:2px solid #0f172a;margin-top:14px;padding-top:14px;text-align:center;">
                <div style="font-size:14px;font-weight:700;color:#0f172a;text-transform:uppercase;letter-spacing:0.4px;">
                  INVOICE FOR ${params.projectName} (${params.billingMonth})
                </div>
              </div>
            </td>
          </tr>

          <!-- INVOICE NO, DATE, BILLING MONTH (right side) -->
          <tr>
            <td style="padding:4px 26px 18px 26px;background-color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;font-size:14px;color:#0f172a;padding:8px 0;">
                <tr>
                  <td align="right">
                    <table role="presentation" cellspacing="0" cellpadding="0" style="font-size:14px;color:#0f172a;">
                      <tr>
                        <td style="padding:3px 16px 3px 0;font-weight:600;color:#334155;">INVOICE NO:</td>
                        <td align="right" style="padding:3px 0;font-weight:700;color:#0f172a;">${params.invoiceNumber}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 16px 3px 0;font-weight:600;color:#334155;">DATE:</td>
                        <td align="right" style="padding:3px 0;font-weight:700;color:#0f172a;">${params.invoiceDate}</td>
                      </tr>
                      <tr>
                        <td style="padding:3px 16px 3px 0;font-weight:600;color:#334155;">BILLING MONTH:</td>
                        <td align="right" style="padding:3px 0;font-weight:700;color:#0f172a;">${params.billingMonth}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- Itemized Table (SR, Description, Amount) -->
              <table width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-top:16px;border:1px solid #cbd5e1;font-size:14px;">
                <thead>
                  <tr style="border-bottom:2px solid #0f172a;color:#0f172a;text-align:left;background-color:#ffffff;">
                    <th style="padding:10px 12px;width:48px;">SR</th>
                    <th style="padding:10px 12px;">Description</th>
                    <th style="padding:10px 12px;text-align:right;">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody>
${emailItemRowsHtml}
                  <tr>
                    <td colspan="2" style="padding:12px;text-align:right;font-weight:700;color:#0f172a;">TOTAL AMOUNT (INR):</td>
                    <td style="padding:12px;text-align:right;font-weight:700;font-size:14px;color:#0f172a;">${formattedAmt}</td>
                  </tr>
                </tbody>
              </table>

              ${params.bankAccountNo ? `
              <div style="margin-top:16px;padding:14px 16px;border:1px solid #cbd5e1;border-radius:8px;background-color:#ffffff;font-size:14px;color:#0f172a;">
                <div style="font-weight:700;text-transform:uppercase;font-size:14px;letter-spacing:0.5px;margin-bottom:8px;border-bottom:1px solid #e2e8f0;padding-bottom:6px;">
                  BANK DETAILS
                </div>
                <table cellspacing="0" cellpadding="0" style="font-size:14px;color:#0f172a;">
                  <tr>
                    <td style="padding:3px 16px 3px 0;font-weight:600;">Account No</td>
                    <td style="padding:3px 8px 3px 0;font-weight:600;">:</td>
                    <td style="padding:3px 0;font-weight:700;">${params.bankAccountNo}</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 16px 3px 0;font-weight:600;">Account Name</td>
                    <td style="padding:3px 8px 3px 0;font-weight:600;">:</td>
                    <td style="padding:3px 0;font-weight:700;">${params.bankAccountName || COMPANY_INFO.name}</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 16px 3px 0;font-weight:600;">IFSC CODE</td>
                    <td style="padding:3px 8px 3px 0;font-weight:600;">:</td>
                    <td style="padding:3px 0;font-weight:700;">${params.bankIfsc}</td>
                  </tr>
                  <tr>
                    <td style="padding:3px 16px 3px 0;font-weight:600;">Branch</td>
                    <td style="padding:3px 8px 3px 0;font-weight:600;">:</td>
                    <td style="padding:3px 0;font-weight:700;">${params.bankBranch || "-"}</td>
                  </tr>
                </table>
              </div>
              ` : ""}

              <div style="margin-top:14px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:8px;background-color:#ffffff;font-size:14px;color:#0f172a;">
                <strong>NOTES:</strong> ${params.notes || "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA."}
              </div>
            </td>
          </tr>

          <!-- Bottom divider line -->
          <tr>
            <td style="padding:0 26px 14px 26px;border-top:2px solid #0f172a;background-color:#ffffff;"></td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const safeNum = (params.invoiceNumber || "INV").replace(/[^a-zA-Z0-9_-]/g, "-");
    let pdfAttachments: any[] = [];
    try {
      const pdfBuffer = buildInvoicePdfBuffer(params);
      pdfAttachments = [
        {
          filename: `Invoice-${safeNum}.pdf`,
          content: pdfBuffer,
          contentType: "application/pdf",
        },
      ];
    } catch (pdfErr) {
      console.warn("[sendInvoiceEmail] PDF generation failed, sending HTML only:", pdfErr);
    }

    const result = await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Billing`,
      to: params.toEmail,
      cc: params.ccAdminEmail || undefined,
      bcc: config.bccEmail && config.bccEmail !== params.toEmail ? config.bccEmail : undefined,
      subject,
      html,
      attachments: pdfAttachments,
    });
    return { success: true, message: `Invoice & PDF sent successfully to ${params.toEmail} via ${result.provider}` };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 5. SEND 2FA LOGIN OTP CODE EMAIL
export async function sendOtpEmail(toEmail: string, otpCode: string, recipientName?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const subject = `Your Verification Code: ${otpCode} — ${COMPANY_INFO.name}`;

    const html = buildBrandedEmailTemplate({
      title: "Two-Step Login Verification",
      subtitle: "Multi-Factor Authentication",
      badgeText: "Security PIN",
      bodyHtml: `
        <div style="text-align: center;">
          <p style="font-size: 15px; color: #334155; margin: 0 0 12px;">
            Hello <strong>${recipientName || "Member"}</strong>,
          </p>
          <p style="font-size: 13px; color: #64748b; margin: 0 0 24px; line-height: 1.6;">
            A sign-in or password verification request was initiated for your ${COMPANY_INFO.name} account (<strong>${toEmail}</strong>). Enter the 6-digit numeric verification code below:
          </p>

          <div style="margin: 24px 0;">
            <div style="display: inline-block; font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #1d4ed8; background: #eff6ff; border: 2px dashed #3b82f6; border-radius: 16px; padding: 18px 28px; font-family: monospace;">
              ${otpCode}
            </div>
          </div>

          <p style="font-size: 12px; color: #dc2626; font-weight: 600; margin: 16px 0 0;">
            &#9201; This verification PIN expires in 15 minutes.
          </p>
          <p style="font-size: 11px; color: #94a3b8; margin: 6px 0 0;">
            If you did not request this code, please ignore this email or notify security immediately.
          </p>
        </div>
      `,
    });

    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Security`,
      to: toEmail,
      bcc: config.bccEmail && config.bccEmail !== toEmail ? config.bccEmail : undefined,
      subject,
      html,
    });

    return { success: true };
  } catch (err: any) {
    console.error("sendOtpEmail error:", err.message);
    return { success: false, error: err.message };
  }
}

// 6. SEND TASK NOTIFICATION EMAIL (Created, Updated, Accepted, Completed with ZIP)
export async function sendTaskNotificationEmail(params: {
  action: "created" | "updated" | "deleted" | "accepted" | "completed";
  taskTitle: string;
  projectTitle?: string;
  assignedName?: string;
  assignedEmail?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
  acceptedCompletionDate?: string;
  completionDate?: string;
  description?: string;
  completionNotes?: string;
  zipFileName?: string;
  attachments?: any[];
}): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const actionLabel =
      params.action === "created"
        ? "Assigned / Created"
        : params.action === "accepted"
        ? "Accepted by User"
        : params.action === "completed"
        ? "Completed & Delivered"
        : params.action === "updated"
        ? "Status Updated"
        : "Deleted";

    const subject = `[Task ${params.action.toUpperCase()}] "${params.taskTitle}" — ${COMPANY_INFO.name}`;

    const bodyHtml = `
      <div style="margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
        <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">Task Title</div>
        <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px;">${params.taskTitle}</div>
        ${params.projectTitle ? `<div style="font-size: 12px; color: #2563eb; font-weight: 600; margin-top: 4px;">Project: ${params.projectTitle}</div>` : ""}
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600; width: 40%;">Assigned To:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">${params.assignedName || "Unassigned"}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Status:</td>
          <td style="padding: 6px 0; color: #2563eb; font-weight: 700; text-transform: uppercase;">${params.status || "TODO"}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Priority:</td>
          <td style="padding: 6px 0; color: #dc2626; font-weight: 700; text-transform: uppercase;">${params.priority || "MEDIUM"}</td>
        </tr>
        ${params.dueDate ? `
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Target Due Date:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${params.dueDate}</td>
        </tr>` : ""}
        ${params.acceptedCompletionDate ? `
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Accepted Completion Date:</td>
          <td style="padding: 6px 0; color: #0369a1; font-weight: 700;">${params.acceptedCompletionDate}</td>
        </tr>` : ""}
        ${params.completionDate ? `
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Actual Completion Date:</td>
          <td style="padding: 6px 0; color: #047857; font-weight: 700;">${params.completionDate}</td>
        </tr>` : ""}
        ${params.zipFileName ? `
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Deliverable Attachment:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">&#128230; ${params.zipFileName} (Attached)</td>
        </tr>` : ""}
      </table>

      ${params.description ? `
      <div style="margin-bottom: 18px;">
        <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Task Description / Scope:</div>
        <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; font-size: 13px; line-height: 1.6; color: #334155; white-space: pre-wrap;">${params.description}</div>
      </div>` : ""}

      ${params.completionNotes ? `
      <div style="margin-bottom: 18px;">
        <div style="font-size: 11px; font-weight: 700; color: #047857; text-transform: uppercase; margin-bottom: 6px;">Completion Description &amp; Summary:</div>
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 10px; padding: 14px; font-size: 13px; line-height: 1.6; color: #064e3b; white-space: pre-wrap;">${params.completionNotes}</div>
      </div>` : ""}
    `;

    const html = buildBrandedEmailTemplate({
      title: `Task ${actionLabel}`,
      subtitle: `Task Allocation & Delivery Update`,
      badgeText: "Task Alert",
      bodyHtml,
      ctaLabel: "Open Tasks in Workspace &rarr;",
      ctaUrl: `${COMPANY_INFO.website}/admin`,
    });

    const recipients = [config.inquiryRecipientEmail];
    if (params.assignedEmail && params.assignedEmail.includes("@") && !recipients.includes(params.assignedEmail)) {
      recipients.push(params.assignedEmail);
    }

    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Tasks`,
      to: recipients.join(", "),
      bcc: config.bccEmail && !recipients.includes(config.bccEmail) ? config.bccEmail : undefined,
      subject,
      html,
      attachments: params.attachments,
    });

    return { success: true };
  } catch (err: any) {
    console.error("sendTaskNotificationEmail error:", err.message);
    return { success: false, error: err.message };
  }
}

// 6B. SEND DAILY 9:00 AM PENDING TASKS DIGEST EMAIL
export async function sendDailyPendingTasksEmail(params: {
  recipientName: string;
  recipientEmail: string;
  tasks: Array<{
    id: number;
    title: string;
    projectTitle?: string;
    priority?: string;
    status?: string;
    dueDate?: string;
    acceptedCompletionDate?: string;
  }>;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const subject = `[9:00 AM Daily Digest] ${params.tasks.length} Pending Task(s) Assigned to You — ${COMPANY_INFO.name}`;

    const rowsHtml = params.tasks
      .map(
        (t) => `
        <tr>
          <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-weight: 700; color: #0f172a;">
            ${t.title}
            ${t.projectTitle ? `<div style="font-size: 11px; color: #2563eb; font-weight: 600;">${t.projectTitle}</div>` : ""}
          </td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-transform: uppercase; font-size: 11px; font-weight: 700; color: #dc2626;">${t.priority || "medium"}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; text-transform: uppercase; font-size: 11px; font-weight: 700; color: #0369a1;">${(t.status || "todo").replace("_", " ")}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0; font-size: 12px; color: #334155;">${t.acceptedCompletionDate || t.dueDate || "Not set"}</td>
        </tr>`
      )
      .join("");

    const bodyHtml = `
      <p style="margin: 0 0 12px;">Good Morning <strong>${params.recipientName}</strong>,</p>
      <p style="margin: 0 0 18px; color: #475569;">
        Here is your daily 9:00 AM summary of pending and assigned tasks. Please accept any unaccepted tasks with your expected completion date, or upload your completion ZIP and notes once finished.
      </p>
      <table style="width: 100%; border-collapse: collapse; font-size: 12px; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
        <thead>
          <tr style="background: #f8fafc; text-align: left; color: #475569; text-transform: uppercase; font-size: 10px;">
            <th style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0;">Task &amp; Project</th>
            <th style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0;">Priority</th>
            <th style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0;">Status</th>
            <th style="padding: 10px 8px; border-bottom: 1px solid #e2e8f0;">Target / Accepted Date</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    `;

    const html = buildBrandedEmailTemplate({
      title: `Daily Pending Tasks (${params.tasks.length})`,
      subtitle: "Morning 9:00 AM Work & Task Reminder",
      badgeText: "9:00 AM Reminder",
      bodyHtml,
      ctaLabel: "View & Update My Tasks &rarr;",
      ctaUrl: `${COMPANY_INFO.website}/admin`,
    });

    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Task Reminder`,
      to: params.recipientEmail,
      bcc: config.bccEmail && config.bccEmail !== params.recipientEmail ? config.bccEmail : undefined,
      subject,
      html,
    });

    return { success: true };
  } catch (err: any) {
    console.error("sendDailyPendingTasksEmail error:", err.message);
    return { success: false, error: err.message };
  }
}

// 7. SEND CANDIDATE ONBOARDING & WELCOME EMAIL
export async function sendCandidateOnboardEmail(params: {
  fullName: string;
  email: string;
  designation: string;
  temporaryPassword?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const subject = `Welcome to Xpert Web Solution! Onboarded as ${params.designation}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 620px; margin: 0; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
    <div style="background: linear-gradient(135deg, #022c22 0%, #065f46 100%); padding: 32px; color: #ffffff; text-align: center;">
      <div style="display: inline-block; background: #ffffff; padding: 6px 14px; border-radius: 12px; margin-bottom: 12px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 32px; width: auto; display: block;" />
      </div>
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #6ee7b7;">
        Official Offer & Selection Notice
      </div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 4px 0 0; color: #ffffff;">
        Welcome to the Team, ${params.fullName}!
      </h2>
    </div>

    <div style="padding: 32px 36px;">
      <p style="font-size: 14px; color: #334155; line-height: 1.6; margin: 0 0 18px;">
        Congratulations! Following review of your application, you have been selected to join <strong>Xpert Web Solution</strong> as <strong>${params.designation}</strong>.
      </p>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 12px; font-weight: 700; color: #166534; text-transform: uppercase; margin-bottom: 8px;">
          Your Employee Portal Login Credentials:
        </div>
        <div style="font-size: 13px; color: #1e293b; line-height: 1.8;">
          <div><strong>Workspace Portal:</strong> <a href="https://www.xpertwebsolution.com/login" style="color: #059669;">https://www.xpertwebsolution.com/login</a></div>
          <div><strong>Username / Email:</strong> <span style="font-family: monospace; font-weight: bold;">${params.email}</span></div>
          <div><strong>Initial Password:</strong> <span style="font-family: monospace; font-weight: bold; background: #ffffff; padding: 2px 6px; border-radius: 4px; border: 1px solid #86efac;">${params.temporaryPassword || "xws123"}</span></div>
        </div>
      </div>

      <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin-bottom: 24px;">
        Please log in to your employee dashboard to review assigned projects, participate in daily sprint standups, and update your engineering profile.
      </p>

      <div style="text-align: center;">
        <a href="https://www.xpertwebsolution.com/login" 
           style="background: #059669; color: #ffffff; padding: 14px 32px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
          Sign In to Employee Portal &rarr;
        </a>
      </div>
    </div>

    <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 36px; font-size: 11px; color: #64748b; line-height: 1.6; text-align: center;">
      <p style="margin: 0; font-weight: 700; color: #0f172a;">${COMPANY_INFO.name}</p>
      <p style="margin: 2px 0 0;">505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA</p>
      <p style="margin: 4px 0 0;"><a href="https://www.xpertwebsolution.com" style="color: #059669; text-decoration: none;">www.xpertwebsolution.com</a> &bull; Phone: +91 84888 99089</p>
    </div>
  </div>
</body>
</html>
    `;

    const result = await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} HR`,
      to: params.email,
      bcc: config.bccEmail,
      subject,
      html,
    });

    return { success: true };
  } catch (err: any) {
    console.error("sendCandidateOnboardEmail error:", err.message);
    return { success: false, error: err.message };
  }
}
