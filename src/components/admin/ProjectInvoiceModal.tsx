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
    <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="w-full max-w-4xl bg-white text-black rounded-2xl shadow-2xl border border-slate-300 overflow-hidden relative my-2 sm:my-4 print:m-0 print:border-none print:shadow-none print:w-full print:rounded-none">
        
        {/* Top Control Bar (Clean White — Hidden on Print) */}
        <div className="print:hidden bg-white text-black px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-black">
              Invoice
            </span>
            <span className="text-xs text-slate-600 font-mono">[{invoice.invoice_number}]</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {invoice.id && onResendEmail && (
              <button
                type="button"
                onClick={handleSendEmail}
                disabled={sendingEmail}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 disabled:opacity-50 text-black text-xs font-bold transition-all flex items-center gap-1.5"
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
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center gap-1.5"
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
                  <span>Download PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-black text-xs font-semibold border border-slate-300 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-black border border-slate-300 transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Email Dispatched Alert */}
        {emailStatusMessage && (
          <div className="print:hidden px-6 py-2.5 bg-white border-b border-slate-200 text-xs text-black font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>{emailStatusMessage}</span>
          </div>
        )}

        {/* ================================================================= */}
        {/* PRINTABLE CLEAN WHITE INVOICE DOCUMENT CANVAS                     */}
        {/* ================================================================= */}
        <div id="invoice-printable-area" className="p-6 sm:p-10 print:p-6 bg-white text-black">
          
          {/* Header row: Logo + Name + Slogan on Left | Address + Contact on Right */}
          <div className="flex flex-wrap items-start justify-between gap-6 pb-5 border-b-2 border-slate-900">
            <div>
              <div className="flex items-center gap-3 mb-1.5">
                <img
                  src="/logo-xpertwebsolution.png"
                  alt={COMPANY_INFO.name}
                  className="h-11 sm:h-12 w-auto object-contain"
                />
              </div>
              <div className="text-base font-extrabold text-black leading-tight">
                {COMPANY_INFO.name}
              </div>
              <div className="text-xs text-slate-700 font-semibold mt-0.5">
                Smart Web &amp; AI Innovation
              </div>
            </div>

            <div className="text-right text-xs text-slate-700 space-y-0.5 max-w-xs">
              <div className="font-bold text-black">Head Office</div>
              <div>{COMPANY_INFO.address}</div>
              <div>
                <strong>Email:</strong> {COMPANY_INFO.email}
              </div>
              <div>
                <strong>Phone:</strong> {COMPANY_INFO.contactNumberDisplay}
              </div>
            </div>
          </div>

          {/* Invoice Title + Meta Row */}
          <div className="my-5 pb-4 border-b border-slate-300 flex flex-wrap items-center justify-between gap-4 bg-white text-black">
            <div>
              <h1 className="text-base sm:text-lg font-extrabold tracking-wide uppercase text-black">
                {invoice.title || `INVOICE FOR ${invoice.billing_month}`}
              </h1>
            </div>
            <div className="text-right text-xs font-mono space-y-0.5">
              <div>
                <span className="font-semibold text-slate-700">INVOICE NO:</span>{" "}
                <strong className="text-black font-bold">{invoice.invoice_number}</strong>
              </div>
              <div>
                <span className="font-semibold text-slate-700">DATE:</span>{" "}
                <strong className="text-black">{formatDateDisplay(invoice.invoice_date)}</strong>
              </div>
              <div>
                <span className="font-semibold text-slate-700">BILLING MONTH:</span>{" "}
                <strong className="text-black font-bold">{invoice.billing_month}</strong>
              </div>
            </div>
          </div>

          {/* 2-Column Info Grid: Client Entity vs Receiver Provider */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 my-5">
            {/* Billed To */}
            <div className="p-4 rounded-xl bg-white border border-slate-300">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5" />
                <span>Billed To</span>
              </div>
              <h3 className="text-sm font-extrabold text-black">
                {invoice.client_company || invoice.client_name}
              </h3>
              <div className="text-xs text-slate-700 font-medium mt-1">
                Attention: <span className="text-black font-semibold">{invoice.client_name}</span>
              </div>
              <div className="text-xs text-slate-700 font-mono mt-0.5">
                Email: {invoice.client_email}
              </div>
              {invoice.project_title && (
                <div className="mt-2 text-xs text-slate-700">
                  Project: <strong className="text-black">{invoice.project_title}</strong>
                </div>
              )}
            </div>

            {/* Receiver Service Provider */}
            <div className="p-4 rounded-xl bg-white border border-slate-300">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>From / Service Provider</span>
              </div>
              <h3 className="text-sm font-extrabold text-black">
                {invoice.receiver_name || "XPERT WEB SOLUTION"}
              </h3>
              <p className="text-xs text-slate-700 leading-relaxed mt-1">
                {invoice.receiver_address ||
                  "505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT STATE, INDIA"}
              </p>
              <div className="text-xs text-slate-700 font-mono mt-1">
                {COMPANY_INFO.contactNumberDisplay} | {COMPANY_INFO.email}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="my-5 border border-slate-300 rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left text-xs border-collapse bg-white">
              <thead>
                <tr className="bg-white border-b-2 border-slate-900 text-black font-mono uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4 w-12 text-center">SR</th>
                  <th className="py-3 px-4">DESCRIPTION</th>
                  <th className="py-3 px-4 text-right w-36">AMOUNT (INR)</th>
                  <th className="py-3 px-4 w-44">COMMENTS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                <tr>
                  <td className="py-4 px-4 text-center font-bold text-black">1</td>
                  <td className="py-4 px-4">
                    <div className="font-extrabold text-black text-xs sm:text-sm">
                      {invoice.description}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right font-mono font-extrabold text-black text-sm">
                    {numAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-4 px-4 text-slate-700 text-[11px]">
                    {invoice.comments || "-"}
                  </td>
                </tr>

                {/* Subtotal & Total Row */}
                <tr className="bg-white border-t border-slate-300 font-bold">
                  <td colSpan={2} className="py-3 px-4 text-right font-mono uppercase text-xs text-black">
                    TOTAL:
                  </td>
                  <td className="py-3 px-4 text-right font-mono text-base font-extrabold text-black">
                    {numAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-700 font-mono">
                    INR
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Total Payable Box (No Background Color) */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white border border-slate-300 my-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-600 font-bold block">
                Total Payable Amount
              </span>
              <span className="text-xs text-black font-semibold">
                {formattedAmount}
              </span>
            </div>
            <div className="text-2xl font-extrabold text-black font-mono tracking-tight">
              {formattedAmount}
            </div>
          </div>

          {/* Bank Details Section (No Background Color) */}
          <div className="my-5 p-5 rounded-xl bg-white border border-slate-300 text-black">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-black" />
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-black">
                  BANK REMITTANCE DETAILS (NEFT / RTGS / IMPS)
                </h4>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-600 block text-[11px] font-mono">Account No:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-extrabold text-black text-sm tracking-wide">
                    {invoice.bank_account_no || "9192000100012502"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(invoice.bank_account_no || "9192000100012502", "account")}
                    className="p-1 rounded bg-white border border-slate-300 hover:bg-slate-50 text-black print:hidden"
                    title="Copy Account Number"
                  >
                    {copiedAccount ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-slate-600 block text-[11px] font-mono">Account Name:</span>
                <span className="font-bold text-black mt-0.5 block truncate">
                  {invoice.bank_account_name || "VAGHELA DIPALI DHARMENDRASINH"}
                </span>
              </div>

              <div>
                <span className="text-slate-600 block text-[11px] font-mono">IFSC CODE:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono font-extrabold text-black text-sm">
                    {invoice.bank_ifsc || "PUNB0919200"}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(invoice.bank_ifsc || "PUNB0919200", "ifsc")}
                    className="p-1 rounded bg-white border border-slate-300 hover:bg-slate-50 text-black print:hidden"
                    title="Copy IFSC"
                  >
                    {copiedIfsc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>

              <div>
                <span className="text-slate-600 block text-[11px] font-mono">Branch:</span>
                <span className="font-bold text-black mt-0.5 block">
                  {invoice.bank_branch || "TARSALI"}
                </span>
              </div>
            </div>
          </div>

          {invoice.notes && (
            <div className="p-3.5 rounded-xl bg-white border border-slate-300 text-xs text-black leading-relaxed font-medium">
              <strong>NOTE:</strong> {invoice.notes}
            </div>
          )}

          {/* Footer */}
          <div className="mt-8 pt-5 border-t-2 border-slate-900 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-700">
            <div>
              <p className="font-bold text-black">{COMPANY_INFO.name}</p>
              <p className="text-[11px]">{COMPANY_INFO.address}</p>
              <p className="text-[11px]">
                Email: {COMPANY_INFO.email} &bull; Phone: {COMPANY_INFO.contactNumberDisplay}
              </p>
            </div>

            <div className="text-right">
              <div className="inline-block border border-slate-300 px-4 py-2 rounded-xl text-center">
                <span className="text-[10px] font-mono font-bold text-black block uppercase">
                  AUTHORIZED SIGNATORY
                </span>
                <span className="text-xs font-bold text-black">{COMPANY_INFO.name}</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
