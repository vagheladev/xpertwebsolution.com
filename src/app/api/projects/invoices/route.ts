import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { sendInvoiceEmail } from "@/lib/mailer";
import { createSystemNotification } from "@/lib/notifications";

// Helper to format Month Upper, e.g. "APRIL" or "NOVEMBER"
function getMonthUpper(date: Date = new Date()): string {
  return date.toLocaleString("en-US", { month: "long" }).toUpperCase();
}

// Monthly invoices are generated for the previous calendar month (e.g., Dec 2026 -> NOVEMBER 2026)
function getPreviousMonthDate(date: Date = new Date()): Date {
  return new Date(date.getFullYear(), date.getMonth() - 1, 1);
}

function getFormattedDate(date: Date = new Date()): string {
  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

let invoiceSendCountEnsured = false;
async function ensureInvoiceSendCountColumn() {
  if (invoiceSendCountEnsured) return;
  try {
    const cols: any[] = await queryDb(`SHOW COLUMNS FROM project_invoices LIKE 'email_send_count'`);
    if (cols.length === 0) {
      await executeDb(`ALTER TABLE project_invoices ADD COLUMN email_send_count INT DEFAULT 0`);
      await executeDb(
        `UPDATE project_invoices SET email_send_count = CASE WHEN email_sent_at IS NOT NULL THEN 1 ELSE 0 END`
      );
    }
    const itemCols: any[] = await queryDb(`SHOW COLUMNS FROM project_invoices LIKE 'items_json'`);
    if (itemCols.length === 0) {
      await executeDb(`ALTER TABLE project_invoices ADD COLUMN items_json TEXT NULL`);
    }
    invoiceSendCountEnsured = true;
  } catch {}
}

export async function GET(request: NextRequest) {
  try {
    await ensureInvoiceSendCountColumn();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const status = searchParams.get("status");

    let sql = `
      SELECT 
        i.*,
        p.title as project_title,
        p.budget_type,
        p.monthly_billing_day,
        p.monthly_amount as project_monthly_rate
      FROM project_invoices i
      LEFT JOIN projects p ON i.project_id = p.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (projectId) {
      sql += ` AND i.project_id = ?`;
      params.push(projectId);
    }
    if (status) {
      sql += ` AND i.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY i.created_at DESC`;

    const invoices = await queryDb(sql, params);
    return NextResponse.json({ success: true, invoices });
  } catch (error: any) {
    console.error("GET /api/projects/invoices error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to load project invoices: " + error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureInvoiceSendCountColumn();
    const body = await request.json();
    const { action } = body;

    // =========================================================================
    // 1. GENERATE MONTHLY INVOICE & SEND EMAIL WITH CC ADMIN
    // =========================================================================
    if (action === "generate_monthly_invoice") {
      const {
        projectId,
        customMonth,
        customAmount,
        customDescription,
        customComments,
        items,
        actorId,
        actorName,
      } = body;

      if (!projectId) {
        return NextResponse.json(
          { success: false, error: "Project ID is required." },
          { status: 400 }
        );
      }

      const projects: any[] = await queryDb(
        "SELECT * FROM projects WHERE id = ?",
        [projectId]
      );

      if (!projects || projects.length === 0) {
        return NextResponse.json(
          { success: false, error: "Project not found." },
          { status: 404 }
        );
      }

      const proj = projects[0];
      const now = new Date();
      const prevMonthDate = getPreviousMonthDate(now);
      const defaultBillingMonthStr = `${getMonthUpper(prevMonthDate)} ${prevMonthDate.getFullYear()}`;
      const billingMonthStr = (customMonth || defaultBillingMonthStr).trim();
      const cleanItems =
        Array.isArray(items) && items.length > 0
          ? items
              .map((it: any) => ({
                description: String(it?.description || "").trim(),
                amount: Number(it?.amount || 0),
              }))
              .filter((it: any) => it.description)
          : [];
      const summedAmount =
        cleanItems.length > 0
          ? cleanItems.reduce((s: number, it: any) => s + Number(it.amount || 0), 0)
          : Number(customAmount || proj.monthly_amount || 10000.0);
      const invoiceAmount = summedAmount;

      // Generate Invoice Number format e.g. XWS/APRIL/14 or XWS/NOV/26/01
      const monthPrefix = billingMonthStr.split(" ")[0] || getMonthUpper(now);
      const randomSeq = Math.floor(10 + Math.random() * 89);
      const invoiceNumber = `XWS/${monthPrefix}/${randomSeq}`;

      const clientCompany = proj.client_company || proj.client_name || "Enterprise Client";
      const invoiceTitle = `INVOICE FOR IT SOFTWARE SUPPORT FOR ${billingMonthStr}`;
      const description =
        cleanItems.length > 0
          ? cleanItems[0].description
          : customDescription ||
            proj.invoice_description ||
            `SOFTWARE SUPPORT FOR ${billingMonthStr} ${proj.title.toUpperCase()} - ${clientCompany.toUpperCase()}`;
      const finalItems =
        cleanItems.length > 0 ? cleanItems : [{ description, amount: invoiceAmount }];
      const invoiceDateStr = now.toISOString().slice(0, 10);

      const receiverAddress =
        "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA";
      const bankAccountNo = "9192000100012502";
      const bankAccountName = "VAGHELA DIPALI DHARMENDRASINH";
      const bankIfsc = "PUNB0919200";
      const bankBranch = "TARSALI";
      const notes =
        "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.";
      const ccAdmin = "admin@xpertwebsolution.com";

      // Insert into project_invoices
      const res: any = await executeDb(
        `INSERT INTO project_invoices (
          project_id,
          invoice_number,
          invoice_date,
          billing_month,
          title,
          description,
          client_name,
          client_company,
          client_email,
          cc_admin_email,
          amount,
          comments,
          status,
          receiver_name,
          receiver_address,
          bank_account_no,
          bank_account_name,
          bank_ifsc,
          bank_branch,
          notes,
          items_json,
          email_sent_at,
          email_send_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'sent', 'XPERT WEB SOLUTION', ?, ?, ?, ?, ?, ?, ?, NOW(), 1)`,
        [
          proj.id,
          invoiceNumber,
          invoiceDateStr,
          billingMonthStr,
          invoiceTitle,
          description,
          proj.client_name,
          clientCompany,
          proj.client_email,
          ccAdmin,
          invoiceAmount,
          customComments || "Monthly IT Software Support & Maintenance Retainer SLA",
          receiverAddress,
          bankAccountNo,
          bankAccountName,
          bankIfsc,
          bankBranch,
          notes,
          JSON.stringify(finalItems),
        ]
      );

      const invoiceId = res.insertId;

      // Update project last and next invoice dates
      await executeDb(
        `UPDATE projects 
         SET last_invoice_date = CURDATE(), 
             next_invoice_date = DATE_ADD(CURDATE(), INTERVAL 1 MONTH) 
         WHERE id = ?`,
        [proj.id]
      );

      // Auto Send Email to Client and CC with Admin
      const emailResult = await sendInvoiceEmail({
        toEmail: proj.client_email,
        clientName: proj.client_name,
        clientCompany,
        invoiceNumber,
        invoiceDate: getFormattedDate(now),
        billingMonth: billingMonthStr,
        projectName: proj.title,
        amount: invoiceAmount,
        description,
        comments: customComments || "Monthly IT Software Support Retainer SLA",
        bankAccountNo,
        bankAccountName,
        bankIfsc,
        bankBranch,
        receiverAddress,
        ccAdminEmail: ccAdmin,
        notes,
        items: finalItems,
      });

      // Audit Log
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "GENERATE_MONTHLY_INVOICE",
        module: "projects",
        recordId: invoiceId,
        details: `Generated monthly invoice ${invoiceNumber} (₹${invoiceAmount.toLocaleString()}) for ${proj.title} and emailed to ${proj.client_email} (CC: ${ccAdmin})`,
      });

      try {
        await createSystemNotification({
          type: "invoice",
          title: `Project Invoice Generated: ${invoiceNumber} (${proj.title})`,
          message: `Invoice ${invoiceNumber} of ₹${invoiceAmount.toLocaleString()} has been generated for ${proj.title}.\n\nClient: ${proj.client_name} (${proj.client_email})\nBilling Period: ${billingMonthStr}\nAmount: ₹${invoiceAmount.toLocaleString()}`,
          link: "/admin",
          metadata: {
            invoice_number: invoiceNumber,
            project: proj.title,
            client: proj.client_name,
            amount: `₹${invoiceAmount.toLocaleString()}`,
            billing_period: billingMonthStr,
          },
        });
      } catch (e) {}

      return NextResponse.json({
        success: true,
        message: `Invoice ${invoiceNumber} generated successfully! Sent to ${proj.client_email} and CC to ${ccAdmin}.`,
        invoiceId,
        invoiceNumber,
        emailResult,
        invoice: {
          id: invoiceId,
          project_id: proj.id,
          project_title: proj.title,
          invoice_number: invoiceNumber,
          invoice_date: invoiceDateStr,
          billing_month: billingMonthStr,
          title: invoiceTitle,
          description,
          client_name: proj.client_name,
          client_company: clientCompany,
          client_email: proj.client_email,
          cc_admin_email: ccAdmin,
          amount: invoiceAmount,
          comments: customComments || "Monthly IT Software Support Retainer SLA",
          status: "sent",
          receiver_name: "XPERT WEB SOLUTION",
          receiver_address: receiverAddress,
          bank_account_no: bankAccountNo,
          bank_account_name: bankAccountName,
          bank_ifsc: bankIfsc,
          bank_branch: bankBranch,
          notes,
          email_sent_at: new Date().toISOString(),
        },
      });
    }

    // =========================================================================
    // 2. RUN AUTO MONTHLY INVOICE GENERATOR FOR ALL MONTHLY PROJECTS
    // =========================================================================
    if (action === "run_monthly_cron_all") {
      const { actorId, actorName } = body;
      const monthlyProjects: any[] = await queryDb(
        `SELECT * FROM projects WHERE budget_type = 'monthly' AND status != 'completed' AND status != 'on_hold'`
      );

      const generated: any[] = [];
      const now = new Date();
      const prevMonthDate = getPreviousMonthDate(now);
      const currentMonthStr = `${getMonthUpper(prevMonthDate)} ${prevMonthDate.getFullYear()}`;

      for (const proj of monthlyProjects) {
        // Check if invoice for this month already exists
        const existing: any[] = await queryDb(
          `SELECT id, invoice_number FROM project_invoices WHERE project_id = ? AND billing_month = ?`,
          [proj.id, currentMonthStr]
        );

        if (existing.length === 0) {
          const invoiceAmount = Number(proj.monthly_amount || 10000.0);
          const monthPrefix = getMonthUpper(prevMonthDate);
          const randomSeq = Math.floor(10 + Math.random() * 89);
          const invoiceNumber = `XWS/${monthPrefix}/${randomSeq}`;

          const clientCompany = proj.client_company || proj.client_name || "Enterprise Client";
          const invoiceTitle = `INVOICE FOR IT SOFTWARE SUPPORT FOR ${currentMonthStr}`;
          const description =
            proj.invoice_description ||
            `SOFTWARE SUPPORT FOR ${currentMonthStr} ${proj.title.toUpperCase()} - ${clientCompany.toUpperCase()}`;
          const invoiceDateStr = now.toISOString().slice(0, 10);

          const receiverAddress =
            "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA";
          const bankAccountNo = "9192000100012502";
          const bankAccountName = "VAGHELA DIPALI DHARMENDRASINH";
          const bankIfsc = "PUNB0919200";
          const bankBranch = "TARSALI";
          const notes =
            "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA.";
          const ccAdmin = "admin@xpertwebsolution.com";

          const res: any = await executeDb(
            `INSERT INTO project_invoices (
              project_id,
              invoice_number,
              invoice_date,
              billing_month,
              title,
              description,
              client_name,
              client_company,
              client_email,
              cc_admin_email,
              amount,
              comments,
              status,
              receiver_name,
              receiver_address,
              bank_account_no,
              bank_account_name,
              bank_ifsc,
              bank_branch,
              notes,
              email_sent_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Automated Monthly SLA Billing Cycle', 'sent', 'XPERT WEB SOLUTION', ?, ?, ?, ?, ?, ?, NOW())`,
            [
              proj.id,
              invoiceNumber,
              invoiceDateStr,
              currentMonthStr,
              invoiceTitle,
              description,
              proj.client_name,
              clientCompany,
              proj.client_email,
              ccAdmin,
              invoiceAmount,
              receiverAddress,
              bankAccountNo,
              bankAccountName,
              bankIfsc,
              bankBranch,
              notes,
            ]
          );

          await executeDb(
            `UPDATE projects 
             SET last_invoice_date = CURDATE(), 
                 next_invoice_date = DATE_ADD(CURDATE(), INTERVAL 1 MONTH) 
             WHERE id = ?`,
            [proj.id]
          );

          await sendInvoiceEmail({
            toEmail: proj.client_email,
            clientName: proj.client_name,
            clientCompany,
            invoiceNumber,
            invoiceDate: getFormattedDate(now),
            billingMonth: currentMonthStr,
            projectName: proj.title,
            amount: invoiceAmount,
            description,
            comments: "Automated Monthly IT Software Support Retainer SLA",
            bankAccountNo,
            bankAccountName,
            bankIfsc,
            bankBranch,
            receiverAddress,
            ccAdminEmail: ccAdmin,
          });

          generated.push({
            id: res.insertId,
            project_id: proj.id,
            project_title: proj.title,
            invoice_number: invoiceNumber,
            amount: invoiceAmount,
            recipient: proj.client_email,
          });
        }
      }

      await logAudit({
        userId: actorId,
        userName: actorName || "System Cron",
        action: "RUN_MONTHLY_INVOICE_CRON",
        module: "projects",
        details: `Executed monthly invoice cron. Generated ${generated.length} invoices with emails sent and CC to admin.`,
      });

      return NextResponse.json({
        success: true,
        message: `Monthly invoice generation completed. ${generated.length} new invoices created and dispatched to clients & CC admin!`,
        count: generated.length,
        invoices: generated,
      });
    }

    // =========================================================================
    // 3. UPDATE INVOICE STATUS (e.g. 'paid')
    // =========================================================================
    if (action === "update_status") {
      const { id, status, actorId, actorName } = body;
      await executeDb(`UPDATE project_invoices SET status = ? WHERE id = ?`, [
        status,
        id,
      ]);

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "UPDATE_INVOICE_STATUS",
        module: "projects",
        recordId: id,
        details: `Updated invoice #${id} status to ${status}`,
      });

      return NextResponse.json({
        success: true,
        message: `Invoice status updated to ${status}.`,
      });
    }

    // =========================================================================
    // 4. RESEND INVOICE EMAIL
    // =========================================================================
    if (action === "resend_email") {
      const { id, actorId, actorName } = body;
      const invs: any[] = await queryDb(
        `SELECT i.*, p.title as project_title 
         FROM project_invoices i 
         LEFT JOIN projects p ON i.project_id = p.id 
         WHERE i.id = ?`,
        [id]
      );

      if (invs.length === 0) {
        return NextResponse.json({ success: false, error: "Invoice not found." }, { status: 404 });
      }

      const inv = invs[0];
      const now = new Date(inv.invoice_date);
      let invItems: Array<{ description: string; amount: number }> | undefined;
      if (Array.isArray(body.items) && body.items.length > 0) {
        invItems = body.items
          .map((it: any) => ({ description: String(it?.description || "").trim(), amount: Number(it?.amount || 0) }))
          .filter((it: any) => it.description);
        if (invItems && invItems.length > 0) {
          const newSum = invItems.reduce((s, it) => s + Number(it.amount || 0), 0);
          await executeDb(
            `UPDATE project_invoices SET items_json = ?, description = ?, amount = ? WHERE id = ?`,
            [JSON.stringify(invItems), invItems[0].description, newSum, id]
          );
          inv.amount = newSum;
          inv.description = invItems[0].description;
        }
      } else if (inv.items_json) {
        try {
          invItems = JSON.parse(inv.items_json);
        } catch {}
      }

      await sendInvoiceEmail({
        toEmail: inv.client_email,
        clientName: inv.client_name,
        clientCompany: inv.client_company,
        invoiceNumber: inv.invoice_number,
        invoiceDate: getFormattedDate(now),
        billingMonth: inv.billing_month,
        projectName: inv.project_title || "Software Project",
        amount: Number(inv.amount),
        description: inv.description,
        comments: inv.comments,
        bankAccountNo: inv.bank_account_no,
        bankAccountName: inv.bank_account_name,
        bankIfsc: inv.bank_ifsc,
        bankBranch: inv.bank_branch,
        receiverAddress: inv.receiver_address,
        ccAdminEmail: inv.cc_admin_email,
        notes: inv.notes,
        items: invItems,
      });

      await executeDb(
        `UPDATE project_invoices SET email_sent_at = NOW(), email_send_count = COALESCE(email_send_count, 0) + 1 WHERE id = ?`,
        [id]
      );

      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "RESEND_INVOICE_EMAIL",
        module: "projects",
        recordId: id,
        details: `Resent invoice email ${inv.invoice_number} to ${inv.client_email} (CC: ${inv.cc_admin_email})`,
      });

      return NextResponse.json({
        success: true,
        message: `Invoice email resent to ${inv.client_email} and CC ${inv.cc_admin_email}!`,
      });
    }

    // =========================================================================
    // 5. DELETE INVOICE
    // =========================================================================
    if (action === "delete_invoice") {
      const { id, actorId, actorName } = body;
      await executeDb(`DELETE FROM project_invoices WHERE id = ?`, [id]);
      await logAudit({
        userId: actorId,
        userName: actorName || "Admin",
        action: "DELETE_INVOICE",
        module: "projects",
        recordId: id,
        details: `Deleted invoice #${id}`,
      });
      return NextResponse.json({ success: true, message: "Invoice removed." });
    }

    return NextResponse.json({ success: false, error: "Invalid action." }, { status: 400 });
  } catch (error: any) {
    console.error("POST /api/projects/invoices error:", error.message);
    return NextResponse.json(
      { success: false, error: "Failed to process invoice request: " + error.message },
      { status: 500 }
    );
  }
}
