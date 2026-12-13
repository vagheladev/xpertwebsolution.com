"use client";

import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  Search,
  RefreshCw,
  ExternalLink,
  MessageCircle,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  TrendingUp,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  Building2,
  Globe,
  Mail,
  Phone,
  RotateCw,
} from "lucide-react";
import {
  ClientSubscription,
  ServicePackage,
  BillingSettings,
  RevenueSummary,
  SubscriptionStatus,
} from "@/types/revenue";
import {
  formatCurrencyINR,
  calculateDaysRemaining,
  getSubscriptionStatusBadge,
  generateClientRenewalWhatsAppLink,
} from "@/lib/revenue-client-utils";

export function SubscriptionsManagerView() {
  const [subscriptions, setSubscriptions] = useState<ClientSubscription[]>([]);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [summary, setSummary] = useState<RevenueSummary>({
    mrr: 0,
    arr: 0,
    active_subscriptions: 0,
    expiring_soon_count: 0,
    expired_count: 0,
    total_subscriptions: 0,
    unpaid_invoices_amount: 0,
    unpaid_invoices_count: 0,
  });

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [renewModalOpen, setRenewModalOpen] = useState(false);
  const [selectedSub, setSelectedSub] = useState<ClientSubscription | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    client_name: "",
    company_name: "",
    client_email: "",
    client_phone: "",
    domain_or_url: "",
    package_id: 0,
    package_name: "Standard Hosting Plan",
    billing_cycle: "annual",
    amount: 14999,
    currency: "INR",
    start_date: new Date().toISOString().slice(0, 10),
    expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    auto_renew: true,
    billing_status: "active" as SubscriptionStatus,
    notes: "",
  });

  // Renew Form State
  const [renewExpiryDate, setRenewExpiryDate] = useState("");
  const [renewAmount, setRenewAmount] = useState<number>(0);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [subsRes, pkgsRes, setRes] = await Promise.all([
        fetch(`/api/revenue/subscriptions?status=${statusFilter}&search=${encodeURIComponent(searchQuery)}`),
        fetch("/api/revenue/packages"),
        fetch("/api/revenue/settings"),
      ]);

      const [subsData, pkgsData, setData] = await Promise.all([
        subsRes.json(),
        pkgsRes.json(),
        setRes.json(),
      ]);

      if (subsData.success) {
        setSubscriptions(subsData.subscriptions || []);
        if (subsData.summary) {
          setSummary(subsData.summary);
        }
      }

      if (pkgsData.success) {
        setPackages(pkgsData.packages || []);
      }

      if (setData.success) {
        setSettings(setData.settings || null);
      }
    } catch (err) {
      console.error("Error fetching subscriptions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const openCreateModal = () => {
    const today = new Date();
    const nextYear = new Date();
    nextYear.setFullYear(today.getFullYear() + 1);

    const defaultPkg = packages[0] || { id: 0, name: "Standard Hosting Plan", price: 14999 };

    setFormData({
      client_name: "",
      company_name: "",
      client_email: "",
      client_phone: "+91 ",
      domain_or_url: "",
      package_id: defaultPkg.id,
      package_name: defaultPkg.name,
      billing_cycle: "annual",
      amount: defaultPkg.price || 14999,
      currency: "INR",
      start_date: today.toISOString().slice(0, 10),
      expiry_date: nextYear.toISOString().slice(0, 10),
      auto_renew: true,
      billing_status: "active",
      notes: "",
    });
    setCreateModalOpen(true);
  };

  const handlePackageSelectChange = (pkgId: number) => {
    const found = packages.find((p) => p.id === pkgId);
    if (found) {
      setFormData((prev) => ({
        ...prev,
        package_id: found.id,
        package_name: found.name,
        amount: found.price,
        billing_cycle: found.billing_cycle,
      }));
    }
  };

  const handleSaveCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name || !formData.domain_or_url || !formData.amount) {
      alert("Client Name, Domain/URL, and Amount are required.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/revenue/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: "Subscription created successfully!" });
        setCreateModalOpen(false);
        fetchData();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Failed to create subscription");
      }
    } catch (err: any) {
      alert(err.message || "Failed to create subscription");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (sub: ClientSubscription) => {
    setSelectedSub(sub);
    setFormData({
      client_name: sub.client_name,
      company_name: sub.company_name || "",
      client_email: sub.client_email,
      client_phone: sub.client_phone,
      domain_or_url: sub.domain_or_url,
      package_id: sub.package_id || 0,
      package_name: sub.package_name,
      billing_cycle: sub.billing_cycle,
      amount: sub.amount,
      currency: sub.currency,
      start_date: sub.start_date,
      expiry_date: sub.expiry_date,
      auto_renew: sub.auto_renew,
      billing_status: sub.billing_status,
      notes: sub.notes || "",
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub) return;

    try {
      setSaving(true);
      const res = await fetch(`/api/revenue/subscriptions/${selectedSub.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: "Subscription updated successfully!" });
        setEditModalOpen(false);
        fetchData();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Failed to update subscription");
      }
    } catch (err: any) {
      alert(err.message || "Failed to update subscription");
    } finally {
      setSaving(false);
    }
  };

  const openRenewModal = (sub: ClientSubscription) => {
    setSelectedSub(sub);
    // Suggest 1 year from current expiry or 1 year from today if already expired
    const currentExpiry = new Date(sub.expiry_date);
    const baseDate = currentExpiry > new Date() ? currentExpiry : new Date();
    const nextYear = new Date(baseDate);
    nextYear.setFullYear(baseDate.getFullYear() + 1);

    setRenewExpiryDate(nextYear.toISOString().slice(0, 10));
    setRenewAmount(sub.amount);
    setRenewModalOpen(true);
  };

  const handleConfirmRenew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSub || !renewExpiryDate) return;

    try {
      setSaving(true);
      const res = await fetch(`/api/revenue/subscriptions/${selectedSub.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "renew",
          new_expiry_date: renewExpiryDate,
          amount: Number(renewAmount),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: `Subscription for ${selectedSub.domain_or_url} renewed until ${renewExpiryDate}!`,
        });
        setRenewModalOpen(false);
        fetchData();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Renewal failed");
      }
    } catch (err: any) {
      alert(err.message || "Renewal failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSub = async (sub: ClientSubscription) => {
    if (!confirm(`Delete subscription for ${sub.domain_or_url}? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/revenue/subscriptions/${sub.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: "Subscription deleted." });
        fetchData();
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      alert("Failed to delete subscription");
    }
  };

  const handleSendWhatsAppReminder = async (sub: ClientSubscription) => {
    const link = generateClientRenewalWhatsAppLink(sub, settings);
    // Log reminder in background
    fetch(`/api/revenue/subscriptions/${sub.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_reminder_sent" }),
    }).catch(console.error);

    // Open WhatsApp Web
    window.open(link, "_blank");
  };

  return (
    <div className="space-y-6">
      {/* KPI Revenue Analytics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* MRR */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Monthly Recurring (MRR)</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-black tracking-tight">
              {formatCurrencyINR(summary.mrr)}
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">Calculated from live subscriptions</p>
          </div>
        </div>

        {/* ARR */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Annual Recurring (ARR)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-emerald-400 tracking-tight">
              {formatCurrencyINR(summary.arr)}
            </span>
            <p className="text-[11px] text-slate-500 mt-0.5">Annualized recurring run rate</p>
          </div>
        </div>

        {/* Active Subscriptions */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Active Subscriptions</span>
            <CheckCircle2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-black">
              {summary.active_subscriptions}
            </span>
            <span className="text-xs text-slate-400 ml-1.5">/ {summary.total_subscriptions} total</span>
            <p className="text-[11px] text-slate-500 mt-0.5">Domains & AMC services live</p>
          </div>
        </div>

        {/* Expiring in 30 Days */}
        <div className="bg-slate-900/90 border border-amber-500/30 rounded-xl p-4 shadow-lg bg-amber-500/[0.03] flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-medium">Expiring Soon (30d)</span>
            <AlertTriangle className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-amber-400">
              {summary.expiring_soon_count}
            </span>
            <p className="text-[11px] text-amber-400/80 mt-0.5">Action: WhatsApp reminder due</p>
          </div>
        </div>

        {/* Expired / Grace Period */}
        <div className="bg-slate-900/90 border border-rose-500/30 rounded-xl p-4 shadow-lg bg-rose-500/[0.03] flex flex-col justify-between col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-xs font-medium">Expired / Grace</span>
            <Clock className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-bold text-rose-400">
              {summary.expired_count}
            </span>
            <p className="text-[11px] text-rose-400/80 mt-0.5">Pending renewal payment</p>
          </div>
        </div>
      </div>

      {/* Action Bar & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: "all", label: "All Subscriptions" },
            { id: "active", label: "Active" },
            { id: "expiring_soon", label: "Expiring Soon (30d)" },
            { id: "expired", label: "Expired" },
            { id: "suspended", label: "Suspended" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                statusFilter === tab.id
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search domain or client..."
              className="bg-slate-800 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-cyan-500 w-48 sm:w-60"
            />
          </form>

          <button
            onClick={fetchData}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={async () => {
              try {
                const res = await fetch("/api/revenue/reminders/check");
                const data = await res.json();
                if (data.success) {
                  setStatusMessage({ type: "success", text: data.message });
                  fetchData();
                  setTimeout(() => setStatusMessage(null), 5000);
                } else {
                  alert(data.error || "Failed to run reminder sequence");
                }
              } catch (err: any) {
                alert(err.message || "Error running reminders");
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 rounded-lg text-xs font-medium transition-colors whitespace-nowrap"
            title="Execute Automated T-30, T-7, T-1, T+1, T+7 Sequence"
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Check Renewals</span>
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black rounded-lg font-medium text-xs shadow-lg shadow-cyan-500/20 transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Subscription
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

      {/* Subscriptions Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/50 text-slate-400 uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Client & Domain</th>
                <th className="py-3 px-4">Package / Plan</th>
                <th className="py-3 px-4">Annual / Recurring Amount</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto text-cyan-400 mb-2" />
                    Loading subscriptions...
                  </td>
                </tr>
              ) : subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No subscriptions matching the selected criteria.
                  </td>
                </tr>
              ) : (
                subscriptions.map((sub) => {
                  const daysRemaining = calculateDaysRemaining(sub.expiry_date);
                  const badge = getSubscriptionStatusBadge(sub.billing_status, daysRemaining);

                  return (
                    <tr
                      key={sub.id}
                      className="hover:bg-slate-800/40 transition-colors group"
                    >
                      {/* Client & Domain */}
                      <td className="py-3 px-4">
                        <div className="font-semibold text-black flex items-center gap-1.5">
                          <span>{sub.client_name}</span>
                          {sub.company_name && (
                            <span className="text-[11px] text-slate-400 font-normal">
                              ({sub.company_name})
                            </span>
                          )}
                        </div>
                        <a
                          href={sub.domain_or_url.startsWith("http") ? sub.domain_or_url : `https://${sub.domain_or_url}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px] mt-0.5 hover:underline"
                        >
                          <Globe className="w-3 h-3" />
                          <span>{sub.domain_or_url}</span>
                          <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                        </a>
                      </td>

                      {/* Package / Plan */}
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-200">{sub.package_name}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                          {sub.billing_cycle}
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-black text-sm">
                          {formatCurrencyINR(sub.amount)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {sub.billing_cycle === "monthly" ? "per month" : "per year"}
                        </div>
                      </td>

                      {/* Expiry Date */}
                      <td className="py-3 px-4">
                        <div className="text-slate-200 font-medium flex items-center gap-1.5">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {sub.expiry_date}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5">
                          Started: {sub.start_date}
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${badge.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${badge.dotClass}`} />
                          {badge.label}
                        </span>
                        {sub.reminders_sent_count > 0 && (
                          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                            <MessageCircle className="w-2.5 h-2.5 text-emerald-400" />
                            {sub.reminders_sent_count} reminder(s) sent
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* 1-Click WhatsApp Reminder */}
                          <button
                            onClick={() => handleSendWhatsAppReminder(sub)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-medium transition-all"
                            title="Send Renewal WhatsApp Notice to Client"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </button>

                          {/* 1-Click Renew */}
                          <button
                            onClick={() => openRenewModal(sub)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[11px] font-medium transition-all"
                            title="Renew Subscription (+1 Year)"
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>Renew</span>
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => openEditModal(sub)}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-black transition-colors"
                            title="Edit Subscription"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteSub(sub)}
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

      {/* CREATE SUBSCRIPTION MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-cyan-400" />
                Add Client Asset / Subscription
              </h3>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="text-slate-400 hover:text-black p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCreate} className="p-5 space-y-4 overflow-y-auto flex-1">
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
                  <label className="block text-xs font-medium text-slate-300 mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="e.g. Patel Healthcare Ltd"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Client Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.client_email}
                    onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                    placeholder="client@company.com"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">WhatsApp / Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.client_phone}
                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    placeholder="+91 98250 12345"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Domain or Project URL *</label>
                <input
                  type="text"
                  required
                  value={formData.domain_or_url}
                  onChange={(e) => setFormData({ ...formData, domain_or_url: e.target.value })}
                  placeholder="e.g. patelhealthcare.com"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Linked Package</label>
                  <select
                    value={formData.package_id}
                    onChange={(e) => handlePackageSelectChange(Number(e.target.value))}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value={0}>Custom Plan</option>
                    {packages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({formatCurrencyINR(pkg.price)}/{pkg.billing_cycle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="e.g. Requires dedicated database backup every Sunday"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black text-xs font-medium shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Save Subscription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUBSCRIPTION MODAL */}
      {editModalOpen && selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-cyan-400" />
                Edit Subscription: {selectedSub.domain_or_url}
              </h3>
              <button
                onClick={() => setEditModalOpen(false)}
                className="text-slate-400 hover:text-black p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Client Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Company</label>
                  <input
                    type="text"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Client Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.client_email}
                    onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">WhatsApp / Phone *</label>
                  <input
                    type="text"
                    required
                    value={formData.client_phone}
                    onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Domain or URL *</label>
                  <input
                    type="text"
                    required
                    value={formData.domain_or_url}
                    onChange={(e) => setFormData({ ...formData, domain_or_url: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                  <select
                    value={formData.billing_status}
                    onChange={(e) => setFormData({ ...formData, billing_status: e.target.value as SubscriptionStatus })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value="active">Active</option>
                    <option value="expiring_soon">Expiring Soon</option>
                    <option value="expired">Expired</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Expiry Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.expiry_date}
                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Internal Notes</label>
                <textarea
                  rows={2}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black text-xs font-medium shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {saving ? "Updating..." : "Update Subscription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-CLICK RENEW MODAL */}
      {renewModalOpen && selectedSub && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <RotateCw className="w-4 h-4 text-cyan-400" />
                Renew Subscription: {selectedSub.domain_or_url}
              </h3>
              <button
                onClick={() => setRenewModalOpen(false)}
                className="text-slate-400 hover:text-black p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRenew} className="p-5 space-y-4">
              <p className="text-xs text-slate-300">
                Confirm renewal payment receipt. This will reset reminder counters, set the status back to{" "}
                <span className="text-emerald-400 font-semibold">Active</span>, and advance the service validity.
              </p>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">New Expiry Date *</label>
                <input
                  type="date"
                  required
                  value={renewExpiryDate}
                  onChange={(e) => setRenewExpiryDate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Renewal Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={renewAmount}
                  onChange={(e) => setRenewAmount(Number(e.target.value))}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setRenewModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-black text-xs font-medium shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {saving ? "Renewing..." : "Confirm 1-Year Renewal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
