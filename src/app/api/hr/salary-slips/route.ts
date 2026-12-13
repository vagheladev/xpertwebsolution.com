import { NextRequest, NextResponse } from "next/server";
import { queryDb, executeDb, logAudit } from "@/lib/db";
import { ensureHrSchema } from "@/lib/hr-db";
import { generateSalarySlipPdfBuffer } from "@/lib/hr-pdf";
import {
  computePayslipBreakdown,
  fmtDec,
  fmtMoney,
} from "@/lib/payslip-format";
import { sendMailWithFailover } from "@/lib/mailer";
import { COMPANY_INFO } from "@/data/company";

export const dynamic = "force-dynamic";

function buildWordDocHtml(s: any): string {
  const calc = computePayslipBreakdown(s);
  const numRows = Math.max(calc.earningsRows.length, calc.deductionRows.length, 5);
  let tableRows = "";
  for (let i = 0; i < numRows; i++) {
    const er = calc.earningsRows[i];
    const ded = calc.deductionRows[i];
    tableRows += `
      <tr>
        <td style="border:1px solid #334155; padding:5px 8px; font-weight:700;">${er ? er.label : ""}</td>
        <td style="border:1px solid #334155; padding:5px 8px; text-align:right;">${er ? fmtDec(er.payable) : ""}</td>
        <td style="border:1px solid #334155; padding:5px 8px; text-align:right;">${er ? fmtDec(er.earned) : ""}</td>
        <td style="border:1px solid #334155; padding:5px 8px; font-weight:700;">${ded ? ded.label : ""}</td>
        <td style="border:1px solid #334155; padding:5px 8px; text-align:right;">${ded ? fmtDec(ded.amount) : ""}</td>
      </tr>
    `;
  }

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>Pay Slip - ${s.employee_name}</title></head>
<body style="background:#ffffff; color:#0f172a; font-family:Arial, Helvetica, sans-serif; font-size:12px; margin:20px;">
  <div style="max-width:820px; margin:0 auto; background:#ffffff; border:1.5px solid #334155; padding:16px;">
    <div style="text-align:center; margin-bottom:10px;">
      <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height:42px; margin-bottom:6px;" />
      <div style="font-size:16px; font-weight:800; color:#0f172a;">XPERT WEB SOLUTION</div>
      <div style="font-size:11px; color:#334155; margin-top:2px;">505, VALAM HUB, THE BUSINESS HARBAR, NEAR GIRIRAJ HOTEL, KAPURAI CHOKDI, NH8, VADODARA 390024</div>
    </div>

    <div style="border-top:1px solid #334155; border-bottom:1px solid #334155; padding:6px 10px; background:#f8fafc; text-align:center; font-weight:700; font-size:13px;">
      Pay Slip &nbsp;&nbsp; for the period from ${calc.periodLabel}
    </div>

    <table style="width:100%; border-collapse:collapse; margin-top:6px; font-size:11px;">
      <tr>
        <td style="width:38%; vertical-align:top; padding:6px; border:1px solid #cbd5e1;">
          <div><strong>Employee Name:</strong> ${s.employee_name || ""}</div>
          <div><strong>Client Name:</strong> ${s.client_name || "XPERT WEB SOLUTION"}</div>
          <div><strong>Site Name:</strong> ${s.site_name || ""}</div>
          <div><strong>DOJ:</strong> ${s.doj || ""}</div>
          <div><strong>Month Days:</strong> ${fmtDec(calc.monthDays)}</div>
          <div><strong>Payable Days:</strong> ${fmtDec(calc.payableDays)}</div>
          <div><strong>DOB:</strong> ${s.dob || ""}</div>
          <div><strong>Designation:</strong> ${s.designation || ""}</div>
        </td>
        <td style="width:32%; vertical-align:top; padding:6px; border:1px solid #cbd5e1;">
          <div><strong>Code:</strong> ${s.employee_code || `XWS${String(s.id || 1).padStart(4, "0")}`}</div>
          <div><strong>PAN:</strong> ${s.pan_no || ""}</div>
          <div><strong>ESIC No.:</strong> ${s.esic_no || ""}</div>
          <div><strong>EPF No.:</strong> ${s.epf_no || ""}</div>
          <div><strong>UAN:</strong> ${s.uan_no || ""}</div>
          <div><strong>Aadhar No.:</strong> ${s.aadhar_no || ""}</div>
        </td>
        <td style="width:30%; vertical-align:top; padding:6px; border:1px solid #cbd5e1;">
          <div><strong>Working Days:</strong> ${fmtDec(calc.workingDays)}</div>
          <div><strong>Paid Holidays:</strong> ${fmtDec(calc.paidHolidays)}</div>
          <div><strong>Weekly Offs:</strong> ${fmtDec(calc.weeklyOffs)}</div>
          <div><strong>Paid Leave:</strong> ${fmtDec(calc.paidLeave)}</div>
          <div><strong>Absent Days:</strong> ${fmtDec(calc.absentDays)}</div>
        </td>
      </tr>
    </table>

    <table style="width:100%; border-collapse:collapse; margin-top:8px; font-size:11.5px;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th style="border:1px solid #334155; padding:6px 8px; text-align:left;">Earnings</th>
          <th style="border:1px solid #334155; padding:6px 8px; text-align:right;">Payable</th>
          <th style="border:1px solid #334155; padding:6px 8px; text-align:right;">Earned</th>
          <th style="border:1px solid #334155; padding:6px 8px; text-align:left;">Deductions</th>
          <th style="border:1px solid #334155; padding:6px 8px; text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${tableRows}
        <tr style="background:#f8fafc; font-weight:800;">
          <td style="border:1px solid #334155; padding:6px 8px;">Total Earnings</td>
          <td style="border:1px solid #334155; padding:6px 8px; text-align:right;">${fmtDec(calc.totalEarnings)}</td>
          <td style="border:1px solid #334155; padding:6px 8px; text-align:right;">${fmtDec(calc.totalEarnings)}</td>
          <td style="border:1px solid #334155; padding:6px 8px;">Total Deductions</td>
          <td style="border:1px solid #334155; padding:6px 8px; text-align:right;">${fmtDec(calc.totalDeductions)}</td>
        </tr>
        <tr style="background:#eff6ff; font-weight:800;">
          <td colspan="3" style="border:1px solid #334155; padding:7px 8px; font-size:11px;">${calc.amountWords}</td>
          <td style="border:1px solid #334155; padding:7px 8px;">Net Pay Amount</td>
          <td style="border:1px solid #334155; padding:7px 8px; text-align:right; color:#1d4ed8; font-size:13px;">${fmtMoney(calc.netPay)}</td>
        </tr>
      </tbody>
    </table>

    <div style="border:1px solid #cbd5e1; padding:8px 10px; margin-top:8px; font-size:11px; background:#ffffff;">
      <div>Payment transferred to Employee A/c. no <strong>${s.bank_account || "On File"}</strong>${
    s.bank_name ? ` of <strong>${s.bank_name}</strong>` : ""
  } via direct transfer</div>
      <div style="margin-top:4px; color:#64748b; font-style:italic;">This is computer generated advice and does not require signature</div>
    </div>
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  try {
    await ensureHrSchema();
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");
    const slipId = Number(searchParams.get("id"));
    const month = searchParams.get("month");
    const email = searchParams.get("email");

    if ((action === "download_pdf" || action === "download_doc") && slipId) {
      const rows: any[] = await queryDb(
        "SELECT * FROM employee_salary_slips WHERE id = ? LIMIT 1",
        [slipId]
      );
      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "Salary slip not found" },
          { status: 404 }
        );
      }
      const s = rows[0];
      const safeEmp = (s.employee_name || "Employee").replace(/[^a-zA-Z0-9_-]/g, "_");

      if (action === "download_doc") {
        const docHtml = buildWordDocHtml(s);
        return new NextResponse(docHtml, {
          status: 200,
          headers: {
            "Content-Type": "application/msword; charset=utf-8",
            "Content-Disposition": `attachment; filename="Salary-Slip-${safeEmp}-${s.salary_month}.doc"`,
          },
        });
      }

      const pdfBuf = generateSalarySlipPdfBuffer({
        ...s,
        slipNumber: `XWS-PAY-${s.salary_month}-${String(s.id).padStart(4, "0")}`,
      });

      return new NextResponse(new Uint8Array(pdfBuf), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="Salary-Slip-${safeEmp}-${s.salary_month}.pdf"`,
        },
      });
    }

    let sql = "SELECT * FROM employee_salary_slips";
    const conds: string[] = [];
    const params: any[] = [];
    if (month) {
      conds.push("salary_month = ?");
      params.push(month);
    }
    if (email) {
      conds.push("LOWER(employee_email) = ?");
      params.push(email.trim().toLowerCase());
    }
    if (conds.length > 0) sql += " WHERE " + conds.join(" AND ");
    sql += " ORDER BY salary_month DESC, id DESC";

    const slips = await queryDb(sql, params);
    return NextResponse.json({ success: true, slips });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to fetch salary slips" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureHrSchema();
    const body = await request.json();
    const { action, actorId, actorName } = body;

    if (action === "create_or_update") {
      const {
        id,
        team_member_id,
        user_id,
        employee_name,
        employee_email,
        employee_code,
        client_name,
        site_name,
        designation,
        department,
        doj,
        dob,
        month_days,
        payable_days,
        working_days,
        paid_holidays,
        weekly_offs,
        paid_leave,
        absent_days,
        pan_no,
        esic_no,
        epf_no,
        uan_no,
        aadhar_no,
        salary_month,
        pay_date,
        basic_salary,
        hra,
        conveyance,
        cca,
        medical_allowance,
        allowances,
        bonus,
        pf_deduction,
        pt_deduction,
        tds_deduction,
        other_deductions,
        payment_mode,
        bank_account,
        bank_name,
        status,
        notes,
      } = body;

      if (!employee_name || !employee_email || !salary_month) {
        return NextResponse.json(
          {
            success: false,
            error: "Employee name, email, and salary month are required.",
          },
          { status: 400 }
        );
      }

      const b = Number(basic_salary) || 0;
      const h = Number(hra) || 0;
      const conv = Number(conveyance) || 0;
      const ccaVal = Number(cca) || 0;
      const med = Number(medical_allowance) || 0;
      const al = Number(allowances) || 0;
      const bn = Number(bonus) || 0;
      const pf = Number(pf_deduction) || 0;
      const pt = Number(pt_deduction) || 0;
      const tds = Number(tds_deduction) || 0;
      const oth = Number(other_deductions) || 0;
      const gross = b + h + conv + ccaVal + med + al + bn;
      const net = Math.max(0, gross - (pf + pt + tds + oth));

      const values = [
        team_member_id || null,
        user_id || null,
        employee_name,
        employee_email,
        employee_code || "",
        client_name || "XPERT WEB SOLUTION",
        site_name || "",
        designation || "Software Engineer",
        department || "Engineering",
        doj || "",
        dob || "",
        Number(month_days ?? 31),
        Number(payable_days ?? 23),
        Number(working_days ?? 23),
        Number(paid_holidays ?? 0),
        Number(weekly_offs ?? 0),
        Number(paid_leave ?? 0),
        Number(absent_days ?? 0),
        pan_no || "",
        esic_no || "",
        epf_no || "",
        uan_no || "",
        aadhar_no || "",
        salary_month,
        pay_date || new Date().toISOString().slice(0, 10),
        b,
        h,
        conv,
        ccaVal,
        med,
        al,
        bn,
        pf,
        pt,
        tds,
        oth,
        gross,
        net,
        payment_mode || "Direct Bank Transfer",
        bank_account || "",
        bank_name || "",
        status || "issued",
        notes || "",
      ];

      if (id) {
        await executeDb(
          `UPDATE employee_salary_slips
           SET team_member_id = ?, user_id = ?, employee_name = ?, employee_email = ?,
               employee_code = ?, client_name = ?, site_name = ?, designation = ?, department = ?,
               doj = ?, dob = ?, month_days = ?, payable_days = ?, working_days = ?,
               paid_holidays = ?, weekly_offs = ?, paid_leave = ?, absent_days = ?,
               pan_no = ?, esic_no = ?, epf_no = ?, uan_no = ?, aadhar_no = ?,
               salary_month = ?, pay_date = ?,
               basic_salary = ?, hra = ?, conveyance = ?, cca = ?, medical_allowance = ?,
               allowances = ?, bonus = ?, pf_deduction = ?, pt_deduction = ?, tds_deduction = ?,
               other_deductions = ?, gross_salary = ?, net_salary = ?,
               payment_mode = ?, bank_account = ?, bank_name = ?, status = ?, notes = ?
           WHERE id = ?`,
          [...values, Number(id)]
        );
        return NextResponse.json({
          success: true,
          message: `Salary slip updated for ${employee_name} (${salary_month})!`,
        });
      }

      const res: any = await executeDb(
        `INSERT INTO employee_salary_slips (
           team_member_id, user_id, employee_name, employee_email,
           employee_code, client_name, site_name, designation, department,
           doj, dob, month_days, payable_days, working_days,
           paid_holidays, weekly_offs, paid_leave, absent_days,
           pan_no, esic_no, epf_no, uan_no, aadhar_no,
           salary_month, pay_date, basic_salary, hra, conveyance, cca, medical_allowance,
           allowances, bonus, pf_deduction, pt_deduction, tds_deduction, other_deductions,
           gross_salary, net_salary, payment_mode, bank_account, bank_name, status, notes
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        values
      );

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "CREATE_SALARY_SLIP",
        module: "salary_slips",
        recordId: res.insertId,
        details: `Generated ${salary_month} salary slip for ${employee_name} (Net INR ${net})`,
      });

      return NextResponse.json({
        success: true,
        id: res.insertId,
        message: `Salary slip generated for ${employee_name} (${salary_month})!`,
      });
    }

    if (action === "generate_monthly_batch") {
      const salaryMonth = body.salary_month || new Date().toISOString().slice(0, 7);
      const payDate = body.pay_date || new Date().toISOString().slice(0, 10);

      const members: any[] = await queryDb(
        `SELECT * FROM team_members WHERE is_active = 1 AND email IS NOT NULL AND email != ''`
      );
      const users: any[] = await queryDb(
        `SELECT * FROM users WHERE role = 'employee' AND (status IS NULL OR status = 'active')`
      );

      const seenEmails = new Set<string>();
      const staffPool: Array<{
        team_member_id: number | null;
        user_id: number | null;
        name: string;
        email: string;
        designation: string;
        department: string;
        monthlySalary: number;
        doj: string;
      }> = [];

      for (const m of members) {
        const em = String(m.email || "").trim().toLowerCase();
        if (!em || seenEmails.has(em)) continue;
        seenEmails.add(em);
        staffPool.push({
          team_member_id: m.id,
          user_id: m.user_id || null,
          name: m.name || `${m.first_name || ""} ${m.surname || ""}`.trim(),
          email: em,
          designation: m.designation || m.role || "Software Engineer",
          department: m.category || "Engineering",
          monthlySalary: Number(m.salary_monthly) || 42000,
          doj: m.last_joining_date ? String(m.last_joining_date).slice(0, 10) : "",
        });
      }

      for (const u of users) {
        const em = String(u.email || "").trim().toLowerCase();
        if (!em || seenEmails.has(em)) continue;
        seenEmails.add(em);
        staffPool.push({
          team_member_id: null,
          user_id: u.id,
          name: `${u.first_name || ""} ${u.last_name || ""}`.trim() || "Employee",
          email: em,
          designation: "Software Engineer",
          department: "Engineering",
          monthlySalary: 42000,
          doj: "",
        });
      }

      let createdCount = 0;
      for (const st of staffPool) {
        const existing: any[] = await queryDb(
          "SELECT id FROM employee_salary_slips WHERE LOWER(employee_email) = ? AND salary_month = ? LIMIT 1",
          [st.email, salaryMonth]
        );
        if (existing.length > 0) continue;

        const gross = st.monthlySalary;
        const basic = Math.round(gross * 0.65);
        const hra = Math.round(gross * 0.19);
        const conveyance = Math.round(gross * 0.1);
        const ccaVal = Math.round(gross * 0.03);
        const medical = Math.max(0, gross - basic - hra - conveyance - ccaVal);
        const pf = Math.round(gross * 0.043);
        const pt = 200;
        const net = Math.max(0, gross - pf - pt);

        await executeDb(
          `INSERT INTO employee_salary_slips (
             team_member_id, user_id, employee_name, employee_email, employee_code,
             client_name, designation, department, doj, month_days, payable_days, working_days,
             salary_month, pay_date, basic_salary, hra, conveyance, cca, medical_allowance,
             allowances, bonus, pf_deduction, pt_deduction, tds_deduction, other_deductions,
             gross_salary, net_salary, payment_mode, status
           ) VALUES (?, ?, ?, ?, ?, 'XPERT WEB SOLUTION', ?, ?, ?, 31, 23, 23, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, 0, 0, ?, ?, 'Direct Bank Transfer', 'issued')`,
          [
            st.team_member_id,
            st.user_id,
            st.name,
            st.email,
            `XWS${String(st.team_member_id || st.user_id || 1).padStart(4, "0")}`,
            st.designation,
            st.department,
            st.doj,
            salaryMonth,
            payDate,
            basic,
            hra,
            conveyance,
            ccaVal,
            medical,
            pf,
            pt,
            gross,
            net,
          ]
        );
        createdCount++;
      }

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "BATCH_GENERATE_SALARY_SLIPS",
        module: "salary_slips",
        details: `Batch generated ${createdCount} monthly salary slips for ${salaryMonth}`,
      });

      return NextResponse.json({
        success: true,
        createdCount,
        message:
          createdCount > 0
            ? `Generated ${createdCount} salary slip(s) for ${salaryMonth}!`
            : `All active staff already have salary slips for ${salaryMonth}.`,
      });
    }

    if (action === "send_salary_slip_email") {
      const slipId = Number(body.id);
      const rows: any[] = await queryDb(
        "SELECT * FROM employee_salary_slips WHERE id = ? LIMIT 1",
        [slipId]
      );
      if (rows.length === 0) {
        return NextResponse.json(
          { success: false, error: "Salary slip not found" },
          { status: 404 }
        );
      }
      const s = rows[0];
      const slipNumber = `XWS-PAY-${s.salary_month}-${String(s.id).padStart(4, "0")}`;

      const pdfBuffer = generateSalarySlipPdfBuffer({
        ...s,
        slipNumber,
      });

      const html = `
        <div style="font-family:Arial,sans-serif; max-width:620px; margin:0 auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:14px; overflow:hidden;">
          <div style="background:#ffffff; border-top:4px solid #1d4ed8; border-bottom:1px solid #e2e8f0; padding:22px 28px; color:#0f172a;">
            <img src="https://www.xpertwebsolution.com/logo.png" alt="Xpert Web Solution" style="height:32px; display:block; margin-bottom:10px;" />
            <h2 style="margin:0; font-size:19px; color:#1d4ed8;">Monthly Salary Slip — ${s.salary_month}</h2>
          </div>
          <div style="padding:24px 28px; color:#334155; font-size:14px; line-height:1.6;">
            <p>Dear <strong>${s.employee_name}</strong>,</p>
            <p>Please find attached your official itemized <strong>Pay Slip PDF</strong> for <strong>${s.salary_month}</strong>.</p>
            <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:10px; padding:14px; margin:16px 0;">
              <div><strong>Slip No:</strong> ${slipNumber}</div>
              <div><strong>Designation:</strong> ${s.designation}</div>
              <div><strong>Total Earnings:</strong> INR ${Number(s.gross_salary).toLocaleString("en-IN")}</div>
              <div><strong>Net Pay Amount:</strong> INR ${Number(s.net_salary).toLocaleString("en-IN")}</div>
              <div><strong>Pay Date:</strong> ${s.pay_date}</div>
            </div>
            <p style="font-size:12px; color:#64748b;">Issued by ${COMPANY_INFO.name} Payroll & HR Desk.</p>
          </div>
        </div>
      `;

      const safeEmp = (s.employee_name || "Employee").replace(/[^a-zA-Z0-9_-]/g, "_");
      await sendMailWithFailover({
        fromName: `${COMPANY_INFO.name} Payroll`,
        to: s.employee_email,
        subject: `Salary Slip (${s.salary_month}) — ${s.employee_name} | Xpert Web Solution`,
        html,
        attachments: [
          {
            filename: `Salary-Slip-${safeEmp}-${s.salary_month}.pdf`,
            content: pdfBuffer,
            contentType: "application/pdf",
          },
        ],
      });

      await executeDb(
        `UPDATE employee_salary_slips SET status = 'emailed', emailed_at = NOW() WHERE id = ?`,
        [s.id]
      );

      await logAudit({
        userId: actorId ? Number(actorId) : null,
        userName: actorName || "Admin",
        action: "SEND_SALARY_SLIP_EMAIL",
        module: "salary_slips",
        recordId: s.id,
        details: `Emailed ${s.salary_month} salary slip PDF to ${s.employee_email}`,
      });

      return NextResponse.json({
        success: true,
        message: `Salary slip PDF emailed to ${s.employee_email}!`,
      });
    }

    if (action === "delete") {
      await executeDb("DELETE FROM employee_salary_slips WHERE id = ?", [
        Number(body.id),
      ]);
      return NextResponse.json({ success: true, message: "Salary slip deleted." });
    }

    return NextResponse.json(
      { success: false, error: "Invalid salary slip action" },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("POST /api/hr/salary-slips error:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Salary slip operation failed" },
      { status: 500 }
    );
  }
}
