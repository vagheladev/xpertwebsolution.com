/**
 * Phase 3 - Module 5: Proforma & Tax Invoice Email Dispatcher
 * Sends branded, compliant invoices to clients with Punjab National Bank settlement details.
 */

import { sendMailWithFailover } from "@/lib/mailer";
import { executeDb, logAudit } from "@/lib/db";
import { Invoice, BillingSettings } from "@/types/revenue";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";

export async function sendInvoiceEmail(
  invoice: Invoice,
  settings?: BillingSettings | null
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const isProforma = invoice.invoice_type === "proforma";
    const title = isProforma ? "PROFORMA INVOICE" : "TAX INVOICE";
    const formattedTotal = formatCurrencyINR(invoice.total_amount);

    const bankName = settings?.bank_name || "Punjab National Bank";
    const accNo = settings?.bank_account_no || "9192000100012502";
    const ifsc = settings?.bank_ifsc || "PUNB0919200";
    const accName = settings?.bank_account_name || "VAGHELA DIPALI DHARMENDRASINH";
    const branch = settings?.bank_branch || "TARSALI, VADODARA";
    const upiId = settings?.bank_upi_id || "8488899089@upi";

    const subject = `[${title}] ${invoice.invoice_number} - Xpert Web Solution (${invoice.client_name})`;

    // Generate Itemized HTML Table Rows
    const itemRowsHtml = (invoice.items || [])
      .map(
        (item, idx) => `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px 12px; font-size: 13px; color: #1e293b;">
            <strong>${item.description}</strong>
            ${item.period ? `<div style="font-size: 11px; color: #64748b;">Period: ${item.period}</div>` : ""}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1e293b; text-align: center;">
            ${Number(item.quantity).toFixed(0)}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1e293b; text-align: right;">
            ${formatCurrencyINR(item.unit_price)}
          </td>
          <td style="padding: 10px 12px; font-size: 13px; color: #1e293b; font-weight: bold; text-align: right;">
            ${formatCurrencyINR(item.amount)}
          </td>
        </tr>
      `
      )
      .join("");

    const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title} - ${invoice.invoice_number}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; color: #0f172a;">
  <div style="max-width: 680px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05);">
    
    <!-- Top Header -->
    <div style="background: linear-gradient(135deg, #0B132B 0%, #1C2541 100%); padding: 32px; color: #ffffff;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start;">
        <div>
          <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; color: #38bdf8;">
            XPERT WEB SOLUTION
          </h1>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 4px; line-height: 1.4;">
            505 - Valam Hub, Near Kapurai Chowkdi, NH-8, Vadodara - 390024<br>
            Phone: +91 8488899089 | Email: dev@xpertwebsolution.com
          </div>
        </div>
        <div style="text-align: right;">
          <div style="display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; ${
            isProforma
              ? "background-color: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);"
              : "background-color: rgba(34, 197, 94, 0.2); color: #4ade80; border: 1px solid rgba(34, 197, 94, 0.4);"
          }">
            ${title}
          </div>
          <div style="font-size: 16px; font-weight: 800; color: #ffffff; margin-top: 8px; font-family: monospace;">
            ${invoice.invoice_number}
          </div>
        </div>
      </div>
    </div>

    <!-- Client & Invoice Info Strip -->
    <div style="padding: 24px 32px; background-color: #f1f5f9; border-bottom: 1px solid #e2e8f0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; vertical-align: top;">
            <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">BILLED TO:</div>
            <div style="font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 4px;">${invoice.client_name}</div>
            ${invoice.client_company ? `<div style="font-size: 12px; color: #475569;">${invoice.client_company}</div>` : ""}
            <div style="font-size: 12px; color: #475569;">${invoice.client_email}</div>
            ${invoice.client_phone ? `<div style="font-size: 12px; color: #475569;">${invoice.client_phone}</div>` : ""}
            ${invoice.client_gstin ? `<div style="font-size: 11px; color: #0284c7; font-weight: bold; margin-top: 2px;">GSTIN: ${invoice.client_gstin}</div>` : ""}
          </td>
          <td style="width: 50%; vertical-align: top; text-align: right;">
            <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase;">INVOICE DATES:</div>
            <div style="font-size: 12px; color: #334155; margin-top: 4px;">
              <strong>Issue Date:</strong> ${invoice.issue_date}
            </div>
            <div style="font-size: 12px; color: #334155; margin-top: 2px;">
              <strong>Due Date:</strong> ${invoice.due_date}
            </div>
            ${invoice.proforma_ref ? `<div style="font-size: 11px; color: #64748b; margin-top: 4px;">Proforma Ref: ${invoice.proforma_ref}</div>` : ""}
            <div style="margin-top: 6px;">
              <span style="display: inline-block; padding: 3px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; text-transform: uppercase; ${
                invoice.payment_status === "paid"
                  ? "background-color: #dcfce7; color: #166534;"
                  : "background-color: #fef3c7; color: #92400e;"
              }">
                Status: ${invoice.payment_status.toUpperCase()}
              </span>
            </div>
          </td>
        </tr>
      </table>
    </div>

    <!-- Itemized Deliverables Table -->
    <div style="padding: 24px 32px;">
      <table style="width: 100%; border-collapse: collapse; text-align: left;">
        <thead>
          <tr style="background-color: #f8fafc; border-bottom: 2px solid #cbd5e1;">
            <th style="padding: 10px 12px; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase;">Description / Service Deliverable</th>
            <th style="padding: 10px 12px; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; text-align: center;">Qty</th>
            <th style="padding: 10px 12px; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; text-align: right;">Rate</th>
            <th style="padding: 10px 12px; font-size: 11px; font-weight: 700; color: #475569; text-transform: uppercase; text-align: right;">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>

      <!-- Totals Summary -->
      <div style="margin-top: 16px; margin-left: auto; width: 260px;">
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 4px 0; color: #64748b;">Subtotal:</td>
            <td style="padding: 4px 0; text-align: right; font-weight: bold; color: #1e293b;">${formatCurrencyINR(invoice.subtotal)}</td>
          </tr>
          <tr>
            <td style="padding: 4px 0; color: #64748b;">GST (${invoice.gst_rate}%):</td>
            <td style="padding: 4px 0; text-align: right; color: #1e293b;">${formatCurrencyINR(invoice.gst_amount)}</td>
          </tr>
          <tr style="border-top: 2px solid #0f172a; border-bottom: 2px solid #0f172a;">
            <td style="padding: 8px 0; font-size: 15px; font-weight: 800; color: #0f172a;">Total Payable:</td>
            <td style="padding: 8px 0; text-align: right; font-size: 16px; font-weight: 800; color: #0284c7;">${formattedTotal}</td>
          </tr>
        </table>
      </div>
    </div>

    <!-- Official Bank Settlement Details -->
    <div style="margin: 0 32px 24px 32px; padding: 20px; background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px;">
      <div style="font-size: 12px; font-weight: 800; color: #1e40af; text-transform: uppercase; letter-spacing: 0.5px;">
        💳 Official Punjab National Bank Settlement Details:
      </div>
      <table style="width: 100%; margin-top: 10px; font-size: 12px; color: #1e3a8a; border-collapse: collapse;">
        <tr>
          <td style="width: 50%; padding: 3px 0;"><strong>Bank Name:</strong> ${bankName}</td>
          <td style="width: 50%; padding: 3px 0;"><strong>A/C No:</strong> <span style="font-family: monospace; font-weight: bold;">${accNo}</span></td>
        </tr>
        <tr>
          <td style="padding: 3px 0;"><strong>A/C Holder Name:</strong> ${accName}</td>
          <td style="padding: 3px 0;"><strong>IFSC Code:</strong> <span style="font-family: monospace; font-weight: bold;">${ifsc}</span></td>
        </tr>
        <tr>
          <td style="padding: 3px 0;"><strong>Branch:</strong> ${branch}</td>
          <td style="padding: 3px 0;"><strong>Official UPI ID:</strong> <span style="font-family: monospace; font-weight: bold; color: #059669;">${upiId}</span></td>
        </tr>
      </table>
    </div>

    <!-- Terms & Footer -->
    <div style="padding: 20px 32px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; line-height: 1.5;">
      <div><strong>Standard Terms:</strong></div>
      <div>1. Invoices are due within 7 days from issue date. Services auto-renew upon payment receipt.</div>
      <div>2. Please share transaction screenshot / UTR number via WhatsApp (+91 8488899089) for instant verification.</div>
      <div style="margin-top: 12px; text-align: center; color: #94a3b8;">
        This is a computer-generated document issued by Xpert Web Solution • https://xpertwebsolution.com/
      </div>
    </div>

  </div>
</body>
</html>
    `;

    const res = await sendMailWithFailover({
      to: invoice.client_email,
      cc: ["dev@xpertwebsolution.com", "vagheladevr@gmail.com"],
      subject,
      html,
    });

    if (res.success) {
      await executeDb(`UPDATE invoices SET email_sent_at = NOW() WHERE id = ?`, [invoice.id]);
      await logAudit({
        action: "invoice_email_dispatch",
        module: "invoice",
        recordId: invoice.id,
        details: `Dispatched ${invoice.invoice_type} #${invoice.invoice_number} to ${invoice.client_email}`,
      });
      return { success: true, messageId: res.messageId };
    } else {
      return { success: false, error: res.primaryError || "Email dispatch failed" };
    }
  } catch (error: any) {
    console.error("sendInvoiceEmail error:", error);
    return { success: false, error: error.message || "Failed to dispatch invoice email" };
  }
}
