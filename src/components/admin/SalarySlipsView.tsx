"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FileText,
  Download,
  Mail,
  Plus,
  Sparkles,
  Trash2,
  Edit3,
  CheckCircle2,
  X,
  RefreshCw,
  IndianRupee,
  Calendar,
  Eye,
  Printer,
  FileDown,
} from "lucide-react";
import {
  computePayslipBreakdown,
  fmtDec,
  fmtMoney,
  getMonthDaysCount,
} from "@/lib/payslip-format";

interface SalarySlipRow {
  id: number;
  team_member_id: number | null;
  user_id: number | null;
  employee_name: string;
  employee_email: string;
  employee_code?: string | null;
  client_name?: string | null;
  site_name?: string | null;
  designation: string;
  department: string;
  doj?: string | null;
  dob?: string | null;
  month_days?: number;
  payable_days?: number;
  working_days?: number;
  paid_holidays?: number;
  weekly_offs?: number;
  paid_leave?: number;
  absent_days?: number;
  pan_no?: string | null;
  esic_no?: string | null;
  epf_no?: string | null;
  uan_no?: string | null;
  aadhar_no?: string | null;
  salary_month: string;
  pay_date: string;
  basic_salary: number;
  hra: number;
  conveyance?: number;
  cca?: number;
  medical_allowance?: number;
  allowances: number;
  bonus: number;
  pf_deduction: number;
  pt_deduction?: number;
  tds_deduction: number;
  other_deductions: number;
  gross_salary: number;
  net_salary: number;
  payment_mode: string;
  bank_account: string | null;
  bank_name?: string | null;
  status: string;
  notes: string | null;
  emailed_at: string | null;
}

interface StaffOption {
  id: number | string;
  name: string;
  email?: string;
  designation?: string;
  role?: string;
  category?: string;
  salary_monthly?: number;
  last_joining_date?: string;
}

