"use client";

import React, { useState } from "react";
import {
  Printer,
  Mail,
  Download,
  X,
  Check,
  RotateCw,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  AlertCircle,
  FileText,
  Loader2,
  DollarSign,
} from "lucide-react";
import { Invoice, BillingSettings } from "@/types/revenue";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";
import { downloadInvoicePdf } from "@/lib/downloadPdf";

interface InvoiceModalProps {
  invoice: Invoice;
  settings?: BillingSettings | null;
  onClose: () => void;
  onConverted?: (newTaxInvoice: Invoice) => void;
}

export function InvoiceModal({
  invoice,
  settings,
  onClose,
  onConverted,
}: InvoiceModalProps) {
  const [currentInvoice, setCurrentInvoice] = useState<Invoice>(invoice);
  const [downloading, setDownloading] = useState(false);
  const [emailing, setEmailing] = useState(false);
  const [converting, setConverting] = useState(false);
  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [convertData, setConvertData] = useState({
    payment_method: "bank_transfer",
    payment_ref: "",
    paid_amount: invoice.total_amount,
  });
  const [toastMessage, setToastMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isProforma = currentInvoice.invoice_type === "proforma";
  const title = isProforma ? "PROFORMA INVOICE" : "TAX INVOICE";
  const elementId = `commercial-invoice-${currentInvoice.id}`;

  const bankName = settings?.bank_name || "Punjab National Bank";
  const accNo = settings?.bank_account_no || "9192000100012502";
  const ifsc = settings?.bank_ifsc || "PUNB0919200";
  const accName = settings?.bank_account_name || "VAGHELA DIPALI DHARMENDRASINH";
  const branch = settings?.bank_branch || "TARSALI, VADODARA";
  const upiId = settings?.bank_upi_id || "8488899089@upi";

  const handleDownloadPdf = async () => {
    try {
      setDownloading(true);
      const filename = `${currentInvoice.invoice_number}-${currentInvoice.client_name.replace(/\s+/g, "_")}.pdf`;
      await downloadInvoicePdf(elementId, filename);
    } catch (err: any) {
      alert("Failed to generate PDF: " + err.message);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleEmailInvoice = async () => {
    try {
      setEmailing(true);
      const res = await fetch(`/api/revenue/invoices/${currentInvoice.id}/send-email`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage({
          type: "success",
          text: `Invoice emailed to ${currentInvoice.client_email} (CC: dev@xpertwebsolution.com)!`,
        });
        setCurrentInvoice((prev) => ({
          ...prev,
          email_sent_at: new Date().toISOString(),
        }));
        setTimeout(() => setToastMessage(null), 5000);
      } else {
        alert(data.error || "Failed to dispatch email");
      }
    } catch (err: any) {
      alert(err.message || "Failed to dispatch email");
    } finally {
      setEmailing(false);
    }
  };

  const handleConvertProforma = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setConverting(true);
      const res = await fetch(`/api/revenue/invoices/${currentInvoice.id}/convert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(convertData),
      });
      const data = await res.json();
      if (data.success && data.taxInvoice) {
        setToastMessage({
          type: "success",
          text: `Converted to Tax Invoice ${data.taxInvoice.invoice_number}!`,
        });
        setCurrentInvoice(data.taxInvoice);
        setConvertModalOpen(false);
        if (onConverted) onConverted(data.taxInvoice);
        setTimeout(() => setToastMessage(null), 5000);
      } else {
        alert(data.error || "Failed to convert proforma");
      }
    } catch (err: any) {
      alert(err.message || "Failed to convert proforma");
    } finally {
      setConverting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="w-full max-w-4xl bg-white text-slate-900 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden relative my-6 print:m-0 print:border-none print:shadow-none print:w-full print:rounded-none flex flex-col max-h-[92vh]">
        {/* Top Control Bar (Hidden when Printing) */}
        <div className="print:hidden bg-slate-900 text-black px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isProforma ? "bg-cyan-400" : "bg-emerald-400"
              } animate-pulse`}
            />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
              {title}
            </span>
            <span className="text-xs text-slate-300 font-mono font-bold">
              [{currentInvoice.invoice_number}]
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Convert to Tax Invoice Button (if Proforma) */}
            {isProforma && (
              <button
                type="button"
                onClick={() => setConvertModalOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-black text-xs font-bold transition-all shadow-md shadow-emerald-500/20 flex items-center gap-1.5"
                title="Convert Proforma to Paid Tax Invoice"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Convert to Tax Invoice</span>
              </button>
            )}

            {/* Email Client Button */}
            <button
              type="button"
              onClick={handleEmailInvoice}
              disabled={emailing}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-black text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
              title="Send invoice email to client"
            >
              {emailing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email Client</span>
                </>
              )}
            </button>

            {/* Download PDF Button */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-black text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5"
              title="Download PDF"
            >
              {downloading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Download PDF</span>
                </>
              )}
            </button>

            {/* Print Button */}
            <button
              type="button"
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-black text-xs font-semibold border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span>Print</span>
            </button>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-black transition-all ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="print:hidden px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage.text}</span>
          </div>
        )}

        {/* PRINTABLE INVOICE BODY */}
        <div className="overflow-y-auto flex-1 p-6 sm:p-10" id={elementId}>
          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row items-start justify-between gap-6 pb-8 border-b-2 border-slate-900">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <span>XPERT WEB SOLUTION</span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-sm leading-relaxed">
                505 - VALAM HUB, THE BUSINESS HARBOUR, NEAR KAPURAI CHOWKDI, NH-8, VADODARA - 390024 GUJARAT, INDIA
              </p>
              <div className="text-xs text-slate-700 mt-2 space-y-0.5">
                <div><strong>Helpline / WhatsApp:</strong> +91 8488899089</div>
                <div><strong>Email:</strong> dev@xpertwebsolution.com</div>
                <div><strong>Website:</strong> https://xpertwebsolution.com/</div>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span
                className={`inline-block px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                  isProforma
                    ? "bg-cyan-100 text-cyan-800 border border-cyan-300"
                    : "bg-emerald-100 text-emerald-800 border border-emerald-300"
                }`}
              >
                {title}
              </span>

              <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono mt-3">
                {currentInvoice.invoice_number}
              </div>

              {currentInvoice.proforma_ref && (
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  Proforma Ref: {currentInvoice.proforma_ref}
                </div>
              )}

              <div className="text-xs text-slate-600 mt-3 space-y-1">
                <div>
                  <strong>Issue Date:</strong> {currentInvoice.issue_date}
                </div>
                <div>
                  <strong>Due Date:</strong> {currentInvoice.due_date}
                </div>
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase ${
                      currentInvoice.payment_status === "paid"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Payment: {currentInvoice.payment_status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bill To & Settlement Details Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Billed To (Client / Customer):
              </span>
              <div className="text-base font-bold text-slate-900 mt-1">
                {currentInvoice.client_name}
              </div>
              {currentInvoice.client_company && (
                <div className="text-xs font-semibold text-slate-700">
                  {currentInvoice.client_company}
                </div>
              )}
              <div className="text-xs text-slate-600 mt-1">
                {currentInvoice.client_email}
              </div>
              {currentInvoice.client_phone && (
                <div className="text-xs text-slate-600">
                  {currentInvoice.client_phone}
                </div>
              )}
              {currentInvoice.client_address && (
                <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {currentInvoice.client_address}
                </div>
              )}
              {currentInvoice.client_gstin && (
                <div className="text-xs font-bold text-blue-700 mt-1">
                  GSTIN: {currentInvoice.client_gstin}
                </div>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs space-y-1.5">
              <span className="text-[11px] font-bold text-blue-900 uppercase tracking-wider flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5" />
                Settlement Bank Account (Punjab National Bank):
              </span>
              <div className="text-slate-700">
                <strong>Bank:</strong> {bankName}
              </div>
              <div className="text-slate-700">
                <strong>A/C Name:</strong> {accName}
              </div>
              <div className="text-slate-900 font-mono font-bold">
                <strong>A/C No:</strong> {accNo}
              </div>
              <div className="text-slate-900 font-mono font-bold">
                <strong>IFSC Code:</strong> {ifsc}
              </div>
              <div className="text-slate-700">
                <strong>Branch:</strong> {branch}
              </div>
              <div className="text-emerald-800 font-mono font-semibold">
                <strong>Official UPI:</strong> {upiId}
              </div>
            </div>
          </div>

          {/* Itemized Table */}
          <div className="py-6">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-slate-900 bg-slate-100 text-slate-700 uppercase tracking-wider font-bold">
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">Item / Service Deliverable Description</th>
                  <th className="py-3 px-3 text-center">Period</th>
                  <th className="py-3 px-3 text-center">Qty</th>
                  <th className="py-3 px-3 text-right">Unit Rate (₹)</th>
                  <th className="py-3 px-3 text-right">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-800">
                {(currentInvoice.items || []).map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-3 font-medium text-slate-900">
                      <div>{item.description}</div>
                    </td>
                    <td className="py-3 px-3 text-center text-slate-600 font-mono">
                      {item.period || "1 Year"}
                    </td>
                    <td className="py-3 px-3 text-center font-mono">
                      {Number(item.quantity).toFixed(0)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono">
                      {formatCurrencyINR(item.unit_price)}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-slate-900 font-mono">
                      {formatCurrencyINR(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculations Breakdown */}
            <div className="mt-6 flex justify-end">
              <div className="w-full sm:w-72 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600 pb-1 border-b border-slate-200">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {formatCurrencyINR(currentInvoice.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600 pb-1 border-b border-slate-200">
                  <span>GST ({currentInvoice.gst_rate}%):</span>
                  <span className="font-bold text-slate-900 font-mono">
                    {formatCurrencyINR(currentInvoice.gst_amount)}
                  </span>
                </div>

                <div className="flex justify-between text-slate-900 text-sm font-black pt-1 pb-1 border-b-2 border-slate-900">
                  <span>Total Payable:</span>
                  <span className="text-blue-700 font-mono text-base font-black">
                    {formatCurrencyINR(currentInvoice.total_amount)}
                  </span>
                </div>

                {currentInvoice.paid_amount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold text-xs pt-1">
                    <span>Paid Amount:</span>
                    <span className="font-mono">{formatCurrencyINR(currentInvoice.paid_amount)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Terms, Notes & Authorized Signatory */}
          <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6 items-end">
            <div className="space-y-3 text-[11px] text-slate-600 leading-relaxed">
              <div>
                <strong className="text-slate-900 uppercase">Terms & Conditions:</strong>
                <p className="mt-0.5">
                  1. Payments are payable strictly to 'VAGHELA DIPALI DHARMENDRASINH' via Punjab National Bank or authorized UPI.<br />
                  2. Invoice is due within 7 days from issue date.<br />
                  3. Indian GST input tax credit applicable for registered GSTIN holders.
                </p>
              </div>

              {currentInvoice.notes && (
                <div>
                  <strong className="text-slate-900 uppercase">Invoice Notes:</strong>
                  <p className="mt-0.5 text-slate-700">{currentInvoice.notes}</p>
                </div>
              )}
            </div>

            <div className="text-right space-y-2">
              <div className="text-xs font-bold text-slate-900">For XPERT WEB SOLUTION</div>
              <div className="pt-6 pb-1">
                <span className="font-serif italic font-bold text-slate-800 text-sm border-b border-slate-400 pb-1 px-4 inline-block">
                  Devsinh Vaghela
                </span>
              </div>
              <div className="text-[11px] text-slate-500">
                Lead Architect & Project Lead<br />
                Vadodara, Gujarat State, India
              </div>
            </div>
          </div>
        </div>

        {/* CONVERT MODAL */}
        {convertModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 text-black shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold flex items-center gap-2">
                  <RotateCw className="w-4 h-4 text-emerald-400" />
                  Convert to Tax Invoice
                </h3>
                <button
                  onClick={() => setConvertModalOpen(false)}
                  className="text-slate-400 hover:text-black"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConvertProforma} className="space-y-4 text-xs">
                <p className="text-slate-300">
                  This will generate a formal sequential <strong className="text-emerald-400">Tax Invoice (INV-YYYY-XXXX)</strong>, link it to Proforma <strong className="text-cyan-400">{currentInvoice.invoice_number}</strong>, mark it as Paid, and auto-renew the linked subscription.
                </p>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Payment Method</label>
                  <select
                    value={convertData.payment_method}
                    onChange={(e) => setConvertData({ ...convertData, payment_method: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black"
                  >
                    <option value="bank_transfer">Punjab National Bank Transfer (NEFT/RTGS/IMPS)</option>
                    <option value="upi">Official UPI (8488899089@upi)</option>
                    <option value="razorpay">Razorpay Gateway</option>
                    <option value="stripe">Stripe</option>
                    <option value="manual">Cheque / Cash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Transaction Ref / UTR Number</label>
                  <input
                    type="text"
                    required
                    value={convertData.payment_ref}
                    onChange={(e) => setConvertData({ ...convertData, payment_ref: e.target.value })}
                    placeholder="e.g. UTR / IMPS 1234567890"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={convertData.paid_amount}
                    onChange={(e) => setConvertData({ ...convertData, paid_amount: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConvertModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={converting}
                    className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-bold disabled:opacity-50"
                  >
                    {converting ? "Converting..." : "Confirm & Issue Tax Invoice"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
