export interface PayslipDocFields {
  id?: number | string;
  slipNumber?: string;
  salary_month: string;
  pay_date?: string;
  employee_name: string;
  employee_email?: string;
  employee_code?: string | null;
  client_name?: string | null;
  site_name?: string | null;
  designation: string;
  department?: string | null;
  doj?: string | null;
  dob?: string | null;
  month_days?: number | string | null;
  payable_days?: number | string | null;
  working_days?: number | string | null;
  paid_holidays?: number | string | null;
  weekly_offs?: number | string | null;
  paid_leave?: number | string | null;
  absent_days?: number | string | null;
  pan_no?: string | null;
  esic_no?: string | null;
  epf_no?: string | null;
  uan_no?: string | null;
  aadhar_no?: string | null;
  basic_salary: number | string;
  hra: number | string;
  conveyance?: number | string | null;
  cca?: number | string | null;
  medical_allowance?: number | string | null;
  allowances?: number | string | null;
  bonus?: number | string | null;
  pf_deduction?: number | string | null;
  pt_deduction?: number | string | null;
  tds_deduction?: number | string | null;
  other_deductions?: number | string | null;
  gross_salary?: number | string | null;
  net_salary?: number | string | null;
  payment_mode?: string | null;
  bank_account?: string | null;
  bank_name?: string | null;
  notes?: string | null;
}

const ONES = [
  "",
  "ONE",
  "TWO",
  "THREE",
  "FOUR",
  "FIVE",
  "SIX",
  "SEVEN",
  "EIGHT",
  "NINE",
  "TEN",
  "ELEVEN",
  "TWELVE",
  "THIRTEEN",
  "FOURTEEN",
  "FIFTEEN",
  "SIXTEEN",
  "SEVENTEEN",
  "EIGHTEEN",
  "NINETEEN",
];

const TENS = [
  "",
  "",
  "TWENTY",
  "THIRTY",
  "FORTY",
  "FIFTY",
  "SIXTY",
  "SEVENTY",
  "EIGHTY",
  "NINETY",
];

function twoDigitsToWords(n: number): string {
  if (n < 20) return ONES[n];
  return `${TENS[Math.floor(n / 10)]}${n % 10 ? " " + ONES[n % 10] : ""}`.trim();
}

function threeDigitsToWords(n: number): string {
  const h = Math.floor(n / 100);
  const rem = n % 100;
  return `${h ? ONES[h] + " HUNDRED" : ""}${rem ? (h ? " " : "") + twoDigitsToWords(rem) : ""}`.trim();
}

export function numberToIndianRupeesWords(amount: number): string {
  const whole = Math.max(0, Math.round(Number(amount) || 0));
  if (whole === 0) return "RUPEES ZERO INDIAN RUPEES ONLY";

  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const hundred = whole % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${twoDigitsToWords(crore)} CRORE`);
  if (lakh) parts.push(`${twoDigitsToWords(lakh)} LAKH`);
  if (thousand) parts.push(`${twoDigitsToWords(thousand)} THOUSAND`);
  if (hundred) parts.push(threeDigitsToWords(hundred));

  return `RUPEES ${parts.join(" ")} INDIAN RUPEES ONLY`;
}

export function getMonthDaysCount(salaryMonth: string): number {
  const m = String(salaryMonth || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return 30;
  const year = Number(m[1]);
  const month = Number(m[2]);
  return new Date(year, month, 0).getDate();
}

export function formatPayPeriodRange(salaryMonth: string): string {
  const m = String(salaryMonth || "").match(/^(\d{4})-(\d{2})$/);
  if (!m) return salaryMonth || "Current Period";
  const year = Number(m[1]);
  const monthIdx = Number(m[2]) - 1;
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const lastDay = new Date(year, monthIdx + 1, 0).getDate();
  const mon = monthNames[monthIdx] || "Jan";
  return `01-${mon}-${year} to ${String(lastDay).padStart(2, "0")}-${mon}-${year}`;
}

export function computePayslipBreakdown(s: PayslipDocFields) {
  const basic = Number(s.basic_salary || 0);
  const hra = Number(s.hra || 0);
  const conveyance = Number(s.conveyance || 0);
  const cca = Number(s.cca || 0);
  const medical = Number(s.medical_allowance || 0);
  const extraAllowances = Number(s.allowances || 0);
  const bonus = Number(s.bonus || 0);

  const earningsRows: Array<{ label: string; payable: number; earned: number }> = [
    { label: "BASIC", payable: basic, earned: basic },
    { label: "HRA / INCENTIVE", payable: hra, earned: hra },
    { label: "CONVEYANCE", payable: conveyance, earned: conveyance },
    { label: "CCA", payable: cca, earned: cca },
    { label: "MEDICAL ALLOWANCE", payable: medical, earned: medical },
  ];
  if (extraAllowances > 0) {
    earningsRows.push({
      label: "SPECIAL ALLOWANCE",
      payable: extraAllowances,
      earned: extraAllowances,
    });
  }
  if (bonus > 0) {
    earningsRows.push({ label: "BONUS / INCENTIVE", payable: bonus, earned: bonus });
  }

  const pd = Number(s.pf_deduction || 0);
  const pt = Number(s.pt_deduction || 0);
  const tds = Number(s.tds_deduction || 0);
  const otherDed = Number(s.other_deductions || 0);

  const deductionRows: Array<{ label: string; amount: number }> = [];
  if (pd > 0 || pt === 0) deductionRows.push({ label: "PD", amount: pd });
  if (pt > 0 || deductionRows.length === 1) deductionRows.push({ label: "PT", amount: pt });
  if (tds > 0) deductionRows.push({ label: "TDS", amount: tds });
  if (otherDed > 0) deductionRows.push({ label: "OTHER", amount: otherDed });

  const totalEarnings = earningsRows.reduce((sum, r) => sum + r.earned, 0);
  const totalDeductions = deductionRows.reduce((sum, r) => sum + r.amount, 0);
  const netPay = Math.max(0, totalEarnings - totalDeductions);

  const monthDaysDefault = getMonthDaysCount(s.salary_month);
  const monthDays = Number(s.month_days ?? monthDaysDefault);
  const payableDays = Number(s.payable_days ?? 23);
  const workingDays = Number(s.working_days ?? payableDays);

  return {
    earningsRows,
    deductionRows,
    totalEarnings,
    totalDeductions,
    netPay,
    monthDays,
    payableDays,
    workingDays,
    paidHolidays: Number(s.paid_holidays || 0),
    weeklyOffs: Number(s.weekly_offs || 0),
    paidLeave: Number(s.paid_leave || 0),
    absentDays: Number(s.absent_days || 0),
    amountWords: numberToIndianRupeesWords(netPay),
    periodLabel: formatPayPeriodRange(s.salary_month),
  };
}

export function fmtDec(n: number | string | null | undefined): string {
  return Number(n || 0).toFixed(2);
}

export function fmtMoney(n: number | string | null | undefined): string {
  return Number(n || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
