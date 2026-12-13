import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { ensureHrSchema } from "@/lib/hr-db";
import { sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";
import { createSystemNotification } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    await ensureHrSchema();
    const body = await request.json();

    const {
      companyDetail,
      contactPersonName,
      contactNumber,
      email,
      address,
      projectTitle,
      projectCategory,
      projectDescription,
      projectFeatures,
      projectNotes,
      handlingPerson,
      handlingPersonEmail,
      estimatedBudget,
    } = body;

    if (!contactPersonName || !email || !projectTitle) {
      return NextResponse.json(
        {
          success: false,
          error: "Contact Person Name, Email ID, and Project Title are required.",
        },
        { status: 400 }
      );
    }

    const cleanTitle = String(projectTitle).trim();
    const cleanCompany = String(companyDetail || contactPersonName).trim();
    const cleanContact = String(contactPersonName).trim();
    const cleanPhone = String(contactNumber || "").trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanAddress = String(address || "").trim();
    const cleanCategory = String(projectCategory || "AI & Custom Software").trim();
    const cleanDesc = String(projectDescription || "").trim();
    const cleanFeatures = String(projectFeatures || "").trim();
    const cleanNotes = String(projectNotes || "").trim();
    const cleanHandler = String(handlingPerson || "Engineering Lead Pod").trim();
    const cleanHandlerEmail = String(handlingPersonEmail || "").trim();

    const fullDescription = [
      cleanDesc,
      cleanFeatures ? `Key Features: ${cleanFeatures}` : "",
      cleanNotes ? `Project Notes: ${cleanNotes}` : "",
      cleanAddress ? `Client Address: ${cleanAddress}` : "",
      cleanHandler ? `Handling Person: ${cleanHandler}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    const slug =
      cleanTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Date.now();

    const projRes: any = await executeDb(
      `INSERT INTO projects (
        title, slug, category, client_name, client_company, client_email, client_phone,
        client_address, project_features, project_notes, handling_person, handling_person_email,
        budget, budget_type, monthly_billing_day, monthly_amount,
        description, status, next_invoice_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'full_payment', 1, 0, ?, 'planning', DATE_ADD(CURDATE(), INTERVAL 1 MONTH))`,
      [
        cleanTitle,
        slug,
        cleanCategory,
        cleanContact,
        cleanCompany,
        cleanEmail,
        cleanPhone || null,
        cleanAddress || null,
        cleanFeatures || null,
        cleanNotes || null,
        cleanHandler || null,
        cleanHandlerEmail || null,
        Number(estimatedBudget || 0),
        fullDescription || cleanTitle,
      ]
    );

    const projectId = projRes?.insertId;

    // Auto-assign matching team user into project_assignments if present
    if (projectId && cleanHandler) {
      try {
        let userRows: any[] = [];
        if (cleanHandlerEmail) {
          userRows = await queryDb(
            "SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1",
            [cleanHandlerEmail]
          );
        }
        if (userRows.length === 0) {
          userRows = await queryDb(
            "SELECT id FROM users WHERE LOWER(CONCAT(COALESCE(first_name,''), ' ', COALESCE(last_name,''))) LIKE ? LIMIT 1",
            [`%${cleanHandler.toLowerCase()}%`]
          );
        }
        if (userRows.length > 0) {
          await executeDb(
            "INSERT INTO project_assignments (project_id, user_id, role_in_project) VALUES (?, ?, ?)",
            [projectId, userRows[0].id, "Project Handling Lead"]
          );
        }
      } catch (assignErr) {
        console.warn("[Hire API] Auto project assignment skipped:", assignErr);
      }
    }

    await logAudit({
      userName: cleanContact,
      action: "HIRE_PROJECT_INTAKE",
      module: "projects",
      recordId: projectId,
      details: `New Hire Project "${cleanTitle}" submitted by ${cleanCompany} (${cleanEmail}) — Assigned to ${cleanHandler}`,
    });

    await createSystemNotification({
      title: `New Hire Project: ${cleanTitle}`,
      message: `${cleanCompany} (${cleanContact}) submitted a project inquiry assigned to ${cleanHandler}.`,
      type: "inquiry",
    }).catch(() => {});

    // Send Crisp White HTML Email to Client & CC Company Admin / Handling Person
    const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Project Proposal & Inquiry Received</title></head>
<body style="font-family:Arial,Helvetica,sans-serif; background:#f8fafc; margin:0; padding:24px; color:#0f172a;">
  <div style="max-width:640px; margin:0 auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:16px; overflow:hidden;">
    <div style="background:#ffffff; border-top:4px solid #1d4ed8; border-bottom:1px solid #e2e8f0; padding:22px 28px;">
      <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height:30px; display:block; margin-bottom:10px;" />
      <div style="font-size:11px; font-weight:700; text-transform:uppercase; color:#1d4ed8;">Project Engagement Registered (#${projectId})</div>
      <h2 style="margin:6px 0 0; font-size:20px; color:#0f172a;">${cleanTitle}</h2>
    </div>
    <div style="padding:24px 28px; font-size:13.5px; line-height:1.6; color:#334155;">
      <p>Dear <strong>${cleanContact}</strong>,</p>
      <p>Thank you for engaging <strong>XPERT WEB SOLUTION</strong>. Your project details have been added directly to our <strong>Projects &amp; Assignments Portal</strong> and assigned to <strong>${cleanHandler}</strong>.</p>
      <table style="width:100%; border-collapse:collapse; margin:16px 0; font-size:12.5px;">
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; width:36%; background:#f8fafc;">Company Detail</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanCompany}</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Contact Person</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanContact} (${cleanPhone || "N/A"})</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Address</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanAddress || "N/A"}</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Handling Person</td><td style="padding:7px 10px; border:1px solid #e2e8f0; color:#1d4ed8; font-weight:700;">${cleanHandler}</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Project Description</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanDesc || "As submitted"}</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Key Features</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanFeatures || "N/A"}</td></tr>
        <tr><td style="padding:7px 10px; border:1px solid #e2e8f0; font-weight:700; background:#f8fafc;">Project Notes</td><td style="padding:7px 10px; border:1px solid #e2e8f0;">${cleanNotes || "N/A"}</td></tr>
      </table>
      <p style="font-size:12px; color:#64748b;">Our team will connect with you shortly to finalize milestone planning and kick off execution.</p>
    </div>
  </div>
</body>
</html>`;

    const ccRecipients = [COMPANY_INFO.email, cleanHandlerEmail].filter(
      (addr) => Boolean(addr) && addr.toLowerCase() !== cleanEmail
    );

    const mailRes = await sendMailWithFailover({
      fromName: `${COMPANY_INFO.name} Projects`,
      to: cleanEmail,
      cc: ccRecipients.length > 0 ? ccRecipients : undefined,
      subject: `Project Engagement Received: ${cleanTitle} (${cleanCompany}) — Xpert Web Solution`,
      html: emailHtml,
    }).catch((err) => ({ success: false, error: err?.message }));

    return NextResponse.json({
      success: true,
      projectId,
      emailSent: Boolean((mailRes as any)?.success),
      message: `Project "${cleanTitle}" has been registered in Our Projects & Assignments and confirmation emailed to ${cleanEmail}!`,
    });
  } catch (err: any) {
    console.error("POST /api/hire error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to register project inquiry." },
      { status: 500 }
    );
  }
}
