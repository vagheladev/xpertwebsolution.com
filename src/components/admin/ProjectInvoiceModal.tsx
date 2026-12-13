"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Printer,
  Mail,
  Check,
  Copy,
  X,
  FileText,
  ShieldCheck,
  Building,
  CreditCard,
  Download,
  Calendar,
  Send,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { COMPANY_INFO } from "@/data/company";
import { downloadInvoicePdf } from "@/lib/downloadPdf";

export interface ProjectInvoiceData {
  id?: number;
  invoice_number: string;
  invoice_date: string;
  billing_month: string;
  title: string;
  description: string;
  client_name: string;
  client_company?: string;
  client_email: string;
  cc_admin_email?: string;
  amount: number | string;
  comments?: string;
  status: "draft" | "sent" | "paid" | "overdue" | string;
  receiver_name?: string;
  receiver_address?: string;
  bank_account_no?: string;
  bank_account_name?: string;
  bank_ifsc?: string;
  bank_branch?: string;
  notes?: string;
  project_title?: string;
}

interface Props {
  invoice: ProjectInvoiceData | null;
  onClose: () => void;
  onStatusChange?: (id: number, status: string) => void;
  onResendEmail?: (id: number) => Promise<boolean>;
}

export function ProjectInvoiceModal({
  invoice,
  onClose,
  onStatusChange,
  onResendEmail,
}: Props) {
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedIfsc, setCopiedIfsc] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [emailStatusMessage, setEmailStatusMessage] = useState<string | null>(null);

  if (!invoice) return null;

  const numAmount = Number(invoice.amount || 10000);
  const formattedAmount = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(numAmount);

  // Format date display
  const formatDateDisplay = (dStr: string) => {
    try {
      const d = new Date(dStr);
      if (isNaN(d.getTime())) return dStr;
      return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
    } catch {
      return dStr;
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDirectDownload = async () => {
    setDownloadingPdf(true);
    try {
      const safeNum = (invoice.invoice_number || "INV").replace(/[^a-zA-Z0-9_-]/g, "-");
      const filename = `Tax-Invoice-${safeNum}.pdf`;
      await downloadInvoicePdf("invoice-printable-area", filename);
    } catch (err) {
      console.error("PDF download error:", err);
      window.print();
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleCopy = (text: string, type: "account" | "ifsc") => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === "account") {
        setCopiedAccount(true);
        setTimeout(() => setCopiedAccount(false), 2000);
      } else {
        setCopiedIfsc(true);
        setTimeout(() => setCopiedIfsc(false), 2000);
      }
    }
  };

  const handleSendEmail = async () => {
    if (!invoice.id || !onResendEmail) return;
    setSendingEmail(true);
    setEmailStatusMessage(null);
    try {
      const success = await onResendEmail(invoice.id);
      if (success) {
        setEmailStatusMessage(`Invoice email sent to ${invoice.client_email} (CC: ${invoice.cc_admin_email || "admin@xpertwebsolution.com"})!`);
      } else {
        setEmailStatusMessage("Failed to dispatch email. Please check server logs.");
      }
    } catch (err: any) {
      setEmailStatusMessage(err.message || "Email error occurred.");
    } finally {
      setSendingEmail(false);
      setTimeout(() => setEmailStatusMessage(null), 6000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/35 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="w-full max-w-4xl bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative my-6 print:m-0 print:border-none print:shadow-none print:w-full print:rounded-none">
        
        {/* Top Control Bar (Clean White & Royal Blue — Hidden on Print) */}
        <div className="print:hidden bg-slate-50 text-slate-900 px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-700">
              Official Tax Invoice
            </span>
            <span className="text-xs text-slate-500 font-mono">[{invoice.invoice_number}]</span>
          </div>

          <div className="flex items-center gap-2">
            {invoice.id && onResendEmail && (
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={sendingEmail}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-black text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                title="Send invoice email to client and CC admin"
              >
                {sendingEmail ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Client & CC Admin</span>
                  </>
                )}
              </button>
            )}

            {/* DIRECT PDF DOWNLOAD EXTRA BUTTON */}
            <button
              type="button"
              onClick={handleDirectDownload}
              disabled={downloadingPdf}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-black text-xs font-bold transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
              title="Directly download invoice as PDF file"
            >
              {downloadingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Direct Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-300 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-blue-600" />
              <span>Print / Save</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-900 border border-slate-300 transition-all ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Email Dispatched Alert */}
        {emailStatusMessage && (
          <div className="print:hidden px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-800 font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{emailStatusMessage}</span>
          </div>
        )}

        {/* ================================================================= */}
        {/* PRINTABLE REDESIGNED INVOICE DOCUMENT CANVAS                      */}
        {/* ================================================================= */}
        <div id="invoice-printable-area" className="p-8 sm:p-12 print:p-6 bg-white text-slate-900">
          
          {/* Header row: Brand & Invoice Meta */}
          <div className="flex flex-wrap items-start justify-between gap-6 pb-8 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <img
                  src="/logo.png"
                  alt="Xpert Web Solution"
                  className="h-10 sm:h-12 w-auto object-contain"
                />
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Enterprise AI, Cloud Hosting & Software Architecture
              </div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                GSTIN / Reg: 24AAAFX9120K1ZX &bull; Vadodara, Gujarat
              </div>
            </div>

            <div className="text-right">
              <div className="inline-block px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-mono text-xs font-bold uppercase tracking-wider mb-2">
                Official Tax Invoice
              </div>
              <div className="text-xs text-slate-500 font-mono">
                <span className="font-semibold text-slate-700">INVOICE NUMBER:</span>{" "}
                <strong className="text-slate-900 font-bold text-sm">{invoice.invoice_number}</strong>
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">
                <span className="font-semibold text-slate-700">INVOICE DATE:</span>{" "}
                <strong className="text-slate-900">{formatDateDisplay(invoice.invoice_date)}</strong>
              </div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">
                <span className="font-semibold text-slate-700">BILLING CYCLE:</span>{" "}
                <strong className="text-emerald-700 font-bold">{invoice.billing_month}</strong>
              </div>
            </div>
          </div>

          {/* Prominent Title Banner */}
          <div className="my-6 p-4 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-950 text-black text-center shadow-sm">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-wide uppercase">
              {invoice.title || `INVOICE FOR IT SOFTWARE SUPPORT FOR ${invoice.billing_month}`}
            </h1>
            <div className="text-xs text-blue-200 mt-1 font-mono">
              Monthly Retainer SLA Support & Maintenance Contract
            </div>
          </div>

          {/* 2-Column Info Grid: Client Entity vs Receiver Provider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6">
            {/* Billed To */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-600 mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>Billed To / Client Organization</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {invoice.client_company || invoice.client_name}
              </h3>
              <div className="text-xs text-slate-600 font-medium mt-1">
                Attention: <span className="text-slate-900 font-semibold">{invoice.client_name}</span>
              </div>
              <div className="text-xs text-slate-500 font-mono mt-0.5">
                Email: {invoice.client_email}
              </div>
              {invoice.project_title && (
                <div className="mt-2 text-xs text-slate-600">
                  Project: <strong className="text-indigo-600">{invoice.project_title}</strong>
                </div>
              )}
            </div>

            {/* Receiver Service Provider */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Receiver / Service Provider</span>
              </div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {invoice.receiver_name || "XPERT WEB SOLUTION"}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed mt-1">
                {invoice.receiver_address ||
                  "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA"}
              </p>
              <div className="text-xs text-slate-500 font-mono mt-1">
                Contact: {COMPANY_INFO.contactNumberDisplay} | {COMPANY_INFO.email}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="my-6 border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-900 text-black font-mono uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 w-12 text-center">SR NO.</th>
                  <th className="py-3 px-4">DESCRIPTION & SERVICE SCOPE</th>
                  <th className="py-3 px-4 text-right w-36">AMOUNT (INR)</th>
                  <th className="py-3 px-4 w-44">COMMENTS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-4 px-4 text-center font-bold text-slate-700">1</td>
                  <td className="py-4 px-4">
                    <div className="font-extrabold text-slate-900 text-xs sm:text-sm">
                      {invoice.description}
                    </div>
                    <div className="text-slate-500 text-[11px] mt-1 leading-relaxed">
                      Comprehensive application monitoring, database maintenance, API uptime SLA, bug fixes, security updates, and dedicated technical assistance.
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-extrabold text-slate-900 text-sm">
                    {numAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-4 px-4 text-slate-600 text-[11px]">
                    {invoice.comments || "Monthly Support Retainer SLA"}
                  </td>
                </tr>

                {/* Subtotal & Total Row */}
                <tr className="bg-slate-50 font-bold">
                  <td colSpan={2} className="py-3 px-4 text-right font-mono uppercase text-xs text-slate-700">
                    TOTAL TO PAY:
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-base font-extrabold text-blue-600">
                    {numAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-500 font-mono">
                    Net Payable (INR)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Amount In Words & Highlight Box */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-blue-50 border border-blue-200 my-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-blue-700 font-bold block">
                Total Payable Amount
              </span>
              <span className="text-xs text-slate-600 italic">
                Amount in Words:{" "}
                <strong className="text-slate-900 not-italic">
                  INR {formattedAmount} (Taxes responsibility of receiver)
                </strong>
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-blue-700 font-mono tracking-tight">
              {formattedAmount}
            </div>
          </div>

          {/* Bank Details Section (Exact specifications from user PDF) */}
          <div className="my-6 p-6 rounded-2xl bg-slate-900 text-black shadow-md relative overflow-hidden">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-blue-400">
                  OFFICIAL BANK REMITTANCE DETAILS (NEFT / RTGS / IMPS)
                </h4>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono font-semibold">
                Verified Current / Savings Account
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px] font-mono">Account No:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-extrabold text-black text-sm tracking-wide">
                    {invoice.bank_account_no || "9192000100012502"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(invoice.bank_account_no || "9192000100012502", "account")}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 print:hidden"
                    title="Copy Account Number"
                  >
                    {copiedAccount ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] font-mono">Account Name:</span>
                <span className="font-bold text-black mt-0.5 block truncate">
                  {invoice.bank_account_name || "VAGHELA DIPALI DHARMENDRASINH"}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] font-mono">IFSC CODE:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-extrabold text-black text-sm">
                    {invoice.bank_ifsc || "PUNB0919200"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(invoice.bank_ifsc || "PUNB0919200", "ifsc")}
                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 print:hidden"
                    title="Copy IFSC"
                  >
                    {copiedIfsc ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] font-mono">Branch:</span>
                <span className="font-bold text-black mt-0.5 block">
                  {invoice.bank_branch || "TARSALI"}
                </span>
              </div>
            </div>
          </div>

          {/* Statutory Note Box (exact requirement from user image) */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
            <strong>NOTE:</strong> {invoice.notes || "Receiver (XPERT WEB SOLUTION) will be responsible for all Government Taxes & Levies incurred in INDIA."}
          </div>

          {/* Signatory & Digital Seal Row */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              <p className="font-bold text-slate-800">XPERT WEB SOLUTION</p>
              <p className="text-[11px]">Accounts, Billing & Financial Operations Department</p>
              <p className="text-[10px] font-mono text-slate-400 mt-1">
                Generated via Automated Billing System &bull; System Verified
              </p>
            </div>

            <div className="text-right">
              <div className="inline-block border-2 border-dashed border-blue-400 p-2 rounded-xl text-center">
                <span className="text-[10px] font-mono font-bold text-blue-700 block uppercase">
                  AUTHORIZED DIGITAL SIGNATORY
                </span>
                <span className="text-xs font-bold text-slate-800">XWS FINANCIAL SERVICES</span>
                <span className="text-[9px] text-slate-400 block">Valid without physical signature</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
