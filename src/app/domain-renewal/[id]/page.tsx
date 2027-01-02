"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Globe,
  Calendar,
  FileText,
  CreditCard,
  CheckCircle2,
  Printer,
  ArrowLeft,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";

const PAYMENT_TYPES = ["Cash", "PhonePe", "Google Pay (GPay)", "Bank Transfer", "Other"] as const;

export default function DomainRenewalPage() {
  const params = useParams();
  const domainId = Number(params?.id || 0);

  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState<any>(null);
  const [renewals, setRenewals] = useState<any[]>([]);
  const [hostingPlans, setHostingPlans] = useState<any[]>([]);
  const [renewalScope, setRenewalScope] = useState<"domain" | "hosting" | "both">("domain");
  const [selectedPlanName, setSelectedPlanName] = useState("");
  const [selectedPlanPrice, setSelectedPlanPrice] = useState<number>(0);
  const [durationYears, setDurationYears] = useState<1 | 2>(1);
  const [activeRenewal, setActiveRenewal] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Payment Modal State
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [paymentType, setPaymentType] = useState<(typeof PAYMENT_TYPES)[number]>("PhonePe");
  const [transactionNumber, setTransactionNumber] = useState("");
  const [paymentNotes, setPaymentNotes] = useState("");
  const [confirmPopupOpen, setConfirmPopupOpen] = useState(false);

  const loadData = async () => {
    if (!domainId) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/domains/renewals?domainId=${domainId}`, { cache: "no-store" });
      const d = await r.json();
      if (d.success) {
        setDomain(d.domain);
        setRenewals(d.renewals || []);
        setHostingPlans(d.hostingPlans || []);
        if (d.domain) {
          setSelectedPlanName(d.domain.hosting_plan_name || "Standard Plan (Cloud Hosting)");
          const hpPrice = Number(d.domain.hosting_plan_price ?? 0);
          setSelectedPlanPrice(Number.isFinite(hpPrice) ? hpPrice : 0);
          const urlScope = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("scope") : null;
          if (urlScope === "domain" || urlScope === "hosting" || urlScope === "both") {
            setRenewalScope(urlScope);
          } else {
            const dt = String(d.domain.domain_type || "").toLowerCase();
            if (dt.includes("only hosting")) setRenewalScope("hosting");
            else if (dt.includes("both") || dt.includes("+ hosting")) setRenewalScope("both");
            else setRenewalScope("domain");
          }
        }
        const latestPending = (d.renewals || []).find((x: any) => x.payment_status === "pending");
        const latestPaid = (d.renewals || []).find((x: any) => x.payment_status === "paid");
        setActiveRenewal(latestPending || latestPaid || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [domainId]);

  const domainUnitPrice = Number(domain?.renewal_price || 3500);
  const hostingUnitPrice = Number(selectedPlanPrice ?? domain?.hosting_plan_price ?? 0);
  const unitPrice =
    renewalScope === "domain"
      ? domainUnitPrice
      : renewalScope === "hosting"
      ? hostingUnitPrice
      : domainUnitPrice + hostingUnitPrice;
  const taxPct = Number(domain?.tax_percent ?? 18);
  const baseAmt = Number((unitPrice * durationYears).toFixed(2));
  const taxAmt = Number(((baseAmt * taxPct) / 100).toFixed(2));
  const totalAmt = Number((baseAmt + taxAmt).toFixed(2));

  const handleGenerateInvoice = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_renewal",
          domainId,
          durationYears,
          renewalScope,
          hostingPlanName: selectedPlanName,
          hostingPlanPrice: hostingUnitPrice,
          actorName: domain?.client_name || "Client",
        }),
      });
      const d = await r.json();
      if (d.success) {
        setMsg({ type: "ok", text: `Renewal Invoice ${d.invoiceNumber} generated!` });
        await loadData();
      } else {
        setMsg({ type: "err", text: d.message || "Failed to generate invoice." });
      }
    } finally {
      setBusy(false);
    }
  };

  const openPaymentForm = (renewalObj: any) => {
    setActiveRenewal(renewalObj);
    setPaymentAmount(Number(renewalObj.total_amount || totalAmt));
    setPaymentDate(new Date().toISOString().slice(0, 10));
    setPaymentType("PhonePe");
    setTransactionNumber("");
    setPaymentNotes("");
    setPayModalOpen(true);
  };

  const handleValidateAndAskConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentAmount || paymentAmount <= 0) {
      setMsg({ type: "err", text: "Please enter a valid payment amount." });
      return;
    }
    if (paymentType !== "Cash" && !transactionNumber.trim()) {
      setMsg({ type: "err", text: "Confirmation / Transaction Number is required for non-cash payments." });
      return;
    }
    setConfirmPopupOpen(true);
  };

  const handleConfirmSubmitPayment = async () => {
    if (!activeRenewal) return;
    setBusy(true);
    setMsg(null);
    try {
      const r = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_payment",
          renewalId: activeRenewal.id,
          paymentAmount,
          paymentDate,
          paymentType,
          transactionNumber,
          paymentNotes,
          confirmed: true,
          actorName: domain?.client_name || "Client",
        }),
      });
      const d = await r.json();
      if (d.success) {
        setConfirmPopupOpen(false);
        setPayModalOpen(false);
        setMsg({
          type: "ok",
          text: `Payment confirmed! Receipt ${d.receiptNumber} generated & domain expiry extended to ${d.newExpiryDate}.`,
        });
        await loadData();
      } else {
        setConfirmPopupOpen(false);
        setMsg({ type: "err", text: d.message || "Payment failed." });
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm font-bold text-slate-600">
        Loading Domain Renewal Details...
      </div>
    );
  }

  if (!domain) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center space-y-3">
        <AlertTriangle className="w-10 h-10 text-rose-600" />
        <h1 className="text-lg font-extrabold text-slate-900">Domain Record Not Found</h1>
        <Link href="/admin" className="text-xs font-bold text-indigo-600 hover:underline">
          &larr; Return to Admin Portal
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 text-slate-900">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portal</span>
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 shadow-2xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>

        {msg && (
          <div
            className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2 print:hidden ${
              msg.type === "ok"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            {msg.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Main Renewal Card */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <img src="/logo-xpertwebsolution.png" alt="Xpert Web Solution" className="h-9 w-auto" />
              <div>
                <h1 className="text-xl font-black text-slate-900">Domain Renewal &amp; Billing</h1>
                <p className="text-xs text-slate-500">Xpert Web Solution &bull; Official Renewal Portal</p>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Status: {domain.status || "active"}</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 font-semibold">Client Name</div>
              <div className="font-extrabold text-slate-900 mt-1">{domain.client_name}</div>
              <div className="text-[11px] text-slate-500 font-mono">{domain.client_email}</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 font-semibold">Domain Name</div>
              <div className="font-extrabold text-indigo-700 mt-1 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5" />
                <span>{domain.domain_name}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 font-semibold">Current Expiry Date</div>
              <div className="font-extrabold text-amber-700 mt-1 flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5" />
                <span>{String(domain.expiry_date || "").slice(0, 10)}</span>
              </div>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="text-slate-500 font-semibold">Annual Renewal Price</div>
              <div className="font-extrabold text-slate-900 mt-1">
                ₹{unitPrice.toLocaleString("en-IN")} + {taxPct}% GST
              </div>
            </div>
          </div>

          {/* Duration & Hosting/Domain Plan Selector & Invoice Generator */}
          <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-4 print:hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-900">
                Select Hosting &amp; Domain Plans + Renewal Duration
              </div>
              <div className="inline-flex rounded-xl bg-white p-1 border border-indigo-200 text-[11px] font-bold">
                {(
                  [
                    { id: "domain", label: "Domain Only" },
                    { id: "hosting", label: "Hosting Plan Only" },
                    { id: "both", label: "Domain + Hosting Plan" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setRenewalScope(opt.id)}
                    className={`px-3 py-1 rounded-lg cursor-pointer ${
                      renewalScope === opt.id ? "bg-indigo-600 text-white" : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {renewalScope !== "domain" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hosting &amp; Domain Plan</label>
                  <select
                    value={selectedPlanName}
                    onChange={(e) => {
                      const name = e.target.value;
                      setSelectedPlanName(name);
                      const found = hostingPlans.find((hp) => hp.name === name);
                      if (found) setSelectedPlanPrice(Number(found.price_annual || 14999));
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                  >
                    {domain?.hosting_plan_name && !hostingPlans.some((hp) => hp.name === domain.hosting_plan_name) && (
                      <option value={domain.hosting_plan_name}>
                        {domain.hosting_plan_name} (₹{Number(domain.hosting_plan_price || 14999).toLocaleString("en-IN")}/yr)
                      </option>
                    )}
                    {hostingPlans.map((hp) => (
                      <option key={hp.id} value={hp.name}>
                        {hp.name} (₹{Number(hp.price_annual || 14999).toLocaleString("en-IN")}/yr)
                      </option>
                    ))}
                  </select>
                </div>
                <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col justify-center">
                  <div className="text-[11px] text-slate-500">Annual Price Breakdown</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {renewalScope === "both"
                      ? `Domain ₹${domainUnitPrice.toLocaleString("en-IN")} + Hosting ₹${hostingUnitPrice.toLocaleString("en-IN")} = ₹${unitPrice.toLocaleString("en-IN")}/yr`
                      : `Hosting Plan ₹${hostingUnitPrice.toLocaleString("en-IN")}/yr`}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[1, 2].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setDurationYears(yr as 1 | 2)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    durationYears === yr
                      ? "bg-white border-indigo-600 ring-2 ring-indigo-500/20 shadow-xs"
                      : "bg-white/70 border-slate-200 hover:border-indigo-300"
                  }`}
                >
                  <div className="text-sm font-black text-slate-900">Renew for {yr} Year{yr > 1 ? "s" : ""}</div>
                  <div className="text-xs text-slate-600 mt-1">
                    Base: ₹{(unitPrice * yr).toLocaleString("en-IN")} + GST ({taxPct}%): ₹
                    {((unitPrice * yr * taxPct) / 100).toLocaleString("en-IN")}
                  </div>
                  <div className="text-sm font-extrabold text-indigo-700 mt-1">
                    Total Payable: ₹{((unitPrice * yr) * (1 + taxPct / 100)).toLocaleString("en-IN")}
                  </div>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="text-xs text-slate-600">
                Expiry date will only extend after payment is confirmed.
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleGenerateInvoice}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <FileText className="w-4 h-4" />
                <span>{busy ? "Generating..." : `Generate ${durationYears}-Year Renewal Invoice`}</span>
              </button>
            </div>
          </div>

          {/* Active Invoice / Receipt */}
          {activeRenewal && (
            <div className="rounded-2xl border border-slate-300 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div>
                  <div className="text-xs font-bold text-slate-500 uppercase">
                    {activeRenewal.payment_status === "paid" ? "Official Payment Receipt" : "Renewal Invoice / Payment Request"}
                  </div>
                  <div className="text-base font-black text-slate-900 font-mono">
                    {activeRenewal.invoice_number}
                    {activeRenewal.receipt_number ? ` • Receipt: ${activeRenewal.receipt_number}` : ""}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase ${
                    activeRenewal.payment_status === "paid"
                      ? "bg-emerald-100 text-emerald-800"
                      : activeRenewal.payment_status === "failed"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  Payment Status: {activeRenewal.payment_status}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">Renewal Period:</span>
                  <div className="font-bold">{activeRenewal.duration_years} Year(s)</div>
                </div>
                <div>
                  <span className="text-slate-500">Previous Expiry:</span>
                  <div className="font-mono font-bold">{String(activeRenewal.previous_expiry_date).slice(0, 10)}</div>
                </div>
                <div>
                  <span className="text-slate-500">New Expiry:</span>
                  <div className="font-mono font-bold text-emerald-700">{String(activeRenewal.new_expiry_date).slice(0, 10)}</div>
                </div>
                <div>
                  <span className="text-slate-500">Base / Tax / Total:</span>
                  <div className="font-bold">
                    ₹{Number(activeRenewal.base_amount).toLocaleString("en-IN")} + ₹{Number(activeRenewal.tax_amount).toLocaleString("en-IN")} ={" "}
                    <span className="text-indigo-700">₹{Number(activeRenewal.total_amount).toLocaleString("en-IN")}</span>
                  </div>
                </div>
              </div>

              {activeRenewal.payment_status === "paid" ? (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                  Paid via <strong>{activeRenewal.payment_type}</strong>
                  {activeRenewal.transaction_number ? ` (Txn: ${activeRenewal.transaction_number})` : ""} on{" "}
                  {String(activeRenewal.payment_date || "").slice(0, 10)}.
                </div>
              ) : (
                <div className="flex justify-end print:hidden">
                  <button
                    type="button"
                    onClick={() => openPaymentForm(activeRenewal)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Make / Record Payment</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Previous Invoices/Receipts for this Domain */}
          {renewals.length > 0 && (
            <div className="space-y-2 print:hidden">
              <h3 className="text-xs font-extrabold uppercase text-slate-500">Domain Renewal Invoices &amp; Receipts</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <th className="py-2.5 px-3">Invoice #</th>
                      <th className="py-2.5 px-3">Receipt #</th>
                      <th className="py-2.5 px-3">Duration</th>
                      <th className="py-2.5 px-3">Expiry Change</th>
                      <th className="py-2.5 px-3">Total</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {renewals.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 px-3 font-mono font-bold">{r.invoice_number}</td>
                        <td className="py-2.5 px-3 font-mono">{r.receipt_number || "—"}</td>
                        <td className="py-2.5 px-3">{r.duration_years} Yr</td>
                        <td className="py-2.5 px-3 font-mono">
                          {String(r.previous_expiry_date).slice(0, 10)} &rarr; {String(r.new_expiry_date).slice(0, 10)}
                        </td>
                        <td className="py-2.5 px-3 font-bold">₹{Number(r.total_amount).toLocaleString("en-IN")}</td>
                        <td className="py-2.5 px-3 uppercase font-bold">{r.payment_status}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => setActiveRenewal(r)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
                          >
                            View
                          </button>
                          {r.payment_status === "pending" && (
                            <button
                              type="button"
                              onClick={() => openPaymentForm(r)}
                              className="ml-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold"
                            >
                              Pay
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment Form Modal */}
      {payModalOpen && activeRenewal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleValidateAndAskConfirm}
            className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs"
          >
            <h3 className="text-base font-extrabold text-slate-900">Record Domain Renewal Payment</h3>
            <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-500">Client:</span>
                <div className="font-bold">{domain.client_name}</div>
              </div>
              <div>
                <span className="text-slate-500">Domain:</span>
                <div className="font-bold">{domain.domain_name}</div>
              </div>
              <div>
                <span className="text-slate-500">Duration:</span>
                <div className="font-bold">{activeRenewal.duration_years} Year(s)</div>
              </div>
              <div>
                <span className="text-slate-500">Invoice:</span>
                <div className="font-mono font-bold">{activeRenewal.invoice_number}</div>
              </div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                required
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Date *</label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Type *</label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                {PAYMENT_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {pt}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Confirmation / Transaction Number {paymentType === "Cash" ? "(Optional for Cash)" : "*"}
              </label>
              <input
                type="text"
                required={paymentType !== "Cash"}
                value={transactionNumber}
                onChange={(e) => setTransactionNumber(e.target.value)}
                placeholder="UPI / UTR / Reference ID"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Notes</label>
              <textarea
                rows={2}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
              >
                Continue to Confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Payment Confirmation Popup */}
      {confirmPopupOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs">
            <h4 className="text-base font-extrabold text-slate-900">Confirm Payment Submission</h4>
            <p className="text-slate-600 leading-relaxed">
              Confirm recording <strong>₹{paymentAmount.toLocaleString("en-IN")}</strong> via{" "}
              <strong>{paymentType}</strong> for <strong>{domain.domain_name}</strong>? This will extend the domain
              expiry date and send confirmation emails to the client and company.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmPopupOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmSubmitPayment}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50"
              >
                {busy ? "Confirming..." : "Confirm & Complete Renewal"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
