import crypto from "crypto";
import { executeDb, getDbPool, queryDb, logAudit } from "@/lib/db";
import { buildBrandedEmailTemplate, sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";
import { ensureDomainRenewalTables } from "@/lib/domain-renewal-db";

function toDateStr(d: any): string {
  if (!d) return new Date().toISOString().slice(0, 10);
  if (typeof d === "string") return d.slice(0, 10);
  if (d instanceof Date && !isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return String(d).slice(0, 10);
}

function getTodayIST(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function calculateNewExpiryDate(
  currentExpiry: any,
  durationYears: 1 | 2,
  policy: "from_expiry" | "from_today" = "from_expiry"
): { previousExpiryDate: string; newExpiryDate: string } {
  const prevStr = toDateStr(currentExpiry);
  const todayStr = getTodayIST();
  const isAlreadyExpired = prevStr < todayStr;
  const baseStr = isAlreadyExpired && policy === "from_today" ? todayStr : prevStr;

  const dt = new Date(`${baseStr}T00:00:00Z`);
  if (isNaN(dt.getTime())) {
    const fallback = new Date();
    fallback.setUTCFullYear(fallback.getUTCFullYear() + durationYears);
    return { previousExpiryDate: prevStr, newExpiryDate: fallback.toISOString().slice(0, 10) };
  }
  dt.setUTCFullYear(dt.getUTCFullYear() + durationYears);
  return {
    previousExpiryDate: prevStr,
    newExpiryDate: dt.toISOString().slice(0, 10),
  };
}

function generateUniqueDocNumber(prefix: string): string {
  const ymd = getTodayIST().replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}

export async function createDomainRenewalInvoice(params: {
  domainId: number;
  durationYears: 1 | 2;
  renewalScope?: "domain" | "hosting" | "both";
  hostingPlanName?: string;
  hostingPlanPrice?: number;
  createdBy?: string;
}) {
  await ensureDomainRenewalTables();
  const rows: any[] = await queryDb(`SELECT * FROM domains_quotations WHERE id = ? LIMIT 1`, [params.domainId]);
  if (!rows.length) throw new Error("Domain record not found.");
  const dom = rows[0];

  const duration: 1 | 2 = Number(params.durationYears) === 2 ? 2 : 1;
  const scope: "domain" | "hosting" | "both" =
    params.renewalScope === "hosting" || params.renewalScope === "both" ? params.renewalScope : "domain";

  const domainUnitPrice = Number(dom.renewal_price || 3500);
  const hostingUnitPrice =
    params.hostingPlanPrice !== undefined ? Number(params.hostingPlanPrice) : Number(dom.hosting_plan_price || 14999);
  const planName = params.hostingPlanName || dom.hosting_plan_name || "Standard Plan (Cloud Hosting)";

  let unitTotal = domainUnitPrice;
  if (scope === "hosting") unitTotal = hostingUnitPrice;
  else if (scope === "both") unitTotal = domainUnitPrice + hostingUnitPrice;

  const taxPct = Number(dom.tax_percent ?? 18);
  const baseAmount = Number((unitTotal * duration).toFixed(2));
  const taxAmount = Number(((baseAmount * taxPct) / 100).toFixed(2));
  const totalAmount = Number((baseAmount + taxAmount).toFixed(2));

  const policy = dom.expired_renewal_policy === "from_today" ? "from_today" : "from_expiry";
  const { previousExpiryDate, newExpiryDate } = calculateNewExpiryDate(dom.expiry_date, duration, policy);
  const invoiceNumber = generateUniqueDocNumber("DOM-INV");

  const ins: any = await executeDb(
    `INSERT INTO domain_renewals
      (domain_id, domain_name, client_name, client_email, previous_expiry_date, new_expiry_date,
       duration_years, renewal_scope, hosting_plan_name, base_amount, tax_amount, total_amount,
       invoice_number, payment_status, renewal_status, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', ?)`,
    [
      dom.id,
      dom.domain_name,
      dom.client_name,
      dom.client_email,
      previousExpiryDate,
      newExpiryDate,
      duration,
      scope,
      scope === "domain" ? null : planName,
      baseAmount,
      taxAmount,
      totalAmount,
      invoiceNumber,
      params.createdBy || "Admin",
    ]
  );

  return {
    success: true,
    renewalId: Number(ins.insertId),
    invoiceNumber,
    domainName: dom.domain_name,
    clientName: dom.client_name,
    previousExpiryDate,
    newExpiryDate,
    durationYears: duration,
    renewalScope: scope,
    hostingPlanName: scope === "domain" ? null : planName,
    baseAmount,
    taxAmount,
    totalAmount,
    paymentStatus: "pending",
  };
}

export async function confirmDomainRenewalPayment(params: {
  renewalId: number;
  paymentAmount: number;
  paymentDate: string;
  paymentType: "Cash" | "PhonePe" | "Google Pay (GPay)" | "Bank Transfer" | "Other";
  transactionNumber?: string;
  paymentNotes?: string;
  recordedBy?: string;
  confirmed: boolean;
}) {
  await ensureDomainRenewalTables();

  if (!params.confirmed) {
    throw new Error("Payment confirmation popup must be accepted before submitting.");
  }
  const validTypes = ["Cash", "PhonePe", "Google Pay (GPay)", "Bank Transfer", "Other"];
  if (!validTypes.includes(params.paymentType)) {
    throw new Error("Invalid payment type.");
  }
  if (!params.paymentDate) {
    throw new Error("Payment date is required.");
  }
  if (!params.paymentAmount || Number(params.paymentAmount) <= 0) {
    throw new Error("Valid payment amount is required.");
  }
  if (params.paymentType !== "Cash" && !String(params.transactionNumber || "").trim()) {
    throw new Error("Confirmation / Transaction Number is required for non-cash payments.");
  }

  const pool = getDbPool();
  const conn = await pool.getConnection();
  let renewalRow: any = null;
  const receiptNumber = generateUniqueDocNumber("DOM-RCP");

  try {
    await conn.beginTransaction();

    const [rRows]: any = await conn.query(
      `SELECT * FROM domain_renewals WHERE id = ? FOR UPDATE`,
      [params.renewalId]
    );
    if (!rRows.length) {
      throw new Error("Renewal invoice not found.");
    }
    renewalRow = rRows[0];

    if (renewalRow.payment_status === "paid" || renewalRow.renewal_status === "completed") {
      throw new Error("Duplicate payment prevented: this renewal invoice is already paid.");
    }

    const [existingPay]: any = await conn.query(
      `SELECT id FROM domain_payments WHERE renewal_id = ? LIMIT 1`,
      [params.renewalId]
    );
    if (existingPay.length > 0) {
      throw new Error("Duplicate payment prevented: payment already recorded for this invoice.");
    }

    await conn.execute(
      `INSERT INTO domain_payments
        (renewal_id, domain_id, client_name, domain_name, duration_years, payment_amount, payment_date,
         payment_type, transaction_number, payment_notes, verification_status, receipt_number, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'verified', ?, ?)`,
      [
        renewalRow.id,
        renewalRow.domain_id,
        renewalRow.client_name,
        renewalRow.domain_name,
        renewalRow.duration_years,
        Number(params.paymentAmount),
        params.paymentDate,
        params.paymentType,
        String(params.transactionNumber || "").trim() || null,
        String(params.paymentNotes || "").trim() || null,
        receiptNumber,
        params.recordedBy || "Admin",
      ]
    );

    await conn.execute(
      `UPDATE domain_renewals
       SET payment_status = 'paid',
           renewal_status = 'completed',
           receipt_number = ?,
           completed_at = NOW()
       WHERE id = ?`,
      [receiptNumber, renewalRow.id]
    );

    // Extend domain expiry date ONLY after payment is confirmed & renewal completed
    await conn.execute(
      `UPDATE domains_quotations
       SET expiry_date = ?,
           duration_years = duration_years + ?
       WHERE id = ?`,
      [toDateStr(renewalRow.new_expiry_date), Number(renewalRow.duration_years), renewalRow.domain_id]
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  // Send Confirmation Emails to BOTH dev@xpertwebsolution.com and Client's Registered Email
  const prevExp = toDateStr(renewalRow.previous_expiry_date);
  const newExp = toDateStr(renewalRow.new_expiry_date);
  const subject = `Domain Renewal Payment Confirmation – ${renewalRow.domain_name}`;
  const txnDisplay = String(params.transactionNumber || "").trim() || (params.paymentType === "Cash" ? "Cash Payment" : "N/A");

  const html = buildBrandedEmailTemplate({
    title: subject,
    subtitle: `Official Domain Renewal Receipt (${receiptNumber})`,
    badgeText: "Payment Confirmed",
    bodyHtml: `
      <p style="font-size:14px;color:#0f172a;line-height:1.6;">
        Thank you for your payment. Your domain renewal payment has been recorded successfully. Your domain renewal details and updated expiry date are provided below. Please keep this email for your records.
      </p>
      <div style="border:1px solid #cbd5e1;border-radius:10px;padding:16px;margin:16px 0;font-size:13px;line-height:1.8;color:#0f172a;">
        <div><strong>Client Name:</strong> ${renewalRow.client_name}</div>
        <div><strong>Domain Name:</strong> ${renewalRow.domain_name}</div>
        <div><strong>Renewal Duration:</strong> ${renewalRow.duration_years} Year(s)</div>
        <div><strong>Previous Expiry Date:</strong> ${prevExp}</div>
        <div><strong>New Expiry Date:</strong> <span style="color:#047857;font-weight:700;">${newExp}</span></div>
        <div><strong>Payment Amount:</strong> ₹${Number(params.paymentAmount).toLocaleString("en-IN")}</div>
        <div><strong>Payment Type:</strong> ${params.paymentType}</div>
        <div><strong>Transaction / Confirmation Number:</strong> ${txnDisplay}</div>
        <div><strong>Payment Date:</strong> ${params.paymentDate}</div>
        <div><strong>Invoice Number:</strong> ${renewalRow.invoice_number}</div>
        <div><strong>Receipt Number:</strong> ${receiptNumber}</div>
        <div><strong>Payment Status:</strong> <span style="color:#047857;font-weight:700;">PAID</span></div>
      </div>
    `,
    ctaLabel: "View Renewal & Receipt",
    ctaUrl: `${COMPANY_INFO.website}/domain-renewal/${renewalRow.domain_id}`,
  });

  const recipients = Array.from(
    new Set(["dev@xpertwebsolution.com", String(renewalRow.client_email || "").trim()].filter(Boolean))
  );

  let emailSent = false;
  let emailErr = "";
  try {
    await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Domains`,
      to: recipients.join(", "),
      subject,
      html,
    });
    emailSent = true;
    await executeDb(
      `UPDATE domain_renewals SET confirmation_email_sent = 1 WHERE id = ?`,
      [renewalRow.id]
    );
    await executeDb(
      `INSERT INTO domain_reminder_emails (domain_id, domain_name, client_email, reminder_type, reminder_date, auto_flag, status, subject)
       VALUES (?, ?, ?, 'payment_confirmation', ?, NULL, 'sent', ?)`,
      [renewalRow.domain_id, renewalRow.domain_name, recipients.join(", "), getTodayIST(), subject]
    );
  } catch (err: any) {
    emailErr = err?.message || "Email send failed";
    await executeDb(
      `UPDATE domain_renewals SET confirmation_email_error = ? WHERE id = ?`,
      [emailErr, renewalRow.id]
    );
    await executeDb(
      `INSERT INTO domain_reminder_emails (domain_id, domain_name, client_email, reminder_type, reminder_date, auto_flag, status, subject, error_message)
       VALUES (?, ?, ?, 'payment_confirmation', ?, NULL, 'failed', ?, ?)`,
      [renewalRow.domain_id, renewalRow.domain_name, recipients.join(", "), getTodayIST(), subject, emailErr]
    );
  }

  await logAudit({
    userName: params.recordedBy || "Admin",
    action: "DOMAIN_RENEWAL_PAID",
    module: "domains",
    recordId: renewalRow.domain_id,
    details: `Renewed ${renewalRow.domain_name} for ${renewalRow.duration_years}yr (${prevExp} -> ${newExp}), Receipt ${receiptNumber}, ₹${params.paymentAmount} via ${params.paymentType}`,
  });

  return {
    success: true,
    receiptNumber,
    invoiceNumber: renewalRow.invoice_number,
    previousExpiryDate: prevExp,
    newExpiryDate: newExp,
    emailSent,
    emailError: emailErr || undefined,
  };
}

// ============================================================================
// AUTOMATIC DOMAIN EXPIRY REMINDERS (7d, 2d, 1d, On Expiry)
// ============================================================================

async function sendExpiryReminderEmailForDomain(dom: any, reminderType: "7_days" | "2_days" | "1_day" | "on_expiry" | "manual", isAuto: boolean) {
  const todayStr = getTodayIST();
  const expStr = toDateStr(dom.expiry_date);
  const renewPrice = Number(dom.renewal_price || 3500);
  const taxPct = Number(dom.tax_percent ?? 18);
  const total1Yr = taxPct > 0 ? Number((renewPrice * (1 + taxPct / 100)).toFixed(2)) : renewPrice;
  const renewUrl = `${COMPANY_INFO.website}/domain-renewal/${dom.id}?scope=domain`;

  const labelMap: Record<string, string> = {
    "7_days": "Expiring in 7 Days",
    "2_days": "Expiring in 2 Days",
    "1_day": "Expiring Tomorrow (1 Day Left)",
    on_expiry: "Expiring Today",
    manual: "Domain Renewal Notice",
  };
  const subject = `Domain Expiry Reminder (${labelMap[reminderType]}): ${dom.domain_name}`;
  const gstText = taxPct > 0 ? `incl. ${taxPct}% GST` : `No GST`;

  const html = buildBrandedEmailTemplate({
    title: subject,
    subtitle: `Automated Domain Renewal Reminder — ${dom.client_name}`,
    badgeText: labelMap[reminderType],
    bodyHtml: `
      <p style="font-size:14px;color:#0f172a;line-height:1.6;">
        Dear <strong>${dom.client_name}</strong>,<br/>
        Your domain <strong>${dom.domain_name}</strong> is scheduled for expiry on <strong>${expStr}</strong>. Please renew before expiration to avoid service interruption.
      </p>
      <div style="border:1px solid #cbd5e1;border-radius:10px;padding:16px;margin:16px 0;font-size:13px;line-height:1.8;color:#0f172a;">
        <div><strong>Domain Name:</strong> ${dom.domain_name}</div>
        <div><strong>Expiry Date:</strong> ${expStr}</div>
        <div><strong>1-Year Renewal Amount (${gstText}):</strong> ₹${total1Yr.toLocaleString("en-IN")}</div>
        <div><strong>Renewal Instructions:</strong> Click the <strong>Renew Now</strong> button below to select 1 or 2 years, download your renewal invoice, and submit payment confirmation.</div>
      </div>
    `,
    ctaLabel: "Renew Now",
    ctaUrl: renewUrl,
  });

  if (isAuto) {
    const pre: any = await executeDb(
      `INSERT IGNORE INTO domain_reminder_emails (domain_id, domain_name, client_email, reminder_type, reminder_date, auto_flag, status, subject)
       VALUES (?, ?, ?, ?, ?, 1, 'sent', ?)`,
      [dom.id, dom.domain_name, dom.client_email, reminderType, todayStr, subject]
    );
    if (pre.affectedRows === 0) {
      return { skippedDuplicate: true, sent: false };
    }
    try {
      await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} Domains`,
        to: dom.client_email,
        subject,
        html,
      });
      return { skippedDuplicate: false, sent: true };
    } catch (err: any) {
      await executeDb(
        `UPDATE domain_reminder_emails SET status = 'failed', error_message = ? WHERE id = ?`,
        [err?.message || "Email failed", pre.insertId]
      );
      return { skippedDuplicate: false, sent: false, error: err?.message };
    }
  } else {
    try {
      await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} Domains`,
        to: dom.client_email,
        subject,
        html,
      });
      await executeDb(
        `INSERT INTO domain_reminder_emails (domain_id, domain_name, client_email, reminder_type, reminder_date, auto_flag, status, subject)
         VALUES (?, ?, ?, ?, ?, NULL, 'sent', ?)`,
        [dom.id, dom.domain_name, dom.client_email, reminderType, todayStr, subject]
      );
      return { skippedDuplicate: false, sent: true };
    } catch (err: any) {
      await executeDb(
        `INSERT INTO domain_reminder_emails (domain_id, domain_name, client_email, reminder_type, reminder_date, auto_flag, status, subject, error_message)
         VALUES (?, ?, ?, ?, ?, NULL, 'failed', ?, ?)`,
        [dom.domain_id, dom.domain_name, dom.client_email, reminderType, todayStr, subject, err?.message || "Email failed"]
      );
      return { skippedDuplicate: false, sent: false, error: err?.message };
    }
  }
}

export async function runDomainExpiryReminders() {
  await ensureDomainRenewalTables();
  const todayStr = getTodayIST();
  const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();

  const domains: any[] = await queryDb(
    `SELECT * FROM domains_quotations WHERE status = 'active' AND email_reminders_enabled = 1 AND client_email != ''`
  );

  let sentCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  for (const dom of domains) {
    const expStr = toDateStr(dom.expiry_date);
    const expMs = new Date(`${expStr}T00:00:00Z`).getTime();
    const daysLeft = Math.round((expMs - todayMs) / 86400000);

    let remType: "7_days" | "2_days" | "1_day" | "on_expiry" | null = null;
    if (daysLeft === 7 && Number(dom.reminder_7d) === 1) remType = "7_days";
    else if (daysLeft === 2 && Number(dom.reminder_2d) === 1) remType = "2_days";
    else if (daysLeft === 1 && Number(dom.reminder_1d) === 1) remType = "1_day";
    else if (daysLeft === 0 && Number(dom.reminder_0d) === 1) remType = "on_expiry";

    if (!remType) continue;

    const r = await sendExpiryReminderEmailForDomain(dom, remType, true);
    if (r.skippedDuplicate) skippedCount++;
    else if (r.sent) sentCount++;
    else failedCount++;
  }

  return { success: true, sentCount, failedCount, skippedCount };
}

export async function sendManualDomainReminder(domainId: number) {
  await ensureDomainRenewalTables();
  const rows: any[] = await queryDb(`SELECT * FROM domains_quotations WHERE id = ? LIMIT 1`, [domainId]);
  if (!rows.length) throw new Error("Domain not found.");
  return sendExpiryReminderEmailForDomain(rows[0], "manual", false);
}

export async function retryFailedDomainReminder(emailLogId: number) {
  await ensureDomainRenewalTables();
  const rows: any[] = await queryDb(`SELECT * FROM domain_reminder_emails WHERE id = ? LIMIT 1`, [emailLogId]);
  if (!rows.length) throw new Error("Email log not found.");
  const log = rows[0];
  const dRows: any[] = await queryDb(`SELECT * FROM domains_quotations WHERE id = ? LIMIT 1`, [log.domain_id]);
  if (!dRows.length) throw new Error("Domain not found.");

  const res = await sendExpiryReminderEmailForDomain(dRows[0], "manual", false);
  await executeDb(`UPDATE domain_reminder_emails SET retry_count = retry_count + 1 WHERE id = ?`, [emailLogId]);
  return res;
}