export function SalarySlipsView({
  teamMembers = [],
  actorId,
  actorName,
}: {
  teamMembers?: StaffOption[];
  actorId?: number | string;
  actorName?: string;
}) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonth);
  const [showAllMonths, setShowAllMonths] = useState<boolean>(false);
  const [slips, setSlips] = useState<SalarySlipRow[]>([]);
  const [staffList, setStaffList] = useState<StaffOption[]>(teamMembers);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [batchBusy, setBatchBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [previewSlip, setPreviewSlip] = useState<SalarySlipRow | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: 0,
    team_member_id: "",
    employee_name: "",
    employee_email: "",
    employee_code: "XWSCLI39",
    client_name: "XPERT WEB SOLUTION",
    site_name: "",
    designation: "Digital Marketing Specialist / SEO Specialist",
    department: "Engineering",
    doj: "",
    dob: "",
    month_days: getMonthDaysCount(currentMonth),
    payable_days: 23,
    working_days: 23,
    paid_holidays: 0,
    weekly_offs: 0,
    paid_leave: 0,
    absent_days: 0,
    pan_no: "",
    esic_no: "",
    epf_no: "",
    uan_no: "",
    aadhar_no: "",
    salary_month: currentMonth,
    pay_date: new Date().toISOString().slice(0, 10),
    basic_salary: 28000,
    hra: 8000,
    conveyance: 4000,
    cca: 1200,
    medical_allowance: 800,
    allowances: 0,
    bonus: 0,
    pf_deduction: 1800,
    pt_deduction: 200,
    tds_deduction: 0,
    other_deductions: 0,
    payment_mode: "Direct Bank Transfer",
    bank_account: "",
    bank_name: "RBL BANK",
    notes: "",
  });

  const loadSlips = useCallback(async () => {
    setLoading(true);
    try {
      const qs =
        !showAllMonths && selectedMonth
          ? `?month=${encodeURIComponent(selectedMonth)}`
          : "";
      const res = await fetch(`/api/hr/salary-slips${qs}`);
      const data = await res.json();
      if (data.success) {
        setSlips(data.slips || []);
      }
    } catch (e) {
      console.error("Failed to fetch salary slips:", e);
    } finally {
      setLoading(false);
    }
  }, [selectedMonth, showAllMonths]);

  useEffect(() => {
    loadSlips();
  }, [loadSlips]);

  useEffect(() => {
    if (teamMembers.length > 0) {
      setStaffList(teamMembers);
    } else {
      fetch("/api/team?all=true")
        .then((r) => r.json())
        .then((d) => {
          if (d.success && Array.isArray(d.members)) setStaffList(d.members);
        })
        .catch(() => {});
    }
  }, [teamMembers]);

  const calcPreview = computePayslipBreakdown(form);

  const handleBatchGenerate = async () => {
    setBatchBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/hr/salary-slips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_monthly_batch",
          salary_month: selectedMonth,
          pay_date: new Date().toISOString().slice(0, 10),
          actorId,
          actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: "ok", msg: data.message });
        await loadSlips();
      } else {
        setFeedback({ type: "err", msg: data.error || "Batch generation failed." });
      }
    } catch (err: any) {
      setFeedback({ type: "err", msg: err?.message || "Network error" });
    } finally {
      setBatchBusy(false);
    }
  };

  const handlePickStaff = (staffIdStr: string) => {
    const found = staffList.find((s) => String(s.id) === staffIdStr);
    if (!found) {
      setForm((prev) => ({ ...prev, team_member_id: staffIdStr }));
      return;
    }
    const gross = Number(found.salary_monthly || 42000);
    const basic = Math.round(gross * 0.65);
    const hra = Math.round(gross * 0.19);
    const conveyance = Math.round(gross * 0.1);
    const cca = Math.round(gross * 0.03);
    const medical = Math.max(0, gross - basic - hra - conveyance - cca);
    const pd = Math.round(gross * 0.043);

    setForm((prev) => ({
      ...prev,
      team_member_id: staffIdStr,
      employee_code: `XWS${String(found.id).padStart(4, "0")}`,
      employee_name: found.name,
      employee_email: found.email || prev.employee_email,
      designation: found.designation || found.role || "Software Engineer",
      department: found.category || "Engineering",
      doj: found.last_joining_date ? String(found.last_joining_date).slice(0, 10) : prev.doj,
      basic_salary: basic,
      hra,
      conveyance,
      cca,
      medical_allowance: medical,
      pf_deduction: pd,
      pt_deduction: 200,
    }));
  };

  const handleSaveSlip = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch("/api/hr/salary-slips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_or_update",
          ...form,
          id: form.id || undefined,
          team_member_id: form.team_member_id ? Number(form.team_member_id) : null,
          actorId,
          actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: "ok", msg: data.message });
        setModalOpen(false);
        await loadSlips();
      } else {
        setFeedback({ type: "err", msg: data.error || "Failed to save salary slip." });
      }
    } catch (err: any) {
      setFeedback({ type: "err", msg: err?.message || "Save error" });
    }
  };

  const handleEmailSlip = async (id: number) => {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/hr/salary-slips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_salary_slip_email",
          id,
          actorId,
          actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: "ok", msg: data.message });
        await loadSlips();
      } else {
        setFeedback({ type: "err", msg: data.error || "Failed to send email." });
      }
    } catch (err: any) {
      setFeedback({ type: "err", msg: err?.message || "Email failed" });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSlip = async (id: number) => {
    if (!confirm("Delete this monthly salary slip?")) return;
    setBusyId(id);
    try {
      const res = await fetch("/api/hr/salary-slips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({ type: "ok", msg: data.message });
        await loadSlips();
      }
    } finally {
      setBusyId(null);
    }
  };

  const openEditModal = (s: SalarySlipRow) => {
    setForm({
      id: s.id,
      team_member_id: s.team_member_id ? String(s.team_member_id) : "",
      employee_name: s.employee_name,
      employee_email: s.employee_email,
      employee_code: s.employee_code || `XWS${String(s.id).padStart(4, "0")}`,
      client_name: s.client_name || "XPERT WEB SOLUTION",
      site_name: s.site_name || "",
      designation: s.designation,
      department: s.department || "Engineering",
      doj: s.doj || "",
      dob: s.dob || "",
      month_days: Number(s.month_days ?? getMonthDaysCount(s.salary_month)),
      payable_days: Number(s.payable_days ?? 23),
      working_days: Number(s.working_days ?? 23),
      paid_holidays: Number(s.paid_holidays ?? 0),
      weekly_offs: Number(s.weekly_offs ?? 0),
      paid_leave: Number(s.paid_leave ?? 0),
      absent_days: Number(s.absent_days ?? 0),
      pan_no: s.pan_no || "",
      esic_no: s.esic_no || "",
      epf_no: s.epf_no || "",
      uan_no: s.uan_no || "",
      aadhar_no: s.aadhar_no || "",
      salary_month: s.salary_month,
      pay_date: s.pay_date,
      basic_salary: Number(s.basic_salary),
      hra: Number(s.hra),
      conveyance: Number(s.conveyance || 0),
      cca: Number(s.cca || 0),
      medical_allowance: Number(s.medical_allowance || 0),
      allowances: Number(s.allowances),
      bonus: Number(s.bonus),
      pf_deduction: Number(s.pf_deduction),
      pt_deduction: Number(s.pt_deduction || 0),
      tds_deduction: Number(s.tds_deduction),
      other_deductions: Number(s.other_deductions),
      payment_mode: s.payment_mode || "Direct Bank Transfer",
      bank_account: s.bank_account || "",
      bank_name: s.bank_name || "",
      notes: s.notes || "",
    });
    setModalOpen(true);
  };

  const openNewModal = () => {
    setForm({
      id: 0,
      team_member_id: "",
      employee_name: "",
      employee_email: "",
      employee_code: "XWSCLI39",
      client_name: "XPERT WEB SOLUTION",
      site_name: "",
      designation: "Software Engineer",
      department: "Engineering",
      doj: "",
      dob: "",
      month_days: getMonthDaysCount(selectedMonth || currentMonth),
      payable_days: 23,
      working_days: 23,
      paid_holidays: 0,
      weekly_offs: 0,
      paid_leave: 0,
      absent_days: 0,
      pan_no: "",
      esic_no: "",
      epf_no: "",
      uan_no: "",
      aadhar_no: "",
      salary_month: selectedMonth || currentMonth,
      pay_date: new Date().toISOString().slice(0, 10),
      basic_salary: 28000,
      hra: 8000,
      conveyance: 4000,
      cca: 1200,
      medical_allowance: 800,
      allowances: 0,
      bonus: 0,
      pf_deduction: 1800,
      pt_deduction: 200,
      tds_deduction: 0,
      other_deductions: 0,
      payment_mode: "Direct Bank Transfer",
      bank_account: "",
      bank_name: "RBL BANK",
      notes: "",
    });
    setModalOpen(true);
  };

  const totalPayout = slips.reduce((sum, s) => sum + Number(s.net_salary || 0), 0);
  const emailedCount = slips.filter((s) => s.status === "emailed" || !!s.emailed_at).length;

  return (
    <div className="space-y-6">
      {/* HEADER BAR - CLEAN WHITE CARD */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold mb-2">
            <IndianRupee className="w-3.5 h-3.5" /> Monthly Payroll & .DOC / PDF Payslips
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">Employee Monthly Salary Slips</h2>
          <p className="text-xs text-slate-500 mt-1">
            Official white boxed Pay Slip matching your .doc template with Earnings/Deductions, Amount in Words, Logo PDF & Word export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <input
              type="month"
              value={selectedMonth}
              disabled={showAllMonths}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-900 focus:outline-none disabled:opacity-40"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowAllMonths((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              showAllMonths
                ? "bg-blue-600 border-blue-600 text-black"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {showAllMonths ? "Showing All Months" : "Filter: Month"}
          </button>

          <button
            type="button"
            onClick={handleBatchGenerate}
            disabled={batchBusy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-xs font-bold text-black shadow-sm disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {batchBusy ? "Generating..." : `Auto-Generate (${selectedMonth})`}
          </button>

          <button
            type="button"
            onClick={openNewModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-black shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> New Salary Slip
          </button>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Slips in View</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{slips.length}</div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Net Monthly Payroll</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">
            ₹{totalPayout.toLocaleString("en-IN")}
          </div>
        </div>
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Dispatched via Email</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">
            {emailedCount} / {slips.length}
          </div>
        </div>
      </div>

      {/* FEEDBACK */}
      {feedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <span>{feedback.msg}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-500 hover:text-slate-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TABLE */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900">Generated Monthly Salary Slips</h3>
          <button
            type="button"
            onClick={loadSlips}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono bg-slate-50">
                <th className="py-3 px-3">Employee & Code</th>
                <th className="py-3 px-3">Period / Days</th>
                <th className="py-3 px-3">Total Earnings</th>
                <th className="py-3 px-3">Deductions</th>
                <th className="py-3 px-3">Net Pay Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Preview / .DOC / PDF / Mail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Loading salary slips...
                  </td>
                </tr>
              ) : slips.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    No salary slips found for this filter. Click &quot;Auto-Generate&quot; or create one manually.
                  </td>
                </tr>
              ) : (
                slips.map((s) => {
                  const calc = computePayslipBreakdown(s);
                  const isEmailed = s.status === "emailed" || !!s.emailed_at;

                  return (
                    <tr key={s.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="py-3.5 px-3">
                        <div className="font-bold text-slate-900">{s.employee_name}</div>
                        <div className="text-[11px] text-slate-500">
                          {s.employee_code || `XWS${String(s.id).padStart(4, "0")}`} &bull; {s.designation}
                        </div>
                        <div className="text-[11px] text-blue-600 font-mono">{s.employee_email}</div>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-200 text-blue-700 font-mono font-bold">
                          {s.salary_month}
                        </span>
                        <div className="text-[11px] text-slate-500 mt-1">
                          Payable: {fmtDec(calc.payableDays)} / {fmtDec(calc.monthDays)} Days
                        </div>
                      </td>
                      <td className="py-3.5 px-3 font-mono font-semibold text-slate-800">
                        ₹{fmtMoney(calc.totalEarnings)}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-rose-600">
                        -₹{fmtMoney(calc.totalDeductions)}
                      </td>
                      <td className="py-3.5 px-3 font-mono font-extrabold text-emerald-700">
                        ₹{fmtMoney(calc.netPay)}
                      </td>
                      <td className="py-3.5 px-3">
                        {isEmailed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3" /> Emailed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">
                            <FileText className="w-3 h-3" /> Issued
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewSlip(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 text-[11px] font-bold"
                            title="White Payslip Preview"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </button>
                          <a
                            href={`/api/hr/salary-slips?action=download_doc&id=${s.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 border border-indigo-200 text-indigo-700 hover:text-black text-[11px] font-bold transition-colors"
                            title="Download .doc Word Format"
                          >
                            <FileDown className="w-3.5 h-3.5" /> .DOC
                          </a>
                          <a
                            href={`/api/hr/salary-slips?action=download_pdf&id=${s.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 border border-blue-200 text-blue-700 hover:text-black text-[11px] font-bold transition-colors"
                            title="Download White PDF with Company Logo"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </a>
                          <button
                            type="button"
                            disabled={busyId === s.id}
                            onClick={() => handleEmailSlip(s.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black text-[11px] font-bold transition-colors disabled:opacity-50"
                            title="Email Payslip PDF"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            {busyId === s.id ? "Sending..." : "Mail"}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(s)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                            title="Edit Slip"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSlip(s.id)}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-black"
                            title="Delete Slip"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CLEAN WHITE .DOC PAYSLIP PREVIEW POPUP (NO BLACK BACKGROUND) */}
      {previewSlip && (() => {
        const calc = computePayslipBreakdown(previewSlip);
        const numRows = Math.max(calc.earningsRows.length, calc.deductionRows.length, 5);

        return (
          <div className="fixed inset-0 z-[130] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-4xl bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden my-8">
              {/* Clean White/Blue Modal Bar */}
              <div className="print:hidden bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Pay Slip Preview (.DOC & White PDF Format)
                  </h3>
                  <p className="text-xs text-slate-500">
                    {previewSlip.employee_name} &bull; {calc.periodLabel}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/api/hr/salary-slips?action=download_doc&id=${previewSlip.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Download .DOC
                  </a>
                  <a
                    href={`/api/hr/salary-slips?action=download_pdf&id=${previewSlip.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Download PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewSlip(null)}
                    className="p-1.5 rounded-xl bg-white border border-slate-300 text-slate-500 hover:text-slate-900"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Exact .DOC White Sheet */}
              <div className="p-6 sm:p-8 bg-white text-slate-900">
                <div className="border-2 border-slate-700 p-4 sm:p-5 bg-white">
                  <div className="text-center pb-3">
                    <img
                      src="/logo.png"
                      alt="Xpert Web Solution"
                      className="h-11 mx-auto mb-2 object-contain"
                    />
                    <div className="text-base font-extrabold tracking-wide text-slate-900">
                      XPERT WEB SOLUTION
                    </div>
                    <div className="text-[11px] font-medium text-slate-700 mt-0.5">
                      505, VALAM HUB, THE BUSINESS HARBAR, NEAR GIRIRAJ HOTEL, KAPURAI CHOKDI, NH8, VADODARA 390024
                    </div>
                  </div>

                  <div className="border-y border-slate-700 bg-slate-50 py-1.5 px-3 text-center text-xs font-bold text-slate-900">
                    Pay Slip &nbsp;&nbsp; for the period from {calc.periodLabel}
                  </div>

                  {/* 3-Column Employee & Attendance Metadata */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-b border-slate-700 text-[11px]">
                    <div className="p-2.5 md:border-r border-slate-300 space-y-0.5">
                      <div className="grid grid-cols-2"><span className="font-bold">Employee Name</span><span>: {previewSlip.employee_name}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Client Name</span><span>: {previewSlip.client_name || "XPERT WEB SOLUTION"}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Site Name</span><span>: {previewSlip.site_name || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">DOJ</span><span>: {previewSlip.doj || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Month Days</span><span>: {fmtDec(calc.monthDays)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Payable Days</span><span>: {fmtDec(calc.payableDays)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">DOB</span><span>: {previewSlip.dob || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Designation</span><span>: {previewSlip.designation}</span></div>
                    </div>

                    <div className="p-2.5 md:border-r border-slate-300 space-y-0.5">
                      <div className="grid grid-cols-2"><span className="font-bold">Code</span><span>: {previewSlip.employee_code || `XWS${String(previewSlip.id).padStart(4, "0")}`}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">PAN</span><span>: {previewSlip.pan_no || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">ESIC No.</span><span>: {previewSlip.esic_no || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">EPF No.</span><span>: {previewSlip.epf_no || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">UAN</span><span>: {previewSlip.uan_no || ""}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Aadhar No.</span><span>: {previewSlip.aadhar_no || ""}</span></div>
                    </div>

                    <div className="p-2.5 space-y-0.5">
                      <div className="grid grid-cols-2"><span className="font-bold">Working Days</span><span>: {fmtDec(calc.workingDays)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Paid Holidays</span><span>: {fmtDec(calc.paidHolidays)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Weekly Offs</span><span>: {fmtDec(calc.weeklyOffs)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Paid Leave</span><span>: {fmtDec(calc.paidLeave)}</span></div>
                      <div className="grid grid-cols-2"><span className="font-bold">Absent Days</span><span>: {fmtDec(calc.absentDays)}</span></div>
                    </div>
                  </div>

                  {/* Earnings & Deductions Box Table */}
                  <table className="w-full border-collapse text-[11px] mt-2">
                    <thead>
                      <tr className="bg-slate-100 text-slate-900">
                        <th className="border border-slate-700 px-2.5 py-1.5 text-left">Earnings</th>
                        <th className="border border-slate-700 px-2.5 py-1.5 text-right">Payable</th>
                        <th className="border border-slate-700 px-2.5 py-1.5 text-right">Earned</th>
                        <th className="border border-slate-700 px-2.5 py-1.5 text-left">Deductions</th>
                        <th className="border border-slate-700 px-2.5 py-1.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: numRows }).map((_, idx) => {
                        const er = calc.earningsRows[idx];
                        const ded = calc.deductionRows[idx];
                        return (
                          <tr key={idx}>
                            <td className="border-x border-slate-700 px-2.5 py-1 font-bold">{er ? er.label : ""}</td>
                            <td className="border-x border-slate-700 px-2.5 py-1 text-right font-mono">{er ? fmtDec(er.payable) : ""}</td>
                            <td className="border-x border-slate-700 px-2.5 py-1 text-right font-mono">{er ? fmtDec(er.earned) : ""}</td>
                            <td className="border-x border-slate-700 px-2.5 py-1 font-bold">{ded ? ded.label : ""}</td>
                            <td className="border-x border-slate-700 px-2.5 py-1 text-right font-mono">{ded ? fmtDec(ded.amount) : ""}</td>
                          </tr>
                        );
                      })}
                      <tr className="bg-slate-50 font-extrabold">
                        <td className="border border-slate-700 px-2.5 py-1.5">Total Earnings</td>
                        <td className="border border-slate-700 px-2.5 py-1.5 text-right font-mono">{fmtDec(calc.totalEarnings)}</td>
                        <td className="border border-slate-700 px-2.5 py-1.5 text-right font-mono">{fmtDec(calc.totalEarnings)}</td>
                        <td className="border border-slate-700 px-2.5 py-1.5">Total Deductions</td>
                        <td className="border border-slate-700 px-2.5 py-1.5 text-right font-mono">{fmtDec(calc.totalDeductions)}</td>
                      </tr>
                      <tr className="bg-blue-50 font-extrabold">
                        <td colSpan={3} className="border border-slate-700 px-2.5 py-2 text-[11px]">
                          {calc.amountWords}
                        </td>
                        <td className="border border-slate-700 px-2.5 py-2">Net Pay Amount</td>
                        <td className="border border-slate-700 px-2.5 py-2 text-right font-mono text-sm text-blue-700">
                          {fmtMoney(calc.netPay)}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  <div className="border border-t-0 border-slate-700 px-3 py-2 text-[11px] bg-white">
                    <div>
                      Payment transferred to Employee A/c. no <strong>{previewSlip.bank_account || "On File"}</strong>
                      {previewSlip.bank_name ? ` of ${previewSlip.bank_name}` : ""} via direct transfer
                    </div>
                    <div className="text-slate-500 italic mt-0.5">
                      This is computer generated advice and does not require signature
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* CREATE / EDIT MODAL - CLEAN WHITE DESIGN */}
      {modalOpen && (
        <div className="fixed inset-0 z-[120] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl p-6 shadow-2xl my-8 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {form.id ? "Edit Employee Salary Slip" : "Create Monthly Salary Slip (.DOC Format)"}
                </h3>
                <p className="text-xs text-slate-500">
                  All attendance days, statutory IDs, earnings (BASIC, HRA, Conveyance, CCA, Medical), and deductions (PD, PT) map directly to Word .DOC & PDF.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSlip} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Auto-Fill From Team Roster (Optional)
                </label>
                <select
                  value={form.team_member_id}
                  onChange={(e) => handlePickStaff(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-slate-900"
                >
                  <option value="">-- Select Team Member --</option>
                  {staffList.map((st) => (
                    <option key={st.id} value={String(st.id)}>
                      {st.name} ({st.designation || st.role}) {st.email ? `- ${st.email}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              {/* Employee & Statutory Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Employee Name *</label>
                  <input
                    required
                    value={form.employee_name}
                    onChange={(e) => setForm({ ...form, employee_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Employee Email *</label>
                  <input
                    required
                    type="email"
                    value={form.employee_email}
                    onChange={(e) => setForm({ ...form, employee_email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Employee Code</label>
                  <input
                    value={form.employee_code}
                    onChange={(e) => setForm({ ...form, employee_code: e.target.value })}
                    placeholder="e.g. XWSCLI39"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Designation *</label>
                  <input
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Client Name</label>
                  <input
                    value={form.client_name}
                    onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Site Name</label>
                  <input
                    value={form.site_name}
                    onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">DOJ</label>
                  <input
                    value={form.doj}
                    onChange={(e) => setForm({ ...form, doj: e.target.value })}
                    placeholder="03/11/2025"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">DOB</label>
                  <input
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    placeholder="18/May/2023"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Salary Month *</label>
                  <input
                    required
                    type="month"
                    value={form.salary_month}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        salary_month: e.target.value,
                        month_days: getMonthDaysCount(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              {/* Attendance & Statutory Row */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Attendance Days & Statutory Numbers
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-7 gap-2.5">
                  <div>
                    <label className="block text-slate-600 mb-1">Month Days</label>
                    <input type="number" step="0.5" value={form.month_days} onChange={(e) => setForm({ ...form, month_days: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Payable Days</label>
                    <input type="number" step="0.5" value={form.payable_days} onChange={(e) => setForm({ ...form, payable_days: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Working Days</label>
                    <input type="number" step="0.5" value={form.working_days} onChange={(e) => setForm({ ...form, working_days: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Paid Holidays</label>
                    <input type="number" step="0.5" value={form.paid_holidays} onChange={(e) => setForm({ ...form, paid_holidays: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Weekly Offs</label>
                    <input type="number" step="0.5" value={form.weekly_offs} onChange={(e) => setForm({ ...form, weekly_offs: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Paid Leave</label>
                    <input type="number" step="0.5" value={form.paid_leave} onChange={(e) => setForm({ ...form, paid_leave: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Absent Days</label>
                    <input type="number" step="0.5" value={form.absent_days} onChange={(e) => setForm({ ...form, absent_days: Number(e.target.value) })} className="w-full px-2 py-1.5 rounded-lg bg-white border border-slate-300" />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  <input placeholder="PAN No." value={form.pan_no} onChange={(e) => setForm({ ...form, pan_no: e.target.value })} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300" />
                  <input placeholder="ESIC No." value={form.esic_no} onChange={(e) => setForm({ ...form, esic_no: e.target.value })} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300" />
                  <input placeholder="EPF No." value={form.epf_no} onChange={(e) => setForm({ ...form, epf_no: e.target.value })} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300" />
                  <input placeholder="UAN" value={form.uan_no} onChange={(e) => setForm({ ...form, uan_no: e.target.value })} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300" />
                  <input placeholder="Aadhar No." value={form.aadhar_no} onChange={(e) => setForm({ ...form, aadhar_no: e.target.value })} className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300" />
                </div>
              </div>

              {/* Earnings & Deductions Box */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  Earnings & Deductions (INR)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">BASIC</label>
                    <input type="number" min="0" value={form.basic_salary} onChange={(e) => setForm({ ...form, basic_salary: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">HRA / INCENTIVE</label>
                    <input type="number" min="0" value={form.hra} onChange={(e) => setForm({ ...form, hra: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">CONVEYANCE</label>
                    <input type="number" min="0" value={form.conveyance} onChange={(e) => setForm({ ...form, conveyance: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">CCA</label>
                    <input type="number" min="0" value={form.cca} onChange={(e) => setForm({ ...form, cca: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-semibold">MEDICAL ALL.</label>
                    <input type="number" min="0" value={form.medical_allowance} onChange={(e) => setForm({ ...form, medical_allowance: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-rose-600 mb-1 font-semibold">PD Deduction</label>
                    <input type="number" min="0" value={form.pf_deduction} onChange={(e) => setForm({ ...form, pf_deduction: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-rose-600 mb-1 font-semibold">PT Deduction</label>
                    <input type="number" min="0" value={form.pt_deduction} onChange={(e) => setForm({ ...form, pt_deduction: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label className="block text-rose-600 mb-1 font-semibold">TDS</label>
                    <input type="number" min="0" value={form.tds_deduction} onChange={(e) => setForm({ ...form, tds_deduction: Number(e.target.value) })} className="w-full px-2.5 py-2 rounded-lg bg-white border border-slate-300 font-mono" />
                  </div>
                  <div className="p-2 rounded-lg bg-white border border-slate-300">
                    <div className="text-[10px] text-slate-500">Total Earnings</div>
                    <div className="text-xs font-extrabold text-slate-900">₹{fmtMoney(calcPreview.totalEarnings)}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-300">
                    <div className="text-[10px] text-emerald-700 font-bold">Net Pay Amount</div>
                    <div className="text-sm font-extrabold text-emerald-700">₹{fmtMoney(calcPreview.netPay)}</div>
                  </div>
                </div>
                <div className="text-[11px] font-bold text-blue-800 bg-white px-3 py-1.5 rounded-lg border border-blue-200">
                  {calcPreview.amountWords}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bank A/C No.</label>
                  <input
                    placeholder="e.g. 6011665402346"
                    value={form.bank_account}
                    onChange={(e) => setForm({ ...form, bank_account: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bank Name</label>
                  <input
                    placeholder="e.g. RBL BANK"
                    value={form.bank_name}
                    onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Pay Date *</label>
                  <input
                    required
                    type="date"
                    value={form.pay_date}
                    onChange={(e) => setForm({ ...form, pay_date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-extrabold shadow-sm"
                >
                  Save Salary Slip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
