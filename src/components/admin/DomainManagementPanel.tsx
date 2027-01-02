"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Globe,
  Server,
  FileText,
  Trash2,
  Edit3,
  Mail,
  RefreshCw,
  CreditCard,
  Receipt,
  History,
  CheckCircle2,
  AlertTriangle,
  X,
  ExternalLink,
  BellRing,
} from "lucide-react";

interface DomainManagementPanelProps {
  domains: any[];
  actorId?: number | string | null;
  actorName?: string;
  onOpenAddDomain: () => void;
  onViewQuotation: (dom: any) => void;
  onDeleteDomain: (id: number) => void;
  onRefreshDomains: () => void;
  onNotify: (msg: string) => void;
}

const PAYMENT_TYPES = ["Cash", "PhonePe", "Google Pay (GPay)", "Bank Transfer", "Other"] as const;

export function DomainManagementPanel({
  domains,
  actorId,
  actorName,
  onOpenAddDomain,
  onViewQuotation,
  onDeleteDomain,
  onRefreshDomains,
  onNotify,
}: DomainManagementPanelProps) {
  const [subTab, setSubTab] = useState<"domains" | "history">("domains");
  const [busy, setBusy] = useState(false);

  // Edit Modal
  const [editDom, setEditDom] = useState<any | null>(null);
  const [eDomainName, setEDomainName] = useState("");
  const [eClientName, setEClientName] = useState("");
  const [eClientEmail, setEClientEmail] = useState("");
  const [eClientPhone, setEClientPhone] = useState("");
  const [eQuoteAmt, setEQuoteAmt] = useState(0);
  const [eRenewPrice, setERenewPrice] = useState(3500);
  const [eTaxPct, setETaxPct] = useState(18);
  const [eExpiryDate, setEExpiryDate] = useState("");
  const [eStatus, setEStatus] = useState<"active" | "inactive">("active");
  const [eRem7, setERem7] = useState(true);
  const [eRem2, setERem2] = useState(true);
  const [eRem1, setERem1] = useState(true);
  const [eRem0, setERem0] = useState(true);
  const [eRemEnabled, setERemEnabled] = useState(true);
  const [ePolicy, setEPolicy] = useState<"from_expiry" | "from_today">("from_expiry");

  // Email History Modal
  const [emailModalDom, setEmailModalDom] = useState<any | null>(null);
  const [emailLogs, setEmailLogs] = useState<any[]>([]);

  // Receipt Modal
  const [receiptModalDom, setReceiptModalDom] = useState<any | null>(null);
  const [domainRenewals, setDomainRenewals] = useState<any[]>([]);

  // Admin Direct Payment Modal
  const [payDom, setPayDom] = useState<any | null>(null);
  const [payScope, setPayScope] = useState<"domain" | "hosting" | "both">("both");
  const [payDuration, setPayDuration] = useState<1 | 2>(1);
  const [payAmount, setPayAmount] = useState(0);
  const [payDate, setPayDate] = useState(new Date().toISOString().slice(0, 10));
  const [payType, setPayType] = useState<(typeof PAYMENT_TYPES)[number]>("PhonePe");
  const [payTxn, setPayTxn] = useState("");
  const [payNotes, setPayNotes] = useState("");
  const [payConfirmOpen, setPayConfirmOpen] = useState(false);

  // Renewal History & Filters
  const [historyRows, setHistoryRows] = useState<any[]>([]);
  const [fClient, setFClient] = useState("");
  const [fDomain, setFDomain] = useState("");
  const [fPayStatus, setFPayStatus] = useState("");
  const [fDuration, setFDuration] = useState("");
  const [fDateFrom, setFDateFrom] = useState("");
  const [fDateTo, setFDateTo] = useState("");

  const loadRenewalHistory = async () => {
    const qs = new URLSearchParams();
    if (fClient.trim()) qs.set("client", fClient.trim());
    if (fDomain.trim()) qs.set("domain", fDomain.trim());
    if (fPayStatus) qs.set("paymentStatus", fPayStatus);
    if (fDuration) qs.set("duration", fDuration);
    if (fDateFrom) qs.set("dateFrom", fDateFrom);
    if (fDateTo) qs.set("dateTo", fDateTo);
    const r = await fetch(`/api/domains/renewals?${qs.toString()}`, { cache: "no-store" });
    const d = await r.json();
    if (d.success) setHistoryRows(d.renewals || []);
  };

  useEffect(() => {
    if (subTab === "history") loadRenewalHistory();
  }, [subTab, fClient, fDomain, fPayStatus, fDuration, fDateFrom, fDateTo]);

  const openEditModal = (dom: any) => {
    setEditDom(dom);
    setEDomainName(dom.domain_name || "");
    setEClientName(dom.client_name || "");
    setEClientEmail(dom.client_email || "");
    setEClientPhone(dom.client_phone || "");
    setEQuoteAmt(Number(dom.quotation_amount || 0));
    setERenewPrice(Number(dom.renewal_price || 3500));
    setETaxPct(Number(dom.tax_percent ?? 18));
    setEExpiryDate(String(dom.expiry_date || "").slice(0, 10));
    setEStatus(dom.status === "inactive" ? "inactive" : "active");
    setERem7(dom.reminder_7d !== 0);
    setERem2(dom.reminder_2d !== 0);
    setERem1(dom.reminder_1d !== 0);
    setERem0(dom.reminder_0d !== 0);
    setERemEnabled(dom.email_reminders_enabled !== 0);
    setEPolicy(dom.expired_renewal_policy === "from_today" ? "from_today" : "from_expiry");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDom) return;
    setBusy(true);
    try {
      const r = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_domain_full",
          actorId,
          actorName,
          id: editDom.id,
          domainName: eDomainName,
          clientName: eClientName,
          clientEmail: eClientEmail,
          clientPhone: eClientPhone,
          quotationAmount: eQuoteAmt,
          renewalPrice: eRenewPrice,
          taxPercent: eTaxPct,
          expiryDate: eExpiryDate,
          status: eStatus,
          reminder7d: eRem7,
          reminder2d: eRem2,
          reminder1d: eRem1,
          reminder0d: eRem0,
          emailRemindersEnabled: eRemEnabled,
          expiredRenewalPolicy: ePolicy,
        }),
      });
      const d = await r.json();
      if (d.success) {
        onNotify(d.message || "Domain updated!");
        setEditDom(null);
        onRefreshDomains();
      } else {
        onNotify(d.message || "Failed to update domain.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSendManualEmail = async (dom: any) => {
    setBusy(true);
    try {
      const r = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send_manual_email", actorId, actorName, domainId: dom.id }),
      });
      const d = await r.json();
      onNotify(d.message || "Email processed.");
    } finally {
      setBusy(false);
    }
  };

  const openEmailHistory = async (dom: any) => {
    setEmailModalDom(dom);
    const r = await fetch(`/api/domains/renewals?domainId=${dom.id}`, { cache: "no-store" });
    const d = await r.json();
    if (d.success) setEmailLogs(d.emailHistory || []);
  };

  const openReceiptsModal = async (dom: any) => {
    setReceiptModalDom(dom);
    const r = await fetch(`/api/domains/renewals?domainId=${dom.id}`, { cache: "no-store" });
    const d = await r.json();
    if (d.success) setDomainRenewals(d.renewals || []);
  };

  const computeAdminPayAmount = (dom: any, scope: "domain" | "hosting" | "both", yr: 1 | 2) => {
    const domUnit = Number(dom.renewal_price || 3500);
    const hostUnit = Number(dom.hosting_plan_price ?? 0);
    const unit = scope === "domain" ? domUnit : scope === "hosting" ? hostUnit : domUnit + hostUnit;
    const tax = Number(dom.tax_percent ?? 18);
    return Number((unit * yr * (1 + tax / 100)).toFixed(2));
  };

  const openAdminPayModal = (dom: any) => {
    setPayDom(dom);
    const dt = String(dom.domain_type || "").toLowerCase();
    const initialScope: "domain" | "hosting" | "both" =
      dt.includes("only hosting") ? "hosting" : (dt.includes("both") || dt.includes("+ hosting")) ? "both" : "domain";
    setPayScope(initialScope);
    setPayDuration(1);
    setPayAmount(computeAdminPayAmount(dom, initialScope, 1));
    setPayDate(new Date().toISOString().slice(0, 10));
    setPayType("PhonePe");
    setPayTxn("");
    setPayNotes("");
  };

  const handleConfirmAdminPayment = async () => {
    if (!payDom) return;
    setBusy(true);
    try {
      // Step 1: create renewal invoice
      const invRes = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_renewal",
          domainId: payDom.id,
          durationYears: payDuration,
          renewalScope: payScope,
          hostingPlanName: payDom.hosting_plan_name,
          hostingPlanPrice: Number(payDom.hosting_plan_price || 14999),
          actorName,
        }),
      });
      const invData = await invRes.json();
      if (!invData.success) {
        onNotify(invData.message || "Could not create renewal invoice.");
        setPayConfirmOpen(false);
        return;
      }

      // Step 2: confirm payment transactionally
      const payRes = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_payment",
          renewalId: invData.renewalId,
          paymentAmount: payAmount,
          paymentDate: payDate,
          paymentType: payType,
          transactionNumber: payTxn,
          paymentNotes: payNotes,
          confirmed: true,
          actorName,
        }),
      });
      const payData = await payRes.json();
      if (payData.success) {
        onNotify(`Payment confirmed! Receipt ${payData.receiptNumber} & new expiry ${payData.newExpiryDate}.`);
        setPayConfirmOpen(false);
        setPayDom(null);
        onRefreshDomains();
        if (subTab === "history") loadRenewalHistory();
      } else {
        onNotify(payData.message || "Payment failed.");
        setPayConfirmOpen(false);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleRunRemindersNow = async () => {
    setBusy(true);
    try {
      const r = await fetch("/api/domains/renewals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_reminders", actorId, actorName }),
      });
      const d = await r.json();
      onNotify(`Reminders checked: ${d.sentCount || 0} sent, ${d.skippedCount || 0} skipped, ${d.failedCount || 0} failed.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-black">
            Domains, Quotation Builder, Expiry Reminders &amp; Renewal System
          </h3>
          <p className="text-xs text-slate-600">
            Manage domains, quotations, automated 7d/2d/1d/expiry email reminders, 1-2 year renewals, invoices, payments &amp; receipts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSubTab("domains")}
              className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                subTab === "domains" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
              }`}
            >
              Domains &amp; Quotes ({domains.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab("history")}
              className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                subTab === "history" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
              }`}
            >
              Renewal History &amp; Reports
            </button>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={handleRunRemindersNow}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <BellRing className="w-3.5 h-3.5" />
            <span>Run Expiry Reminders</span>
          </button>
          <button
            type="button"
            onClick={onOpenAddDomain}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            + Add Domain &amp; Quote
          </button>
        </div>
      </div>

      {subTab === "domains" ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="pb-3 pr-3">Domain &amp; Status</th>
                  <th className="pb-3 pr-3">Client Details</th>
                  <th className="pb-3 pr-3">Plan &amp; Renewal Price</th>
                  <th className="pb-3 pr-3">Expiry &amp; Reminders</th>
                  <th className="pb-3 pr-3">Quote #</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {domains.map((dom) => (
                  <tr key={dom.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3">
                      <div className="font-extrabold text-slate-900 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-blue-600" />
                        <span>{dom.domain_name}</span>
                      </div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          dom.status === "inactive" ? "bg-slate-200 text-slate-700" : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {dom.status || "active"}
                      </span>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="font-bold text-slate-900">{dom.client_name}</div>
                      <div className="text-[11px] font-mono text-slate-500">{dom.client_email}</div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="inline-flex items-center gap-1 text-blue-700 font-semibold">
                        <Server className="w-3 h-3" />
                        <span>{dom.hosting_plan_name || "Standard Cloud"}</span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-0.5">
                        Renew: <strong>₹{Number(dom.renewal_price || 3500).toLocaleString("en-IN")}</strong>{" "}
                        {Number(dom.tax_percent ?? 18) > 0 ? `+ ${Number(dom.tax_percent ?? 18)}% GST` : "(No GST)"}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3">
                      <div className="font-mono font-bold text-amber-700">
                        {String(dom.expiry_date || "").slice(0, 10)} ({dom.duration_years} Yr)
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Alerts:{" "}
                        {[
                          dom.reminder_7d !== 0 ? "7d" : null,
                          dom.reminder_2d !== 0 ? "2d" : null,
                          dom.reminder_1d !== 0 ? "1d" : null,
                          dom.reminder_0d !== 0 ? "0d" : null,
                        ]
                          .filter(Boolean)
                          .join(", ") || "Off"}
                      </div>
                    </td>
                    <td className="py-3.5 pr-3 font-mono text-slate-700">
                      {dom.quotation_number || "Q-XWS-101"}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(dom)}
                          className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Edit Domain & Reminders"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSendManualEmail(dom)}
                          className="px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Send Expiry Reminder Email"
                        >
                          <Mail className="w-3 h-3" />
                          <span>Send Email</span>
                        </button>
                        <Link
                          href={`/domain-renewal/${dom.id}`}
                          className="px-2 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold inline-flex items-center gap-1"
                          title="Open Domain Renewal Page"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Renew</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => openAdminPayModal(dom)}
                          className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Record Renewal Payment"
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>Payment</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openReceiptsModal(dom)}
                          className="px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="View Renewal Receipts"
                        >
                          <Receipt className="w-3 h-3" />
                          <span>View Receipt</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEmailHistory(dom)}
                          className="px-2 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Email History"
                        >
                          <History className="w-3 h-3" />
                          <span>Email History</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewQuotation(dom)}
                          className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="View Quotation"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Quote</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteDomain(dom.id)}
                          className="p-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Renewal History & Reports Sub-Tab */
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 text-xs">
            <input
              type="text"
              value={fClient}
              onChange={(e) => setFClient(e.target.value)}
              placeholder="Filter Client..."
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            />
            <input
              type="text"
              value={fDomain}
              onChange={(e) => setFDomain(e.target.value)}
              placeholder="Filter Domain..."
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            />
            <select
              value={fPayStatus}
              onChange={(e) => setFPayStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            >
              <option value="">All Payment Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
            <select
              value={fDuration}
              onChange={(e) => setFDuration(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            >
              <option value="">All Periods</option>
              <option value="1">1 Year</option>
              <option value="2">2 Years</option>
            </select>
            <input
              type="date"
              value={fDateFrom}
              onChange={(e) => setFDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            />
            <input
              type="date"
              value={fDateTo}
              onChange={(e) => setFDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-900"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2.5 pr-3">Domain &amp; Client</th>
                  <th className="py-2.5 pr-3">Previous &rarr; New Expiry</th>
                  <th className="py-2.5 pr-3">Duration / Amount</th>
                  <th className="py-2.5 pr-3">Payment &amp; Txn</th>
                  <th className="py-2.5 pr-3">Invoice / Receipt</th>
                  <th className="py-2.5 pr-3">Status &amp; Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {historyRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      No renewal history records match your filters.
                    </td>
                  </tr>
                ) : (
                  historyRows.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 pr-3">
                        <div className="font-bold text-slate-900">{r.domain_name}</div>
                        <div className="text-[11px] text-slate-500">{r.client_name}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px]">
                        {String(r.previous_expiry_date).slice(0, 10)} &rarr;{" "}
                        <span className="font-bold text-emerald-700">{String(r.new_expiry_date).slice(0, 10)}</span>
                      </td>
                      <td className="py-3 pr-3">
                        <div className="font-bold">{r.duration_years} Year(s)</div>
                        <div className="text-[11px] text-slate-600">₹{Number(r.total_amount).toLocaleString("en-IN")}</div>
                      </td>
                      <td className="py-3 pr-3 text-[11px]">
                        <div>{r.payment_type || "—"}</div>
                        <div className="font-mono text-slate-500">{r.transaction_number || "—"}</div>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px]">
                        <div>{r.invoice_number}</div>
                        <div className="text-indigo-700">{r.receipt_number || "—"}</div>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            r.payment_status === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {r.payment_status}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Email: {r.confirmation_email_sent ? "Sent" : "Not sent"}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Domain & Reminder Settings Modal */}
      {editDom && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full p-5 sm:p-6 shadow-2xl space-y-4 text-xs my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">Edit Domain, Renewal &amp; Email Reminders</h4>
              <button type="button" onClick={() => setEditDom(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Domain Name *</label>
                <input type="text" required value={eDomainName} onChange={(e) => setEDomainName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Name *</label>
                <input type="text" required value={eClientName} onChange={(e) => setEClientName(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Email *</label>
                <input type="email" required value={eClientEmail} onChange={(e) => setEClientEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Client Phone</label>
                <input type="text" value={eClientPhone} onChange={(e) => setEClientPhone(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Quotation Amount (₹)</label>
                <input type="number" value={eQuoteAmt} onChange={(e) => setEQuoteAmt(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Annual Renewal Price (₹)</label>
                <input type="number" value={eRenewPrice} onChange={(e) => setERenewPrice(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">GST Applicable?</label>
                <select
                  value={eTaxPct > 0 ? "yes" : "no"}
                  onChange={(e) => setETaxPct(e.target.value === "yes" ? 18 : 0)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="yes">Yes — Add GST</option>
                  <option value="no">No — 0% (No GST)</option>
                </select>
              </div>
              {eTaxPct > 0 && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tax / GST (%)</label>
                  <input type="number" value={eTaxPct} onChange={(e) => setETaxPct(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Expiry Date *</label>
                <input type="date" required value={eExpiryDate} onChange={(e) => setEExpiryDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Domain Status</label>
                <select value={eStatus} onChange={(e) => setEStatus(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Expired Renewal Calculation</label>
                <select value={ePolicy} onChange={(e) => setEPolicy(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900">
                  <option value="from_expiry">From Existing Expiry Date</option>
                  <option value="from_today">From Renewal Date (If Expired)</option>
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <label className="flex items-center gap-2 font-extrabold text-slate-900 cursor-pointer">
                <input type="checkbox" checked={eRemEnabled} onChange={(e) => setERemEnabled(e.target.checked)} />
                <span>Automatic Domain Expiry Email Reminders Enabled</span>
              </label>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={eRem7} onChange={(e) => setERem7(e.target.checked)} />
                  <span>7 Days Before Expiry</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={eRem2} onChange={(e) => setERem2(e.target.checked)} />
                  <span>2 Days Before Expiry</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={eRem1} onChange={(e) => setERem1(e.target.checked)} />
                  <span>1 Day Before Expiry</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={eRem0} onChange={(e) => setERem0(e.target.checked)} />
                  <span>On Expiry Date</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditDom(null)} className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-50">
                {busy ? "Updating..." : "Update / Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Email History Modal */}
      {emailModalDom && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full p-6 shadow-2xl space-y-4 text-xs my-auto flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Email History — {emailModalDom.domain_name}
              </h4>
              <button type="button" onClick={() => setEmailModalDom(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2">
              {emailLogs.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No reminder or payment emails logged yet.</p>
              ) : (
                emailLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-bold text-slate-900">{log.subject}</div>
                      <div className="text-[11px] text-slate-500">
                        To: {log.client_email} &bull; Type: {log.reminder_type} &bull;{" "}
                        {new Date(log.sent_at).toLocaleString("en-IN")}
                      </div>
                      {log.error_message && <div className="text-[11px] text-rose-600 mt-0.5">{log.error_message}</div>}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          log.status === "sent" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {log.status}
                      </span>
                      {log.status === "failed" && (
                        <button
                          type="button"
                          onClick={async () => {
                            const r = await fetch("/api/domains/renewals", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "retry_email", actorId, actorName, emailLogId: log.id }),
                            });
                            const d = await r.json();
                            onNotify(d.message);
                            openEmailHistory(emailModalDom);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold"
                        >
                          Retry
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Receipt Modal */}
      {receiptModalDom && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-4xl w-full p-6 shadow-2xl space-y-4 text-xs my-auto flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">
                Renewal Invoices &amp; Receipts — {receiptModalDom.domain_name}
              </h4>
              <button type="button" onClick={() => setReceiptModalDom(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3">
              {domainRenewals.length === 0 ? (
                <p className="text-center text-slate-500 py-8">
                  No renewal invoices or receipts yet. Click Renew or Payment to generate one.
                </p>
              ) : (
                domainRenewals.map((r) => (
                  <div key={r.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-extrabold text-slate-900">
                        {r.invoice_number} {r.receipt_number ? `• ${r.receipt_number}` : ""}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          r.payment_status === "paid" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {r.payment_status}
                      </span>
                    </div>
                    <div>
                      Duration: <strong>{r.duration_years} Year(s)</strong> &bull; Expiry:{" "}
                      {String(r.previous_expiry_date).slice(0, 10)} &rarr; {String(r.new_expiry_date).slice(0, 10)}
                    </div>
                    <div>
                      Amount: <strong>₹{Number(r.total_amount).toLocaleString("en-IN")}</strong>{" "}
                      {r.payment_type ? `via ${r.payment_type}` : ""}{" "}
                      {r.transaction_number ? `(Txn: ${r.transaction_number})` : ""}
                    </div>
                    <div className="pt-1">
                      <Link
                        href={`/domain-renewal/${receiptModalDom.id}`}
                        className="inline-flex items-center gap-1 text-indigo-700 font-bold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Open Printable Invoice / Receipt Page</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Admin Direct Payment Modal */}
      {payDom && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (payType !== "Cash" && !payTxn.trim()) {
                onNotify("Confirmation / Transaction Number is required for non-cash payments.");
                return;
              }
              setPayConfirmOpen(true);
            }}
            className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-6 shadow-2xl space-y-4 text-xs my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">Domain Renewal Payment</h4>
              <button type="button" onClick={() => setPayDom(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div>Client: <strong>{payDom.client_name}</strong></div>
              <div>Domain: <strong>{payDom.domain_name}</strong></div>
              <div>Hosting Plan: <strong>{payDom.hosting_plan_name || "Standard Plan"}</strong> (₹{Number(payDom.hosting_plan_price || 14999).toLocaleString("en-IN")}/yr)</div>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Hosting &amp; Domain Plan Scope</label>
              <select
                value={payScope}
                onChange={(e) => {
                  const sc = e.target.value as "domain" | "hosting" | "both";
                  setPayScope(sc);
                  setPayAmount(computeAdminPayAmount(payDom, sc, payDuration));
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                <option value="domain">Domain Only (₹{Number(payDom.renewal_price || 3500).toLocaleString("en-IN")}/yr)</option>
                <option value="hosting">Hosting Plan Only (₹{Number(payDom.hosting_plan_price || 14999).toLocaleString("en-IN")}/yr)</option>
                <option value="both">Domain + Hosting Plan (₹{(Number(payDom.renewal_price || 3500) + Number(payDom.hosting_plan_price || 14999)).toLocaleString("en-IN")}/yr)</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Renewal Duration</label>
              <select
                value={payDuration}
                onChange={(e) => {
                  const yr = Number(e.target.value) === 2 ? 2 : 1;
                  setPayDuration(yr);
                  setPayAmount(computeAdminPayAmount(payDom, payScope, yr));
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
              >
                <option value={1}>Renew for 1 Year</option>
                <option value={2}>Renew for 2 Years</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Amount (₹) *</label>
              <input type="number" step="0.01" required value={payAmount} onChange={(e) => setPayAmount(Number(e.target.value))} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Date *</label>
              <input type="date" required value={payDate} onChange={(e) => setPayDate(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Type *</label>
              <select value={payType} onChange={(e) => setPayType(e.target.value as any)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900">
                {PAYMENT_TYPES.map((pt) => (
                  <option key={pt} value={pt}>{pt}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Confirmation / Transaction Number {payType === "Cash" ? "(Optional for Cash)" : "*"}
              </label>
              <input type="text" required={payType !== "Cash"} value={payTxn} onChange={(e) => setPayTxn(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Payment Notes</label>
              <textarea rows={2} value={payNotes} onChange={(e) => setPayNotes(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setPayDom(null)} className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
                Continue to Confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Payment Confirmation Popup */}
      {payConfirmOpen && payDom && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs">
            <h4 className="text-base font-extrabold text-slate-900">Confirm Payment Submission</h4>
            <p className="text-slate-600">
              Confirm payment of <strong>₹{payAmount.toLocaleString("en-IN")}</strong> via <strong>{payType}</strong> for{" "}
              <strong>{payDom.domain_name}</strong> ({payDuration} Year)? This will extend the expiry date and send confirmation emails.
            </p>
            <div className="flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => setPayConfirmOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700">
                Cancel
              </button>
              <button type="button" disabled={busy} onClick={handleConfirmAdminPayment} className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-50">
                {busy ? "Confirming..." : "Yes, Confirm Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
