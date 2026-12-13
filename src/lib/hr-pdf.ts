import { jsPDF } from "jspdf";
import fs from "fs";
import path from "path";
import {
  computePayslipBreakdown,
  fmtDec,
  fmtMoney,
  PayslipDocFields,
} from "@/lib/payslip-format";

function loadCompanyLogoDataUrl(): string | null {
  try {
    const logoPath = path.join(process.cwd(), "public", "logo.png");
    if (fs.existsSync(logoPath)) {
      const b64 = fs.readFileSync(logoPath).toString("base64");
      return `data:image/png;base64,${b64}`;
    }
  } catch (err) {
    console.warn("[HR PDF] Could not load public/logo.png:", err);
  }
  return null;
}

function formatINR(val: number): string {
  return `INR ${Number(val || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export interface ConfirmationLetterPdfInput {
  referenceNo: string;
  issueDate: string;
  candidateName: string;
  candidateEmail: string;
  candidatePhone?: string;
  designation: string;
  department: string;
  joiningDate: string;
  monthlySalary: number;
  workMode?: string;
  companyName?: string;
  companyAddress?: string;
  companyEmail?: string;
  companyPhone?: string;
  notes?: string;
}

export function generateConfirmationLetterPdfBuffer(
  data: ConfirmationLetterPdfInput
): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const pageWidth = doc.internal.pageSize.getWidth();
  const logoDataUrl = loadCompanyLogoDataUrl();

  // Pure Crisp White Paper Canvas (NO header background color)
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 297, "F");

  if (logoDataUrl) {
    // 3000 x 479 => ~6.26:1 aspect ratio => 60mm x 9.6mm
    doc.addImage(logoDataUrl, "PNG", 14, 11, 60, 9.6, "xws_logo_conf", "FAST");
  } else {
    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(data.companyName || "XPERT WEB SOLUTION", 14, 18);
  }

  // Right Header Info on White
  doc.setTextColor(29, 78, 216);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13.5);
  doc.text("OFFER & CONFIRMATION LETTER", pageWidth - 14, 15, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Ref: ${data.referenceNo}`, pageWidth - 14, 21, { align: "right" });
  doc.text(`Date: ${data.issueDate}`, pageWidth - 14, 26, { align: "right" });

  // Clean White/Soft-Slate Address Strip
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 31, pageWidth - 28, 13, "FD");
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(8);
  doc.text(
    data.companyAddress ||
      "505 - Valam Hub, Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India",
    18,
    36.5
  );
  doc.text(
    `Web: www.xpertwebsolution.com  |  Email: ${
      data.companyEmail || "hr@xpertwebsolution.com"
    }  |  Phone: ${data.companyPhone || "+91 84888 99089"}`,
    18,
    41.2
  );

  // Addressed To Box
  let y = 55;
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("To,", 14, y);
  y += 5.5;
  doc.setFontSize(12);
  doc.text(data.candidateName, 14, y);
  y += 5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Email: ${data.candidateEmail}`, 14, y);
  if (data.candidatePhone) {
    y += 4.8;
    doc.text(`Mobile: ${data.candidatePhone}`, 14, y);
  }

  // Subject Line
  y += 11;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(14, y - 5.5, pageWidth - 28, 11, 2, 2, "FD");
  doc.setTextColor(29, 78, 216);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.text(
    `Subject: Official Employment Confirmation & Appointment as ${data.designation}`,
    18,
    y + 1.3
  );

  // Greeting & Body
  y += 14;
  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Dear ${data.candidateName},`, 14, y);

  y += 7;
  const intro = `We are pleased to formally confirm your appointment with ${
    data.companyName || "XPERT WEB SOLUTION"
  } following the successful evaluation of your resume, technical assessment, and interview rounds. We are excited to welcome you to our engineering and delivery organization.`;
  const introLines = doc.splitTextToSize(intro, pageWidth - 28);
  doc.text(introLines, 14, y);
  y += introLines.length * 5 + 5;

  // Appointment Summary Table
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, y, pageWidth - 28, 46, 2.5, 2.5, "FD");

  const rows: Array<[string, string]> = [
    ["Official Designation", data.designation],
    ["Department / Category", data.department || "Engineering"],
    ["Confirmed Joining Date", data.joiningDate],
    ["Work Mode / Location", data.workMode || "Remote / Vadodara HQ Hybrid"],
    ["Monthly Compensation", `${formatINR(data.monthlySalary)} per month`],
    ["Reporting Authority", "Engineering Lead & HR Desk (Xpert Web Solution)"],
  ];

  let ry = y + 7;
  rows.forEach(([k, v], idx) => {
    if (idx > 0) {
      doc.setDrawColor(226, 232, 240);
      doc.line(18, ry - 4.5, pageWidth - 18, ry - 4.5);
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(k, 18, ry);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(String(v), 85, ry);
    ry += 7;
  });

  y += 54;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text("Terms & Onboarding Guidelines:", 14, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.2);
  doc.setTextColor(51, 65, 85);
  const terms = [
    "1. Your employee portal credentials have been activated at https://www.xpertwebsolution.com/login for project tracking, daily standup updates, and monthly salary slips.",
    "2. All intellectual property, source code, designs, and client deliverables produced during employment remain confidential under our standard mutual NDA & IP policy.",
    "3. Monthly compensation is processed against your verified bank details along with an official itemized monthly salary slip.",
  ];
  if (data.notes?.trim()) {
    terms.push(`4. Additional Notes: ${data.notes.trim()}`);
  }

  terms.forEach((t) => {
    const lines = doc.splitTextToSize(t, pageWidth - 28);
    doc.text(lines, 14, y);
    y += lines.length * 4.5 + 2.5;
  });

  y += 8;
  doc.text("We look forward to a rewarding and high-impact journey together.", 14, y);

  // Signature Footer
  y += 16;
  doc.setDrawColor(148, 163, 184);
  doc.line(14, y, 74, y);
  doc.line(pageWidth - 74, y, pageWidth - 14, y);
  y += 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text("Authorized Signatory", 14, y);
  doc.text("Candidate Acceptance Signature", pageWidth - 14, y, { align: "right" });
  y += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text("HR & Founder Office — XPERT WEB SOLUTION", 14, y);
  doc.text(data.candidateName, pageWidth - 14, y, { align: "right" });

  doc.setFillColor(248, 250, 252);
  doc.rect(0, 282, pageWidth, 15, "F");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "This is an electronically generated confirmation document from XPERT WEB SOLUTION HR Portal.",
    pageWidth / 2,
    290,
    { align: "center" }
  );

  return Buffer.from(doc.output("arraybuffer"));
}

