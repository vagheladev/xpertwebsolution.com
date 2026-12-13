"use client";

import React, { useEffect, useState } from "react";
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
  Plus,
  Trash2,
  Edit,
} from "lucide-react";
import { COMPANY_INFO } from "@/data/company";
import { downloadInvoicePdf } from "@/lib/downloadPdf";

export interface ProjectInvoiceData {
  id?: number;
  project_id?: number;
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
  items_json?: string | null;
  items?: Array<{ description: string; amount: number | string }>;
}

interface Props {
  invoice: ProjectInvoiceData | null;
  onClose: () => void;
  onStatusChange?: (id: number, status: string) => void;
  onResendEmail?: (id: number, items?: Array<{ description: string; amount: number }>) => Promise<boolean>;
}

function parseInitialItems(inv: ProjectInvoiceData | null): Array<{ description: string; amount: string }> {
  if (!inv) return [];
  if (Array.isArray(inv.items) && inv.items.length > 0) {
    return inv.items.map((it) => ({ description: String(it.description || ""), amount: String(it.amount ?? "") }));
  }
  if (inv.items_json) {
    try {
      const parsed = JSON.parse(inv.items_json);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((it: any) => ({ description: String(it.description || ""), amount: String(it.amount ?? "") }));
      }
    } catch {}
  }
  return [{ description: inv.description || "", amount: String(inv.amount || 10000) }];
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
  const [editingItems, setEditingItems] = useState(false);
  const [lineItems, setLineItems] = useState<Array<{ description: string; amount: string }>>(() =>
    parseInitialItems(invoice)
  );

  useEffect(() => {
    setLineItems(parseInitialItems(invoice));
    setEditingItems(false);
  }, [invoice]);

  if (!invoice) return null;

  const cleanLineItems = lineItems
    .map((it) => ({ description: it.description.trim(), amount: Number(it.amount || 0) }))
    .filter((it) => it.description);

  const numAmount =
    cleanLineItems.length > 0
      ? cleanLineItems.reduce((sum, it) => sum + it.amount, 0)
      : Number(invoice.amount || 10000);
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
    setSendingEmail(true);
    setEmailStatusMessage(null);
    const payloadItems =
      cleanLineItems.length > 0
        ? cleanLineItems
        : [{ description: invoice.description || "IT Software Support", amount: numAmount }];
    try {
      if (invoice.id && onResendEmail) {
        const success = await onResendEmail(invoice.id, payloadItems);
        if (success) {
          setEmailStatusMessage(`Invoice email & PDF sent to ${invoice.client_email}!`);
        } else {
          setEmailStatusMessage("Email cancelled or failed to dispatch.");
        }
      } else if (invoice.project_id) {
        const res = await fetch("/api/projects/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "generate_monthly_invoice",
            projectId: invoice.project_id,
            customMonth: invoice.billing_month,
            customAmount: numAmount,
            customDescription: payloadItems[0]?.description,
            items: payloadItems,
          }),
        });
        const data = await res.json();
        if (data.success) {
          setEmailStatusMessage(`Invoice generated & sent with PDF to ${invoice.client_email}!`);
        } else {
          setEmailStatusMessage(data.error || "Failed to send invoice email.");
        }
      } else {
        setEmailStatusMessage("No project linked to send this invoice.");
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
            <button
              type="button"
              onClick={() => setEditingItems((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-black text-xs font-semibold border border-slate-300 transition-all flex items-center gap-1.5"
              title="Edit Description & Amount or Add More rows"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>{editingItems ? "Done Editing" : "Edit Description / Amount"}</span>
            </button>

            <button
              type="button"
              onClick={handleSendEmail}
              disabled={sendingEmail}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold transition-all flex items-center gap-1.5"
              title="Send invoice email & PDF to client"
            >
              {sendingEmail ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Client</span>
                </>
              )}
            </button>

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
        <div id="invoice-printable-area" className="p-6 sm:p-10 print:p-6 bg-white text-black font-sans text-[14px]">
          
          {/* Header row: Logo + Company Name on same line (Left) | Address + Contact + Web (Right) */}
          <div className="flex flex-wrap items-start justify-between gap-6 pb-4 border-b-2 border-slate-900">
            <div className="flex items-center gap-3">
              <img
                src="/logo-xpertwebsolution.png"
                alt={COMPANY_INFO.name}
                className="h-11 sm:h-12 w-auto object-contain shrink-0"
              />
              <div>
                <div className="text-[14px] font-bold text-black leading-tight">
                  {COMPANY_INFO.name}
                </div>
                <div className="text-[14px] text-sky-600 font-semibold mt-0.5">
                  Smart Web &amp; AI Innovation
                </div>
              </div>
            </div>

            <div className="text-right text-[14px] text-slate-700 space-y-0.5">
              <div className="font-bold text-black">505 - Valam Hub, The Business Harbour</div>
              <div>Near Kapurai Chowkdi, NH-8, Vadodara - 390024, Gujarat, India</div>
              <div>
                Email: {COMPANY_INFO.email} | Phone: {COMPANY_INFO.contactNumberDisplay}
              </div>
              <div>Web: www.xpertwebsolution.com</div>
            </div>
          </div>

          {/* Title centered on the page (Bold, 14px) */}
          <div className="mt-5 mb-3 text-center">
            <h1 className="text-[14px] font-bold tracking-wide uppercase text-black">
              {invoice.title || `INVOICE FOR ${invoice.billing_month}`}
            </h1>
          </div>

          {/* INVOICE NO, DATE, BILLING MONTH (right side) */}
          <div className="mb-5 py-2.5 border-y border-slate-300 text-[14px] bg-white text-black flex justify-end">
            <table className="border-collapse text-[14px] text-left">
              <tbody>
                <tr>
                  <td className="py-0.5 font-semibold text-slate-700 pr-4">INVOICE NO:</td>
                  <td className="py-0.5 text-right font-bold text-black">{invoice.invoice_number}</td>
                </tr>
                <tr>
                  <td className="py-0.5 font-semibold text-slate-700 pr-4">DATE:</td>
                  <td className="py-0.5 text-right font-bold text-black">{formatDateDisplay(invoice.invoice_date)}</td>
                </tr>
                <tr>
                  <td className="py-0.5 font-semibold text-slate-700 pr-4">BILLING MONTH:</td>
                  <td className="py-0.5 text-right font-bold text-black">{invoice.billing_month}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Inline Editable Line Items Editor (Hidden on Print) */}
          {editingItems && (
            <div className="print:hidden my-4 p-4 rounded-xl border border-slate-300 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-black">
                  Edit Invoice Description &amp; Amount
                </span>
                <button
                  type="button"
                  onClick={() => setLineItems((prev) => [...prev, { description: "", amount: "0" }])}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add More</span>
                </button>
              </div>
              <div className="space-y-2">
                {lineItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) =>
                        setLineItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, description: e.target.value } : row))
                        )
                      }
                      placeholder={`Description #${idx + 1}`}
                      className="sm:col-span-8 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-black"
                    />
                    <input
                      type="number"
                      value={item.amount}
                      onChange={(e) =>
                        setLineItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, amount: e.target.value } : row))
                        )
                      }
                      placeholder="Amount"
                      className="sm:col-span-3 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-xs text-black font-bold"
                    />
                    {lineItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="sm:col-span-1 p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 flex justify-center"
                        title="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Itemized Table (SR, DESCRIPTION, AMOUNT) */}
          <div className="my-5 border border-slate-300 rounded-xl overflow-hidden bg-white">
            <table className="w-full text-left text-[14px] border-collapse bg-white">
              <thead>
                <tr className="bg-white border-b-2 border-slate-900 text-black uppercase tracking-wider text-[14px] font-bold">
                  <th className="py-3 px-4 w-14 text-center">SR</th>
                  <th className="py-3 px-4">DESCRIPTION</th>
                  <th className="py-3 px-4 text-right w-44">AMOUNT (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {(cleanLineItems.length > 0
                  ? cleanLineItems
                  : [{ description: invoice.description, amount: numAmount }]
                ).map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-4 px-4 text-center font-bold text-black">{idx + 1}</td>
                    <td className="py-4 px-4">
                      <div className="font-bold text-black text-[14px]">{item.description}</div>
                    </td>
                    <td className="py-4 px-4 text-right font-bold text-black text-[14px]">
                      ₹{Number(item.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}

                {/* Total Row */}
                <tr className="bg-white border-t border-slate-300 font-bold">
                  <td colSpan={2} className="py-3 px-4 text-right uppercase text-[14px] text-black font-bold">
                    TOTAL AMOUNT (INR):
                  </td>
                  <td className="py-3 px-4 text-right text-[14px] font-bold text-black">
                    ₹{numAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Bank Details Section (exact aligned colon layout from screenshot) */}
          <div className="my-5 p-5 rounded-xl bg-white border border-slate-300 text-black">
            <div className="pb-2.5 mb-3 border-b border-slate-200">
              <h4 className="text-[14px] font-bold uppercase tracking-wider text-black">
                BANK DETAILS
              </h4>
            </div>

            <table className="text-[14px] text-black border-collapse">
              <tbody>
                <tr>
                  <td className="py-1 pr-4 font-semibold text-black whitespace-nowrap w-36">Account No</td>
                  <td className="py-1 pr-2 font-semibold">:</td>
                  <td className="py-1 font-bold text-black flex items-center gap-2">
                    <span>{invoice.bank_account_no || "9192000100012502"}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(invoice.bank_account_no || "9192000100012502", "account")}
                      className="p-1 rounded bg-white border border-slate-300 hover:bg-slate-50 text-black print:hidden"
                      title="Copy Account Number"
                    >
                      {copiedAccount ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 font-semibold text-black whitespace-nowrap">Account Name</td>
                  <td className="py-1 pr-2 font-semibold">:</td>
                  <td className="py-1 font-bold text-black">
                    {invoice.bank_account_name || "VAGHELA DIPALI DHARMENDRASINH"}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 font-semibold text-black whitespace-nowrap">IFSC CODE</td>
                  <td className="py-1 pr-2 font-semibold">:</td>
                  <td className="py-1 font-bold text-black flex items-center gap-2">
                    <span>{invoice.bank_ifsc || "PUNB0919200"}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(invoice.bank_ifsc || "PUNB0919200", "ifsc")}
                      className="p-1 rounded bg-white border border-slate-300 hover:bg-slate-50 text-black print:hidden"
                      title="Copy IFSC"
                    >
                      {copiedIfsc ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-4 font-semibold text-black whitespace-nowrap">Branch</td>
                  <td className="py-1 pr-2 font-semibold">:</td>
                  <td className="py-1 font-bold text-black">
                    {invoice.bank_branch || "TARSALI"}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {invoice.notes && (
            <div className="p-3.5 rounded-xl bg-white border border-slate-300 text-[14px] text-black leading-relaxed font-medium">
              <strong>NOTE:</strong> {invoice.notes}
            </div>
          )}

          <div className="mt-6 border-t-2 border-slate-900" />

        </div>

      </div>
    </div>
  );
}
