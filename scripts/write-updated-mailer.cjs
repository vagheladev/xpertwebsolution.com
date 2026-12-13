const fs = require('fs');
const path = require('path');

const mailerPath = path.join(__dirname, '..', 'src', 'lib', 'mailer.ts');

const mailerContent = `import nodemailer from "nodemailer";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { COMPANY_INFO } from "@/data/company";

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
      user: "supioffical1109@gmail.com",
      pass: "XpertWebSolution1@",
      fromEmail: "supioffical1109@gmail.com",
    },
  };

  try {
    const rows: any[] = await queryDb(
      "SELECT setting_key, setting_value FROM system_settings WHERE setting_key LIKE '%smtp%' OR setting_key LIKE '%inquiry%' OR setting_key = 'admin_email' OR setting_key = 'bcc_email'"
    );

    const s: Record<string, string> = {};
    for (const r of rows) {
      s[r.setting_key] = r.setting_value || "";
    }

    const recipient = s.inquiry_recipient_email || process.env.ADMIN_EMAIL || "vagheladevr@gmail.com";
    const bcc = s.bcc_email || recipient;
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
      bccEmail: "vagheladevr@gmail.com",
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

export async function sendMailWithFailover(options: SendMailOptions): Promise<SendMailResult> {
  const config = await getSmtpConfig(options.forcedProvider);
  const primaryKey: "server" | "gmail" = options.forcedProvider || config.provider;
  const secondaryKey: "server" | "gmail" = primaryKey === "gmail" ? "server" : "gmail";

  const primaryDetails = primaryKey === "gmail" ? config.gmail : config.server;
  const secondaryDetails = secondaryKey === "gmail" ? config.gmail : config.server;
  const defaultFromName = options.fromName || COMPANY_INFO.name;

  // 1. Attempt Primary Provider
  try {
    const primaryTransporter = createTransporterFor(primaryDetails);
    const from = \`"\${defaultFromName}" <\${primaryDetails.fromEmail || primaryDetails.user}>\`;

    const info = await primaryTransporter.sendMail({
      from,
      to: options.to,
      replyTo: options.replyTo,
      cc: options.cc,
      bcc: options.bcc || config.bccEmail,
      subject: options.subject,
      html: options.html,
      text: options.text,
      attachments: options.attachments,
    });

    return {
      success: true,
      provider: primaryKey,
      failedOver: false,
      messageId: info.messageId,
    };
  } catch (primaryErr: any) {
    console.warn(
      \`Primary SMTP Engine [\${primaryKey}] failed: \${primaryErr.message}. Executing automatic Vice-Versa failover to [\${secondaryKey}]...\`
    );

    // 2. Automatic Vice-Versa Failover to Secondary Provider
    try {
      const secondaryTransporter = createTransporterFor(secondaryDetails);
      const secondaryFrom = \`"\${defaultFromName}" <\${secondaryDetails.fromEmail || secondaryDetails.user}>\`;

      const failoverInfo = await secondaryTransporter.sendMail({
        from: secondaryFrom,
        to: options.to,
        replyTo: options.replyTo,
        cc: options.cc,
        bcc: options.bcc || config.bccEmail,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments,
      });

      console.log(\`Auto-failover to [\${secondaryKey}] SUCCEEDED! MessageId: \${failoverInfo.messageId}\`);
      return {
        success: true,
        provider: secondaryKey,
        failedOver: true,
        primaryError: primaryErr.message,
        messageId: failoverInfo.messageId,
      };
    } catch (secondaryErr: any) {
      console.error(
        \`Both SMTP Engines failed! Primary (\${primaryKey}): \${primaryErr.message} | Secondary (\${secondaryKey}): \${secondaryErr.message}\`
      );
      throw new Error(
        \`Email delivery failed on both SMTP engines. \${primaryKey}: \${primaryErr.message} | \${secondaryKey}: \${secondaryErr.message}\`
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

  const subject = \`[New Project Inquiry] \${params.projectType} — \${params.fullName} [Ref: \${inquiryRef}]\`;

  const htmlBody = \`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>\${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b; }
    .container { max-width: 650px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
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
      <div class="title">\${params.fullName}</div>
      <div style="font-size: 13px; color: #93c5fd; font-family: monospace;">Ref: \${inquiryRef} &bull; Received: \${new Date().toLocaleString()}</div>
    </div>

    <div class="content">
      <div class="card">
        <div class="meta-row">
          <span class="meta-label">Client Name:</span>
          <span class="meta-val">\${params.fullName}</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Email Address:</span>
          <span class="meta-val"><a href="mailto:\${params.email}" style="color: #2563eb; text-decoration: none;">\${params.email}</a></span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Mobile Number:</span>
          <span class="meta-val"><a href="tel:\${params.phone}" style="color: #2563eb; text-decoration: none;">\${params.phone}</a></span>
        </div>
        \${params.organization ? \`
        <div class="meta-row">
          <span class="meta-label">Company / Org:</span>
          <span class="meta-val">\${params.organization}</span>
        </div>\` : ""}
        <div class="meta-row">
          <span class="meta-label">Selected Service:</span>
          <span class="meta-val">\${params.projectType}</span>
        </div>
        \${params.timeline ? \`
        <div class="meta-row">
          <span class="meta-label">Target Timeline:</span>
          <span class="meta-val">\${params.timeline}</span>
        </div>\` : ""}
        \${params.budget ? \`
        <div class="meta-row">
          <span class="meta-label">Budget Range:</span>
          <span class="meta-val">\${params.budget}</span>
        </div>\` : ""}
      </div>

      <div style="margin-bottom: 8px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #475569;">
        Project Requirements / Client Message:
      </div>
      <div class="msg-box">\${params.message}</div>

      <div style="margin-top: 24px; text-align: center;">
        <a href="https://www.xpertwebsolution.com/admin" 
           style="background: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
          Open Admin Lead Dashboard &rarr;
        </a>
      </div>
    </div>

    <div class="footer">
      <strong>XPERT WEB SOLUTION</strong> &bull; Automated Enterprise Lead Dispatcher<br>
      Recipient: <strong>\${recipient}</strong> &bull; Confidential &copy; \${new Date().getFullYear()}
    </div>
  </div>
</body>
</html>
  \`;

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
    console.log(\`[SMTP SUCCESS] Inbound inquiry email delivered to \${recipient} via \${result.provider}\`);
  } catch (err: any) {
    smtpError = err.message;
    console.warn(\`[SMTP DISPATCH NOTICE] \${err.message}. Logging inquiry.\`);
  }

  // Also record notification in database table
  try {
    await executeDb(
      \`INSERT INTO notifications (type, module, title, message, link, is_read, created_at)
       VALUES ('inquiry', 'inquiry', ?, ?, '/admin', 0, NOW())\`,
      [
        \`New Inquiry from \${params.fullName}\`,
        \`\${params.projectType}: \${params.message.slice(0, 80)}... (Ph: \${params.phone})\`,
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
  hostingPlanName?: string;
  hostingPlanPrice?: number;
  durationYears?: number;
  discountAmount?: number;
  totalAmount?: number;
  target: "admin" | "client";
}

export async function sendDomainQuotationEmail(params: DomainQuotationEmailParams) {
  const config = await getSmtpConfig();
  const recipient =
    params.target === "client" ? params.clientEmail : config.inquiryRecipientEmail || "vagheladevr@gmail.com";
  const ccEmail = params.target === "client" ? config.inquiryRecipientEmail : undefined;

  const subject = \`[Quotation \${params.quotationNumber}] \${params.domainName} — \${COMPANY_INFO.name}\`;
  const formattedTotal = Number(params.totalAmount || 0).toLocaleString("en-IN");
  const formattedPlan = Number(params.hostingPlanPrice || 0).toLocaleString("en-IN");
  const formattedDiscount = Number(params.discountAmount || 0).toLocaleString("en-IN");

  const htmlBody = \`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>\${subject}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #0b1120; margin: 0; padding: 24px; color: #e2e8f0; }
    .container { max-width: 680px; margin: 0 auto; background: #0f172a; border-radius: 20px; overflow: hidden; border: 1px solid #1e293b; box-shadow: 0 20px 40px rgba(0,0,0,0.5); }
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
      <div class="title">\${params.domainName}</div>
      <div style="font-size: 13px; color: #bfdbfe; font-family: monospace; margin-top: 4px;">
        Quote No: \${params.quotationNumber} &bull; Date: \${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
      </div>
    </div>

    <div class="content">
      <table class="meta-table">
        <tr>
          <td class="meta-label">Client Name:</td>
          <td class="meta-value">\${params.clientName}</td>
        </tr>
        <tr>
          <td class="meta-label">Client Email:</td>
          <td class="meta-value"><a href="mailto:\${params.clientEmail}" style="color: #38bdf8; text-decoration: none;">\${params.clientEmail}</a></td>
        </tr>
        \${params.clientPhone ? \`
        <tr>
          <td class="meta-label">Client Phone:</td>
          <td class="meta-value">\${params.clientPhone}</td>
        </tr>\` : ""}
        <tr>
          <td class="meta-label">Package Type:</td>
          <td class="meta-value">\${params.domainType || "Domain + Hosting plan A"}</td>
        </tr>
        <tr>
          <td class="meta-label">Hosting Infrastructure:</td>
          <td class="meta-value">\${params.hostingPlanName || "Standard Plan (Cloud Hosting)"}</td>
        </tr>
        <tr>
          <td class="meta-label">Registration Period:</td>
          <td class="meta-value">\${params.durationYears || 1} Year(s) High-Availability Tier</td>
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
          <span>\${params.hostingPlanName || "Standard Cloud Hosting"} (\${params.durationYears || 1} Year):</span>
          <span style="font-family: monospace;">₹\${formattedPlan}</span>
        </div>
        \${Number(params.discountAmount || 0) > 0 ? \`
        <div class="price-row" style="color: #4ade80;">
          <span>Applied Partner Discount:</span>
          <span style="font-family: monospace;">-₹\${formattedDiscount}</span>
        </div>\` : ""}
        <div class="price-row">
          <span>Applicable GST (18%):</span>
          <span style="font-family: monospace;">Included / Detailed on Tax Invoice</span>
        </div>
        <div class="price-total">
          <span>Net Total Payable:</span>
          <span style="font-family: monospace;">₹\${formattedTotal}</span>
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
      <strong>\${COMPANY_INFO.name}</strong> &bull; Custom Software, Web & Cloud Engineering<br>
      Vadodara, Gujarat, India &bull; Phone: \${COMPANY_INFO.contactNumberDisplay}<br>
      Confidential &copy; \${new Date().getFullYear()}
    </div>
  </div>
</body>
</html>
  \`;

  let sentViaSmtp = false;
  let smtpError: string | null = null;
  let usedProvider = config.provider;

  try {
    const result = await sendMailWithFailover({
      fromName: \`\${COMPANY_INFO.name} Billing\`,
      to: recipient,
      cc: ccEmail,
      bcc: config.bccEmail,
      subject,
      html: htmlBody,
    });
    sentViaSmtp = true;
    usedProvider = result.provider;
    console.log(\`[SMTP SUCCESS] Domain quote sent to \${recipient} via \${result.provider} (CC: \${ccEmail || "none"})\`);
  } catch (err: any) {
    smtpError = err.message;
    console.warn(\`[SMTP DISPATCH NOTICE] \${err.message}.\`);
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

    const info = await transporter.sendMail({
      from: \`"Xpert Web Solution System" <\${targetDetails.fromEmail || targetDetails.user}>\`,
      to: targetEmail,
      subject: \`[SMTP Test OK] Xpert Web Solution (\${targetProvider.toUpperCase()} Engine)\`,
      html: \`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #2563eb; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #2563eb; margin: 0;">SMTP Test Verification Successful</h2>
            <span style="background: #eff6ff; color: #1d4ed8; font-weight: bold; padding: 4px 10px; border-radius: 6px; font-size: 12px; text-transform: uppercase;">\${targetProvider.toUpperCase()}</span>
          </div>
          <p style="font-size: 14px; color: #334155;">This verification email confirms that the <strong>\${targetProvider === "gmail" ? "Gmail SMTP" : "Server SMTP Mail Relay"}</strong> engine is fully operational and delivering outbound emails.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px;">
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold; width: 35%;">Engine:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">\${targetProvider.toUpperCase()}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">SMTP Host:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">\${targetDetails.host}:\${targetDetails.port}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Sender Account:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">\${targetDetails.user}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Recipient:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">\${targetEmail}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Message ID:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-size: 11px;">\${info.messageId}</td></tr>
            <tr><td style="padding: 8px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">Timestamp:</td><td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">\${new Date().toLocaleString()}</td></tr>
          </table>
          <p style="color: #64748b; font-size: 12px; margin-bottom: 0;">Xpert Web Solution • Automated Email Infrastructure</p>
        </div>
      \`,
    });

    return {
      success: true,
      message: \`Test email successfully dispatched to \${targetEmail} via \${targetProvider.toUpperCase()} SMTP (\${targetDetails.host}:\${targetDetails.port})!\`,
      details: {
        ...diag,
        messageId: info.messageId,
      },
    };
  } catch (err: any) {
    let hint = "";
    if (targetProvider === "gmail" && (err.message?.includes("Application-specific password") || err.code === "EAUTH")) {
      hint = "Google 2-Step Verification is active on supioffical1109@gmail.com. Google requires a 16-character App Password (generate at https://myaccount.google.com/apppasswords).";
    }

    return {
      success: false,
      message: \`Connection failed on \${targetProvider.toUpperCase()} SMTP (\${targetDetails.host}:\${targetDetails.port}): \${err.message}\`,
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
}

export async function sendInvoiceEmail(params: InvoiceEmailParams) {
  const config = await getSmtpConfig();
  const subject = \`Invoice \${params.invoiceNumber} for \${params.projectName} - \${COMPANY_INFO.name}\`;

  const html = \`
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); color: #ffffff; padding: 28px 32px;">
        <h1 style="margin: 0; font-size: 20px; font-weight: 700; color: #ffffff;">\${COMPANY_INFO.name}</h1>
        <p style="margin: 4px 0 0; font-size: 13px; color: #94a3b8;">Commercial Invoice & Payment Advice</p>
      </div>

      <div style="padding: 32px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 24px;">
          <div>
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Invoiced To</p>
            <p style="margin: 4px 0 0; font-size: 15px; font-weight: 700; color: #0f172a;">\${params.clientName}</p>
            \${params.clientCompany ? \`<p style="margin: 2px 0 0; font-size: 13px; color: #475569;">\${params.clientCompany}</p>\` : ""}
            \${params.receiverAddress ? \`<p style="margin: 2px 0 0; font-size: 12px; color: #64748b;">\${params.receiverAddress}</p>\` : ""}
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700;">Invoice No</p>
            <p style="margin: 4px 0 0; font-size: 15px; font-weight: 700; color: #2563eb;">\${params.invoiceNumber}</p>
            <p style="margin: 2px 0 0; font-size: 12px; color: #64748b;">Date: \${params.invoiceDate}</p>
            <p style="margin: 2px 0 0; font-size: 12px; color: #64748b;">Period: \${params.billingMonth}</p>
          </div>
        </div>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 13px;">
          <thead>
            <tr style="border-bottom: 2px solid #e2e8f0; color: #475569; text-align: left;">
              <th style="padding: 10px 0;">Description</th>
              <th style="padding: 10px 0; text-align: right;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 12px 0;">
                <strong>\${params.projectName}</strong>
                <p style="margin: 4px 0 0; font-size: 12px; color: #64748b;">\${params.description || "IT Software Engineering & Retainer SLA"}</p>
              </td>
              <td style="padding: 12px 0; text-align: right; font-weight: 700; font-family: monospace;">
                ₹\${Number(params.amount).toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>

        <div style="text-align: right; margin-bottom: 24px;">
          <p style="margin: 0; font-size: 16px; font-weight: 700; color: #0f172a;">
            Total Payable: <span style="color: #2563eb; font-family: monospace;">₹\${Number(params.amount).toLocaleString()}</span>
          </p>
        </div>

        \${params.bankAccountNo ? \`
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 24px; font-size: 12px;">
          <p style="margin: 0 0 8px; font-weight: 700; color: #0f172a;">Bank Remittance Details</p>
          <p style="margin: 2px 0;"><strong>Account Name:</strong> \${params.bankAccountName || COMPANY_INFO.name}</p>
          <p style="margin: 2px 0;"><strong>Account Number:</strong> \${params.bankAccountNo}</p>
          <p style="margin: 2px 0;"><strong>IFSC Code:</strong> \${params.bankIfsc}</p>
          \${params.bankBranch ? \`<p style="margin: 2px 0;"><strong>Branch:</strong> \${params.bankBranch}</p>\` : ""}
        </div>
        \` : ""}

        \${params.comments ? \`
        <p style="margin: 0 0 16px; font-size: 12px; color: #64748b; font-style: italic;">
          Note: \${params.comments}
        </p>
        \` : ""}

        <div style="border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; color: #94a3b8; text-align: center;">
          <p style="margin: 0;">\${COMPANY_INFO.name} • \${COMPANY_INFO.address}</p>
          <p style="margin: 4px 0 0;">Email: \${COMPANY_INFO.email} • Ph: \${COMPANY_INFO.contactNumberDisplay}</p>
        </div>
      </div>
    </div>
  \`;

  try {
    const result = await sendMailWithFailover({
      fromName: \`\${COMPANY_INFO.name} Billing\`,
      to: params.toEmail,
      cc: params.ccAdminEmail || undefined,
      bcc: config.bccEmail && config.bccEmail !== params.toEmail ? config.bccEmail : undefined,
      subject,
      html,
    });
    return { success: true, message: \`Invoice sent successfully to \${params.toEmail} via \${result.provider}\` };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

// 5. SEND 2FA LOGIN OTP CODE EMAIL
export async function sendOtpEmail(toEmail: string, otpCode: string, recipientName?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const subject = \`[Security PIN] \${otpCode} is your 2-Step Verification Code — \${COMPANY_INFO.name}\`;

    const html = \`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>\${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 580px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
    <div style="background: linear-gradient(135deg, #040817 0%, #0d1b3e 100%); padding: 32px; text-align: center; color: #ffffff;">
      <div style="display: inline-block; background: #ffffff; padding: 8px 16px; border-radius: 12px; margin-bottom: 16px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 36px; width: auto; display: block;" />
      </div>
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #60a5fa; margin-bottom: 6px;">
        Multi-Factor Authentication
      </div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 0; color: #ffffff;">
        Two-Step Login Verification
      </h2>
    </div>

    <div style="padding: 32px 28px; text-align: center;">
      <p style="font-size: 15px; color: #334155; margin: 0 0 12px;">
        Hello <strong>\${recipientName || "Member"}</strong>,
      </p>
      <p style="font-size: 13px; color: #64748b; margin: 0 0 24px; line-height: 1.6;">
        A sign-in request was initiated for your Xpert Web Solution account (<strong>\${toEmail}</strong>). Enter the 6-digit numeric verification code below to authorize your session:
      </p>

      <div style="margin: 24px 0;">
        <div style="display: inline-block; font-size: 36px; font-weight: 900; letter-spacing: 12px; color: #1d4ed8; background: #eff6ff; border: 2px dashed #3b82f6; border-radius: 16px; padding: 18px 28px; font-family: monospace;">
          \${otpCode}
        </div>
      </div>

      <p style="font-size: 12px; color: #dc2626; font-weight: 600; margin: 16px 0 0;">
        ⏱ This verification PIN expires in 15 minutes.
      </p>
      <p style="font-size: 11px; color: #94a3b8; margin: 6px 0 0;">
        If you did not request this login attempt, please notify security immediately.
      </p>
    </div>

    <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 28px; font-size: 11px; color: #64748b; line-height: 1.6; text-align: center;">
      <p style="margin: 0; font-weight: 700; color: #0f172a;">\${COMPANY_INFO.name}</p>
      <p style="margin: 2px 0 0;">505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA</p>
      <p style="margin: 4px 0 0;">
        Web: <a href="https://www.xpertwebsolution.com" style="color: #2563eb; text-decoration: none;">www.xpertwebsolution.com</a> &bull; Phone: +91 84888 99089
      </p>
    </div>
  </div>
</body>
</html>
    \`;

    const result = await sendMailWithFailover({
      fromName: \`\${COMPANY_INFO.name} Security\`,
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

// 6. SEND TASK NOTIFICATION EMAIL
export async function sendTaskNotificationEmail(params: {
  action: "created" | "updated" | "deleted";
  taskTitle: string;
  projectTitle?: string;
  assignedName?: string;
  assignedEmail?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
  description?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await getSmtpConfig();
    const subject = \`[Task \${params.action.toUpperCase()}] "\${params.taskTitle}" — \${COMPANY_INFO.name}\`;

    const html = \`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>\${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
    <div style="background: linear-gradient(135deg, #090e1a 0%, #1e3a8a 100%); padding: 28px 32px; color: #ffffff;">
      <div style="display: inline-block; background: #ffffff; padding: 6px 12px; border-radius: 10px; margin-bottom: 12px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 30px; width: auto; display: block;" />
      </div>
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #93c5fd;">
        Task Management Alert
      </div>
      <h2 style="font-size: 20px; font-weight: 800; margin: 4px 0 0; color: #ffffff;">
        Task \${params.action === "created" ? "Assigned / Created" : params.action === "updated" ? "Status Updated" : "Alert"}
      </h2>
    </div>

    <div style="padding: 28px 32px;">
      <div style="margin-bottom: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px;">
        <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">Task Title</div>
        <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 2px;">\${params.taskTitle}</div>
        \${params.projectTitle ? \`<div style="font-size: 12px; color: #2563eb; font-weight: 600; margin-top: 4px;">Project: \${params.projectTitle}</div>\` : ""}
      </div>

      <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600; width: 35%;">Assigned To:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 700;">\${params.assignedName || "Unassigned"}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Status:</td>
          <td style="padding: 6px 0; color: #2563eb; font-weight: 700; text-transform: uppercase;">\${params.status || "TODO"}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Priority:</td>
          <td style="padding: 6px 0; color: #dc2626; font-weight: 700; text-transform: uppercase;">\${params.priority || "MEDIUM"}</td>
        </tr>
        \${params.dueDate ? \`
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Due Date:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: 600;">\${params.dueDate}</td>
        </tr>\` : ""}
      </table>

      \${params.description ? \`
      <div style="margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 6px;">Description / Scope:</div>
        <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px; font-size: 13px; line-height: 1.6; color: #334155; white-space: pre-wrap;">\${params.description}</div>
      </div>\` : ""}

      <div style="text-align: center; margin-top: 24px;">
        <a href="https://www.xpertwebsolution.com/admin" 
           style="background: #2563eb; color: #ffffff; padding: 12px 28px; border-radius: 10px; font-weight: 700; text-decoration: none; font-size: 13px; display: inline-block;">
          Open Tasks in Workspace &rarr;
        </a>
      </div>
    </div>

    <div style="background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 18px 32px; font-size: 11px; color: #64748b; line-height: 1.6; text-align: center;">
      <p style="margin: 0; font-weight: 700; color: #0f172a;">\${COMPANY_INFO.name}</p>
      <p style="margin: 2px 0 0;">505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA</p>
      <p style="margin: 4px 0 0;"><a href="https://www.xpertwebsolution.com" style="color: #2563eb; text-decoration: none;">www.xpertwebsolution.com</a></p>
    </div>
  </div>
</body>
</html>
    \`;

    const recipients = [config.inquiryRecipientEmail];
    if (params.assignedEmail && params.assignedEmail.includes("@") && !recipients.includes(params.assignedEmail)) {
      recipients.push(params.assignedEmail);
    }

    const result = await sendMailWithFailover({
      fromName: \`\${COMPANY_INFO.name} Tasks\`,
      to: recipients.join(", "),
      bcc: config.bccEmail && !recipients.includes(config.bccEmail) ? config.bccEmail : undefined,
      subject,
      html,
    });

    return { success: true };
  } catch (err: any) {
    console.error("sendTaskNotificationEmail error:", err.message);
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
    const subject = \`Welcome to Xpert Web Solution! Onboarded as \${params.designation}\`;

    const html = \`
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>\${subject}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.08); border: 1px solid #e2e8f0;">
    <div style="background: linear-gradient(135deg, #022c22 0%, #065f46 100%); padding: 32px; color: #ffffff; text-align: center;">
      <div style="display: inline-block; background: #ffffff; padding: 6px 14px; border-radius: 12px; margin-bottom: 12px;">
        <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height: 32px; width: auto; display: block;" />
      </div>
      <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px; color: #6ee7b7;">
        Official Offer & Selection Notice
      </div>
      <h2 style="font-size: 22px; font-weight: 800; margin: 4px 0 0; color: #ffffff;">
        Welcome to the Team, \${params.fullName}!
      </h2>
    </div>

    <div style="padding: 32px 36px;">
      <p style="font-size: 14px; color: #334155; line-height: 1.6; margin: 0 0 18px;">
        Congratulations! Following review of your application, you have been selected to join <strong>Xpert Web Solution</strong> as <strong>\${params.designation}</strong>.
      </p>

      <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
        <div style="font-size: 12px; font-weight: 700; color: #166534; text-transform: uppercase; margin-bottom: 8px;">
          Your Employee Portal Login Credentials:
        </div>
        <div style="font-size: 13px; color: #1e293b; line-height: 1.8;">
          <div><strong>Workspace Portal:</strong> <a href="https://www.xpertwebsolution.com/login" style="color: #059669;">https://www.xpertwebsolution.com/login</a></div>
          <div><strong>Username / Email:</strong> <span style="font-family: monospace; font-weight: bold;">\${params.email}</span></div>
          <div><strong>Initial Password:</strong> <span style="font-family: monospace; font-weight: bold; background: #ffffff; padding: 2px 6px; border-radius: 4px; border: 1px solid #86efac;">\${params.temporaryPassword || "xws123"}</span></div>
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
      <p style="margin: 0; font-weight: 700; color: #0f172a;">\${COMPANY_INFO.name}</p>
      <p style="margin: 2px 0 0;">505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA</p>
      <p style="margin: 4px 0 0;"><a href="https://www.xpertwebsolution.com" style="color: #059669; text-decoration: none;">www.xpertwebsolution.com</a> &bull; Phone: +91 84888 99089</p>
    </div>
  </div>
</body>
</html>
    \`;

    const result = await sendMailWithFailover({
      fromName: \`\${COMPANY_INFO.name} HR\`,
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
`;

fs.writeFileSync(mailerPath, mailerContent, 'utf8');
console.log("Successfully updated src/lib/mailer.ts with dual-engine & auto-failover!");