export type SalarySlipPdfInput = PayslipDocFields;

export function generateSalarySlipPdfBuffer(data: SalarySlipPdfInput): Buffer {
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const logoDataUrl = loadCompanyLogoDataUrl();
  const calc = computePayslipBreakdown(data);

  // Pure White Canvas (NO Black Background)
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, 297, "F");

  const left = 10;
  const right = pageWidth - 10; // 200mm => usable width = 190mm
  const boxW = right - left;

  // Outer frame rectangle (classic .doc corporate pay slip look)
  doc.setDrawColor(71, 85, 105);
  doc.setLineWidth(0.45);

  // Centered Company Logo at top
  let y = 12;
  if (logoDataUrl) {
    // Center logo ~54mm x 8.6mm
    const lw = 56;
    const lh = 9;
    doc.addImage(
      logoDataUrl,
      "PNG",
      (pageWidth - lw) / 2,
      y,
      lw,
      lh,
      "xws_logo_slip",
      "FAST"
    );
    y += 13;
  } else {
    y += 4;
  }

  // Company Name & Exact Address from .doc
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text("XPERT WEB SOLUTION", pageWidth / 2, y, { align: "center" });
  y += 4.8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(
    "505, VALAM HUB, THE BUSINESS HARBAR, NEAR GIRIRAJ HOTEL, KAPURAI CHOKDI, NH8, VADODARA 390024",
    pageWidth / 2,
    y,
    { align: "center" }
  );
  y += 5;

  // Pay Slip Period Banner (clean crisp white + soft sky tint)
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, 7.5, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(
    `Pay Slip   for the period from ${calc.periodLabel}`,
    pageWidth / 2,
    y + 5.1,
    { align: "center" }
  );
  y += 7.5;

  // 3-Column Employee & Attendance Metadata Box
  const metaStartY = y;
  const col1X = left + 2;
  const col1ValX = left + 27;
  const col2X = left + 82;
  const col2ValX = left + 101;
  const col3X = left + 144;
  const col3ValX = left + 170;

  const col1Rows: Array<[string, string]> = [
    ["Employee Name", String(data.employee_name || "")],
    ["Client Name", String(data.client_name || "XPERT WEB SOLUTION")],
    ["Site Name", String(data.site_name || "")],
    ["DOJ", String(data.doj || "")],
    ["Month Days", fmtDec(calc.monthDays)],
    ["Payable Days", fmtDec(calc.payableDays)],
    ["DOB", String(data.dob || "")],
    ["Designation", String(data.designation || "")],
  ];

  const col2Rows: Array<[string, string]> = [
    ["Code", String(data.employee_code || (data.id ? `XWS${String(data.id).padStart(4, "0")}` : "XWS001"))],
    ["PAN", String(data.pan_no || "")],
    ["ESIC No.", String(data.esic_no || "")],
    ["EPF No.", String(data.epf_no || "")],
    ["UAN", String(data.uan_no || "")],
    ["Aadhar No.", String(data.aadhar_no || "")],
  ];

  const col3Rows: Array<[string, string]> = [
    ["Working Days", fmtDec(calc.workingDays)],
    ["Paid Holidays", fmtDec(calc.paidHolidays)],
    ["Weekly Offs", fmtDec(calc.weeklyOffs)],
    ["Paid Leave", fmtDec(calc.paidLeave)],
    ["Absent Days", fmtDec(calc.absentDays)],
  ];

  const rowH = 5.4;
  const maxMetaRows = Math.max(col1Rows.length, col2Rows.length, col3Rows.length);
  const metaHeight = maxMetaRows * rowH + 3.5;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, metaStartY, boxW, metaHeight, "FD");
  // Subtle vertical separators between the 3 info columns
  doc.setDrawColor(203, 213, 225);
  doc.line(col2X - 2, metaStartY, col2X - 2, metaStartY + metaHeight);
  doc.line(col3X - 2, metaStartY, col3X - 2, metaStartY + metaHeight);

  doc.setFontSize(7.8);
  col1Rows.forEach(([k, v], i) => {
    const ry = metaStartY + 4.8 + i * rowH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(51, 65, 85);
    doc.text(k, col1X, ry);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    const valLines = doc.splitTextToSize(`: ${v}`, 51);
    doc.text(valLines[0] || `: ${v}`, col1ValX, ry);
  });

  col2Rows.forEach(([k, v], i) => {
    const ry = metaStartY + 4.8 + i * rowH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(51, 65, 85);
    doc.text(k, col2X, ry);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`: ${v}`, col2ValX, ry);
  });

  col3Rows.forEach(([k, v], i) => {
    const ry = metaStartY + 4.8 + i * rowH;
    doc.setFont("helvetica", "bold");
    doc.setTextColor(51, 65, 85);
    doc.text(k, col3X, ry);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(15, 23, 42);
    doc.text(`: ${v}`, col3ValX, ry);
  });

  y = metaStartY + metaHeight;

  // Earnings & Deductions Table (Exact 5-Column Boxed .doc Format)
  // Columns: Earnings (46mm) | Payable (28mm) | Earned (28mm) | Deductions (48mm) | Amount (40mm) => total 190mm
  const xE = left;
  const wE = 46;
  const xP = xE + wE;
  const wP = 28;
  const xEr = xP + wP;
  const wEr = 28;
  const xD = xEr + wEr;
  const wD = 48;
  const xA = xD + wD;
  const wA = 40;

  // Table Header Row (Light tint, bold dark text — NO black bg)
  doc.setFillColor(241, 245, 249);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, 7.2, "FD");
  doc.line(xP, y, xP, y + 7.2);
  doc.line(xEr, y, xEr, y + 7.2);
  doc.line(xD, y, xD, y + 7.2);
  doc.line(xA, y, xA, y + 7.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.2);
  doc.setTextColor(15, 23, 42);
  doc.text("Earnings", xE + 2, y + 4.9);
  doc.text("Payable", xP + wP - 2, y + 4.9, { align: "right" });
  doc.text("Earned", xEr + wEr - 2, y + 4.9, { align: "right" });
  doc.text("Deductions", xD + 2, y + 4.9);
  doc.text("Amount", xA + wA - 2, y + 4.9, { align: "right" });
  y += 7.2;

  const numDataRows = Math.max(calc.earningsRows.length, calc.deductionRows.length, 5);
  const bodyRowH = 6.0;
  const bodyH = numDataRows * bodyRowH + 2;

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, bodyH, "FD");
  doc.line(xP, y, xP, y + bodyH);
  doc.line(xEr, y, xEr, y + bodyH);
  doc.line(xD, y, xD, y + bodyH);
  doc.line(xA, y, xA, y + bodyH);

  doc.setFontSize(8);
  for (let i = 0; i < numDataRows; i++) {
    const ry = y + 4.6 + i * bodyRowH;
    const er = calc.earningsRows[i];
    const ded = calc.deductionRows[i];

    if (er) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(er.label, xE + 2, ry);
      doc.setFont("helvetica", "normal");
      doc.text(fmtDec(er.payable), xP + wP - 2, ry, { align: "right" });
      doc.text(fmtDec(er.earned), xEr + wEr - 2, ry, { align: "right" });
    }
    if (ded) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(30, 41, 59);
      doc.text(ded.label, xD + 2, ry);
      doc.setFont("helvetica", "normal");
      doc.text(fmtDec(ded.amount), xA + wA - 2, ry, { align: "right" });
    }
  }
  y += bodyH;

  // Total Earnings / Total Deductions Row
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, 7.2, "FD");
  doc.line(xP, y, xP, y + 7.2);
  doc.line(xEr, y, xEr, y + 7.2);
  doc.line(xD, y, xD, y + 7.2);
  doc.line(xA, y, xA, y + 7.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.3);
  doc.setTextColor(15, 23, 42);
  doc.text("Total Earnings", xE + 2, y + 4.9);
  doc.text(fmtDec(calc.totalEarnings), xP + wP - 2, y + 4.9, { align: "right" });
  doc.text(fmtDec(calc.totalEarnings), xEr + wEr - 2, y + 4.9, { align: "right" });
  doc.text("Total Deductions", xD + 2, y + 4.9);
  doc.text(fmtDec(calc.totalDeductions), xA + wA - 2, y + 4.9, { align: "right" });
  y += 7.2;

  // Amount in Words + Net Pay Amount Row
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, 8.5, "FD");
  doc.line(xD, y, xD, y + 8.5);
  doc.line(xA, y, xA, y + 8.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.setTextColor(15, 23, 42);
  const wordsLines = doc.splitTextToSize(calc.amountWords, wE + wP + wEr - 4);
  doc.text(wordsLines[0] || calc.amountWords, xE + 2, y + 5.6);

  doc.setFontSize(8.5);
  doc.text("Net Pay Amount", xD + 2, y + 5.6);
  doc.setFontSize(9.5);
  doc.setTextColor(29, 78, 216);
  doc.text(fmtMoney(calc.netPay), xA + wA - 2, y + 5.7, { align: "right" });
  y += 8.5;

  // Bank Transfer Box & Footer Note
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(100, 116, 139);
  doc.rect(left, y, boxW, 13, "FD");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  const accStr = data.bank_account ? data.bank_account : "On File";
  const bankStr = data.bank_name ? ` of ${data.bank_name}` : "";
  doc.text(
    `Payment transferred to Employee A/c. no ${accStr}${bankStr} via direct transfer`,
    left + 2,
    y + 5.2
  );
  doc.setFont("helvetica", "italic");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "This is computer generated advice and does not require signature",
    left + 2,
    y + 10.2
  );

  return Buffer.from(doc.output("arraybuffer"));
}
