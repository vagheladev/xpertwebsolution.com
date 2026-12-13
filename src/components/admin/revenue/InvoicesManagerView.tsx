"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Search,
  RefreshCw,
  Eye,
  Mail,
  RotateCw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  DollarSign,
  Download,
  Calendar,
  X,
  AlertCircle,
  Building2,
  Check,
  Send,
  Loader2,
  MessageCircle,
} from "lucide-react";
import {
  Invoice,
  InvoiceItem,
  InvoiceType,
  ClientSubscription,
  BillingSettings,
} from "@/types/revenue";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";
import { InvoiceModal } from "./InvoiceModal";

export function InvoicesManagerView() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [subscriptions, setSubscriptions] = useState<ClientSubscription[]>([]);
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [emailingId, setEmailingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // New Invoice Form State
  const [formData, setFormData] = useState({
    invoice_type: "proforma" as InvoiceType,
    client_name: "",
    client_company: "",
    client_email: "",
    client_phone: "",
    client_address: "",
    client_gstin: "",
    subscription_id: 0,
    issue_date: new Date().toISOString().slice(0, 10),
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    gst_rate: 18.00,
    currency: "INR",
    payment_status: "unpaid",
    notes: "Thank you for your business. Please ensure payment within 7 days.",
    items: [
      {
        description: "Standard Web Hosting & Infrastructure (1 Year)",
        period: "1 Year",
        quantity: 1,
        unit_price: 14999,
        amount: 14999,
      },
    ],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [invRes, subRes, setRes] = await Promise.all([
        fetch(`/api/revenue/invoices?type=${typeFilter}&payment_status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`),
        fetch("/api/revenue/subscriptions"),
        fetch("/api/revenue/settings"),
      ]);

      const [invData, subData, setData] = await Promise.all([
        invRes.json(),
        subRes.json(),
        setRes.json(),
      ]);

      if (invData.success) {
        setInvoices(invData.invoices || []);
      }
      if (subData.success) {
        setSubscriptions(subData.subscriptions || []);
      }
      if (setData.success) {
        setSettings(setData.settings || null);
      }
    } catch (err) {
      console.error("Failed to fetch invoices:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [typeFilter, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const openCreateModal = () => {
    const today = new Date().toISOString().slice(0, 10);
    const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    setFormData({
      invoice_type: "proforma",
      client_name: "",
      client_company: "",
      client_email: "",
      client_phone: "",
      client_address: "",
      client_gstin: "",
      subscription_id: 0,
      issue_date: today,
      due_date: dueDate,
      gst_rate: 18.00,
      currency: "INR",
      payment_status: "unpaid",
      notes: "Services provisioned upon realization of payment into Punjab National Bank.",
      items: [
        {
          description: "NVMe Web Hosting & Enterprise Cloud DNS",
          period: "1 Year",
          quantity: 1,
          unit_price: 14999,
          amount: 14999,
        },
      ],
    });
    setCreateModalOpen(true);
  };

  const handleSubscriptionSelect = (subId: number) => {
    const found = subscriptions.find((s) => s.id === subId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        subscription_id: found.id,
        client_name: found.client_name,
        client_company: found.company_name || "",
        client_email: found.client_email,
        client_phone: found.client_phone,
        items: [
          {
            description: `${found.package_name} - ${found.domain_or_url}`,
            period: `1 Year (${found.start_date} to ${found.expiry_date})`,
            quantity: 1,
            unit_price: found.amount,
            amount: found.amount,
          },
        ],
      }));
    }
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...formData.items];
    const item = { ...newItems[index], [field]: value };
    if (field === "quantity" || field === "unit_price") {
      item.amount = Number(item.quantity || 1) * Number(item.unit_price || 0);
    }
    newItems[index] = item;
    setFormData({ ...formData, items: newItems });
  };

  const addItemRow = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          description: "",
          period: "1 Year",
          quantity: 1,
          unit_price: 0,
          amount: 0,
        },
      ],
    });
  };

  const removeItemRow = (index: number) => {
    const updated = formData.items.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      items: updated.length
        ? updated
        : [{ description: "", period: "1 Year", quantity: 1, unit_price: 0, amount: 0 }],
    });
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const gst = Math.round(subtotal * (formData.gst_rate / 100));
    return subtotal + gst;
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name || !formData.client_email) {
      alert("Client Name and Email are required.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/revenue/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: `${formData.invoice_type === "proforma" ? "Proforma" : "Tax"} Invoice created successfully!`,
        });
        setCreateModalOpen(false);
        fetchData();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Failed to create invoice");
      }
    } catch (err: any) {
      alert(err.message || "Failed to create invoice");
    } finally {
      setSaving(false);
    }
  };

  const handleEmailInvoiceQuick = async (invoice: Invoice) => {
    try {
      setEmailingId(invoice.id);
      const res = await fetch(`/api/revenue/invoices/${invoice.id}/send-email`, {
        method: "POST",
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: `Invoice #${invoice.invoice_number} emailed to ${invoice.client_email}!`,
        });
        fetchData();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Failed to send email");
      }
    } catch (err: any) {
      alert(err.message || "Failed to send email");
    } finally {
      setEmailingId(null);
    }
  };

  const handleDelete = async (invoice: Invoice) => {
    if (!confirm(`Delete invoice #${invoice.invoice_number}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/revenue/invoices/${invoice.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Invoice #${invoice.invoice_number} deleted.` });
        fetchData();
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      alert("Failed to delete invoice");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <FileText className="w-5 h-5 text-cyan-400" />
            Proforma & Tax Invoicing Center
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Generate sequential Proforma Invoices (`PI-YYYY-XXXX`) and Tax Invoices (`INV-YYYY-XXXX`) with 1-click payment realization, PDF downloads, and email dispatch.
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={fetchData}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black rounded-lg font-medium text-sm shadow-lg shadow-cyan-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Invoice / Proforma
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-3 rounded-lg flex items-center gap-2 text-sm ${
            statusMessage.type === "success"
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-red-500/10 text-red-400 border border-red-500/30"
          }`}
        >
          {statusMessage.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {[
            { id: "all", label: "All Invoices" },
            { id: "proforma", label: "Proforma Invoices (PI-)" },
            { id: "tax_invoice", label: "Tax Invoices (INV-)" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTypeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                typeFilter === tab.id
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              {tab.label}
            </button>
          ))}

          <span className="text-slate-700">|</span>

          {[
            { id: "all", label: "All Status" },
            { id: "unpaid", label: "Unpaid" },
            { id: "paid", label: "Paid" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                statusFilter === tab.id
                  ? "bg-blue-600/30 text-blue-300 border border-blue-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice # or client..."
            className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-full sm:w-60"
          />
        </form>
      </div>

      {/* Invoices Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Invoice # & Type</th>
                <th className="py-3 px-4">Client & Company</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Total (₹)</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-cyan-400 mb-2" />
                    Loading invoices...
                  </td>
                </tr>
              ) : invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No invoices matching the current filter.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const isProforma = inv.invoice_type === "proforma";
                  const isPaid = inv.payment_status === "paid";

                  return (
                    <tr key={inv.id} className="hover:bg-slate-800/40 transition-colors">
                      {/* Invoice # & Type */}
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-black flex items-center gap-1.5">
                          <span>{inv.invoice_number}</span>
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span
                            className={`text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded ${
                              isProforma
                                ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            }`}
                          >
                            {isProforma ? "Proforma" : "Tax Invoice"}
                          </span>
                          {inv.proforma_ref && (
                            <span className="text-[10px] text-slate-500 font-mono">
                              via {inv.proforma_ref}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Client */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-black">{inv.client_name}</div>
                        {inv.client_company && (
                          <div className="text-[11px] text-slate-400">{inv.client_company}</div>
                        )}
                        <div className="text-[10px] text-slate-500">{inv.client_email}</div>
                      </td>

                      {/* Dates */}
                      <td className="py-3 px-4">
                        <div className="text-slate-200">
                          <strong>Issued:</strong> {inv.issue_date}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          <strong>Due:</strong> {inv.due_date}
                        </div>
                        {inv.email_sent_at && (
                          <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                            <Mail className="w-2.5 h-2.5" />
                            Emailed
                          </div>
                        )}
                      </td>

                      {/* Total Amount */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-black text-sm">
                          {formatCurrencyINR(inv.total_amount)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Subtotal: {formatCurrencyINR(inv.subtotal)} + GST {inv.gst_rate}%
                        </div>
                      </td>

                      {/* Payment Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isPaid
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                              : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isPaid ? "bg-emerald-400" : "bg-amber-400 animate-pulse"
                            }`}
                          />
                          {inv.payment_status.toUpperCase()}
                        </span>
                        {inv.payment_ref && (
                          <div className="text-[10px] text-slate-500 font-mono mt-1">
                            Ref: {inv.payment_ref}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Modal */}
                          <button
                            onClick={() => setSelectedInvoice(inv)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-medium transition-colors"
                            title="View Printable Invoice & PDF"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View / PDF</span>
                          </button>

                          {/* Send to Client */}
                          <button
                            onClick={() => handleEmailInvoiceQuick(inv)}
                            disabled={emailingId === inv.id}
                            className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors"
                            title="Send Invoice to Client"
                          >
                            {emailingId === inv.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <>
                                <Send className="w-3 h-3" />
                                <span>Send to Client</span>
                              </>
                            )}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(inv)}
                            className="p-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3 h-3" />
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

      {/* CREATE INVOICE MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                Generate New Proforma or Tax Invoice
              </h3>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-black p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              {/* Type and Subscription Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Invoice Document Type *</label>
                  <select
                    value={formData.invoice_type}
                    onChange={(e) => setFormData({ ...formData, invoice_type: e.target.value as InvoiceType })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value="proforma">Proforma Invoice (PI-YYYY-XXXX)</option>
                    <option value="tax_invoice">Tax Invoice (INV-YYYY-XXXX)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Prefill From Active Subscription</label>
                  <select
                    value={formData.subscription_id}
                    onChange={(e) => handleSubscriptionSelect(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value={0}>Manual Client Entry</option>
                    {subscriptions.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.client_name} — {s.domain_or_url} ({formatCurrencyINR(s.amount)})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Company / Entity</label>
                  <input
                    type="text"
                    value={formData.client_company}
                    onChange={(e) => setFormData({ ...formData, client_company: e.target.value })}
                    placeholder="e.g. Patel Healthcare Ltd"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Client Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.client_email}
                    onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                    placeholder="client@domain.com"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">WhatsApp / Phone</label>
                  <input
                    type="text"
                    value={formData.client_phone}
                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    placeholder="+91 98250 12345"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={formData.client_gstin}
                    onChange={(e) => setFormData({ ...formData, client_gstin: e.target.value })}
                    placeholder="24AAAAA0000A1Z5"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Issue Date</label>
                  <input
                    type="date"
                    required
                    value={formData.issue_date}
                    onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">GST Rate (%)</label>
                  <select
                    value={formData.gst_rate}
                    onChange={(e) => setFormData({ ...formData, gst_rate: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value={18.00}>18% GST (Standard)</option>
                    <option value={0.00}>0% GST (Exempt / Overseas)</option>
                  </select>
                </div>
              </div>

              {/* Itemized Deliverables */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Itemized Deliverables / Services
                  </label>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Deliverable
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center bg-slate-800/40 p-2 rounded-lg border border-slate-800">
                      <div className="col-span-5">
                        <input
                          type="text"
                          required
                          value={item.description}
                          onChange={(e) => handleItemChange(idx, "description", e.target.value)}
                          placeholder="Deliverable description"
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-black"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          value={item.period}
                          onChange={(e) => handleItemChange(idx, "period", e.target.value)}
                          placeholder="e.g. 1 Year"
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-black"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="number"
                          required
                          value={item.unit_price}
                          onChange={(e) => handleItemChange(idx, "unit_price", Number(e.target.value))}
                          placeholder="Rate ₹"
                          className="w-full bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-xs text-black"
                        />
                      </div>
                      <div className="col-span-1 text-right">
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="text-slate-500 hover:text-rose-400 p-1"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtotal & Total Display */}
                <div className="mt-4 p-3 bg-slate-800/70 rounded-xl border border-slate-700 text-xs flex justify-between items-center">
                  <div className="text-slate-400">
                    Subtotal: <strong className="text-black">{formatCurrencyINR(calculateSubtotal())}</strong> + GST:{" "}
                    <strong className="text-black">{formatCurrencyINR(Math.round(calculateSubtotal() * (formData.gst_rate / 100)))}</strong>
                  </div>
                  <div className="text-sm font-black text-cyan-400">
                    Total: {formatCurrencyINR(calculateTotal())}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Invoice Terms / Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black text-xs font-semibold shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {saving ? "Generating..." : `Create ${formData.invoice_type === "proforma" ? "Proforma" : "Tax Invoice"}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW / PRINT / PDF MODAL */}
      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          settings={settings}
          onClose={() => setSelectedInvoice(null)}
          onConverted={(newTax) => {
            setSelectedInvoice(newTax);
            fetchData();
          }}
        />
      )}
    </div>
  );
}
