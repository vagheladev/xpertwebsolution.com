import { NextRequest, NextResponse } from "next/server";
import { executeDb, queryDb, logAudit } from "@/lib/db";
import { ensureDomainRenewalTables } from "@/lib/domain-renewal-db";
import {
  confirmDomainRenewalPayment,
  createDomainRenewalInvoice,
  retryFailedDomainReminder,
  runDomainExpiryReminders,
  sendManualDomainReminder,
} from "@/lib/domain-renewal-engine";

async function checkDomainAccess(actorId?: number | string | null): Promise<boolean> {
  if (!actorId) return true;
  try {
    const rows: any[] = await queryDb(`SELECT role, permissions FROM users WHERE id = ? LIMIT 1`, [Number(actorId)]);
    if (!rows.length) return false;
    const role = String(rows[0].role || "").toLowerCase();
    if (role === "admin" || role === "super_admin") return true;
    try {
      const perms = typeof rows[0].permissions === "string" ? JSON.parse(rows[0].permissions) : rows[0].permissions;
      const mods: string[] = Array.isArray(perms?.modules) ? perms.modules : [];
      return mods.includes("*") || mods.includes("domains");
    } catch {
      return false;
    }
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  try {
    await ensureDomainRenewalTables();
    const { searchParams } = new URL(req.url);
    const domainId = Number(searchParams.get("domainId") || 0);

    if (domainId) {
      const dRows: any[] = await queryDb(`SELECT * FROM domains_quotations WHERE id = ? LIMIT 1`, [domainId]);
      if (!dRows.length) {
        return NextResponse.json({ success: false, message: "Domain not found." }, { status: 404 });
      }
      const renewals: any[] = await queryDb(
        `SELECT r.*, p.payment_type, p.transaction_number, p.payment_date, p.payment_amount, p.payment_notes
         FROM domain_renewals r
         LEFT JOIN domain_payments p ON r.id = p.renewal_id
         WHERE r.domain_id = ?
         ORDER BY r.created_at DESC, r.id DESC`,
        [domainId]
      );
      const emailHistory: any[] = await queryDb(
        `SELECT * FROM domain_reminder_emails WHERE domain_id = ? ORDER BY sent_at DESC, id DESC LIMIT 50`,
        [domainId]
      );
      let hostingPlans: any[] = [];
      try {
        hostingPlans = await queryDb(
          `SELECT id, plan_id, name, price_annual FROM hosting_plans WHERE is_active = 1 ORDER BY display_order ASC, id ASC`
        );
      } catch {}
      return NextResponse.json({
        success: true,
        domain: dRows[0],
        renewals,
        emailHistory,
        hostingPlans,
      });
    }

    // Renewal History & Reports with filters
    const client = String(searchParams.get("client") || "").trim().toLowerCase();
    const domain = String(searchParams.get("domain") || "").trim().toLowerCase();
    const paymentStatus = String(searchParams.get("paymentStatus") || "").trim().toLowerCase();
    const duration = Number(searchParams.get("duration") || 0);
    const dateFrom = String(searchParams.get("dateFrom") || "").trim();
    const dateTo = String(searchParams.get("dateTo") || "").trim();

    const whereParts: string[] = ["1=1"];
    const params: any[] = [];
    if (client) {
      whereParts.push("LOWER(r.client_name) LIKE ?");
      params.push(`%${client}%`);
    }
    if (domain) {
      whereParts.push("LOWER(r.domain_name) LIKE ?");
      params.push(`%${domain}%`);
    }
    if (["pending", "paid", "failed"].includes(paymentStatus)) {
      whereParts.push("r.payment_status = ?");
      params.push(paymentStatus);
    }
    if (duration === 1 || duration === 2) {
      whereParts.push("r.duration_years = ?");
      params.push(duration);
    }
    if (dateFrom) {
      whereParts.push("r.new_expiry_date >= ?");
      params.push(dateFrom);
    }
    if (dateTo) {
      whereParts.push("r.new_expiry_date <= ?");
      params.push(dateTo);
    }

    const renewals: any[] = await queryDb(
      `SELECT r.*, p.payment_type, p.transaction_number, p.payment_date, p.payment_amount, p.payment_notes
       FROM domain_renewals r
       LEFT JOIN domain_payments p ON r.id = p.renewal_id
       WHERE ${whereParts.join(" AND ")}
       ORDER BY r.created_at DESC, r.id DESC
       LIMIT 150`,
      params
    );

    const emailHistory: any[] = await queryDb(
      `SELECT * FROM domain_reminder_emails ORDER BY sent_at DESC, id DESC LIMIT 100`
    );

    return NextResponse.json({ success: true, renewals, emailHistory });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureDomainRenewalTables();
    const body = await req.json();
    const { action, actorId, actorName } = body;

    if (action === "create_renewal") {
      const res = await createDomainRenewalInvoice({
        domainId: Number(body.domainId),
        durationYears: Number(body.durationYears) === 2 ? 2 : 1,
        renewalScope: body.renewalScope,
        hostingPlanName: body.hostingPlanName,
        hostingPlanPrice: body.hostingPlanPrice !== undefined ? Number(body.hostingPlanPrice) : undefined,
        createdBy: actorName || "Client / Admin",
      });
      return NextResponse.json(res);
    }

    if (action === "submit_payment") {
      const res = await confirmDomainRenewalPayment({
        renewalId: Number(body.renewalId),
        paymentAmount: Number(body.paymentAmount),
        paymentDate: String(body.paymentDate || ""),
        paymentType: body.paymentType,
        transactionNumber: body.transactionNumber,
        paymentNotes: body.paymentNotes,
        recordedBy: actorName || "Admin",
        confirmed: Boolean(body.confirmed),
      });
      return NextResponse.json(res);
    }

    const allowed = await checkDomainAccess(actorId);
    if (!allowed) {
      return NextResponse.json(
        { success: false, message: "Permission denied: Admin or Staff with Domains access required." },
        { status: 403 }
      );
    }

    if (action === "update_domain_full") {
      const id = Number(body.id);
      if (!id) return NextResponse.json({ success: false, message: "Domain id required." }, { status: 400 });

      await executeDb(
        `UPDATE domains_quotations
         SET domain_name = ?,
             client_name = ?,
             client_email = ?,
             client_phone = ?,
             quotation_amount = ?,
             renewal_price = ?,
             tax_percent = ?,
             expiry_date = ?,
             status = ?,
             reminder_7d = ?,
             reminder_2d = ?,
             reminder_1d = ?,
             reminder_0d = ?,
             email_reminders_enabled = ?,
             expired_renewal_policy = ?
         WHERE id = ?`,
        [
          String(body.domainName || "").trim(),
          String(body.clientName || "").trim(),
          String(body.clientEmail || "").trim(),
          String(body.clientPhone || "").trim(),
          Number(body.quotationAmount || 0),
          Number(body.renewalPrice || 3500),
          Number(body.taxPercent ?? 18),
          String(body.expiryDate || "").slice(0, 10),
          body.status === "inactive" ? "inactive" : "active",
          body.reminder7d ? 1 : 0,
          body.reminder2d ? 1 : 0,
          body.reminder1d ? 1 : 0,
          body.reminder0d ? 1 : 0,
          body.emailRemindersEnabled ? 1 : 0,
          body.expiredRenewalPolicy === "from_today" ? "from_today" : "from_expiry",
          id,
        ]
      );

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "DOMAIN_UPDATED",
        module: "domains",
        recordId: id,
        details: `Updated domain ${body.domainName} (expiry ${body.expiryDate}, renewal ₹${body.renewalPrice}, status ${body.status})`,
      });

      return NextResponse.json({ success: true, message: "Domain & reminder settings updated!" });
    }

    if (action === "send_manual_email") {
      const res = await sendManualDomainReminder(Number(body.domainId));
      return NextResponse.json({
        success: res.sent,
        message: res.sent ? "Expiry reminder email sent to client." : res.error || "Failed to send email.",
      });
    }

    if (action === "retry_email") {
      const res = await retryFailedDomainReminder(Number(body.emailLogId));
      return NextResponse.json({
        success: res.sent,
        message: res.sent ? "Email retried and sent!" : res.error || "Retry failed.",
      });
    }

    if (action === "run_reminders") {
      const res = await runDomainExpiryReminders();
      return NextResponse.json(res);
    }

    return NextResponse.json({ success: false, message: "Invalid action." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 400 });
  }
}
