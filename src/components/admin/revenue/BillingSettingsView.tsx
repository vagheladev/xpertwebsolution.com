"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Save,
  CheckCircle2,
  AlertCircle,
  Landmark,
  FileText,
  Mail,
  Phone,
  Percent,
  RefreshCw,
} from "lucide-react";
import { BillingSettings } from "@/types/revenue";

export function BillingSettingsView() {
  const [settings, setSettings] = useState<BillingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/revenue/settings");
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    try {
      setSaving(true);
      const res = await fetch("/api/revenue/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: "Billing & bank details saved successfully!" });
        if (data.settings) setSettings(data.settings);
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Failed to update settings");
      }
    } catch (err: any) {
      alert(err.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
        <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
        <p className="text-sm">Loading billing settings...</p>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-8 text-center text-slate-400">
        Unable to load billing settings. Please refresh.
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cyan-400" />
            Billing, Bank & Invoice Configuration
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure official Punjab National Bank settlement credentials, GST rates, and standard legal terms for invoices and renewal notices.
          </p>
        </div>

        <button
          onClick={fetchSettings}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Reload"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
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

      <form onSubmit={handleSave} className="space-y-6">
        {/* Company Identity */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-black flex items-center gap-2 border-b border-slate-800 pb-2">
            <Building2 className="w-4 h-4 text-cyan-400" />
            Company Header Information (Invoices & Proformas)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Legal Name</label>
              <input
                type="text"
                required
                value={settings.company_name}
                onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Official Billing Email</label>
              <input
                type="email"
                required
                value={settings.company_email}
                onChange={(e) => setSettings({ ...settings, company_email: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Billing Helpline Phone</label>
              <input
                type="text"
                required
                value={settings.company_phone}
                onChange={(e) => setSettings({ ...settings, company_phone: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">GSTIN (Optional)</label>
              <input
                type="text"
                value={settings.company_gstin || ""}
                onChange={(e) => setSettings({ ...settings, company_gstin: e.target.value || null })}
                placeholder="24AAAAA0000A1Z5"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">PAN Card Number</label>
              <input
                type="text"
                value={settings.company_pan || ""}
                onChange={(e) => setSettings({ ...settings, company_pan: e.target.value || null })}
                placeholder="AAAAA0000A"
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Registered Office Address</label>
            <textarea
              rows={2}
              required
              value={settings.company_address}
              onChange={(e) => setSettings({ ...settings, company_address: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Bank & Settlement Details */}
        <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-black flex items-center gap-2 border-b border-slate-800 pb-2">
            <Landmark className="w-4 h-4 text-cyan-400" />
            Official Settlement Bank Account (Punjab National Bank)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Bank Name</label>
              <input
                type="text"
                required
                value={settings.bank_name}
                onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Account Holder Name</label>
              <input
                type="text"
                required
                value={settings.bank_account_name}
                onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Account Number</label>
              <input
                type="text"
                required
                value={settings.bank_account_no}
                onChange={(e) => setSettings({ ...settings, bank_account_no: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">IFSC Code</label>
              <input
                type="text"
                required
                value={settings.bank_ifsc}
                onChange={(e) => setSettings({ ...settings, bank_ifsc: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Bank Branch</label>
              <input
                type="text"
                required
                value={settings.bank_branch}
                onChange={(e) => setSettings({ ...settings, bank_branch: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Official UPI ID for QR & Direct Pay</label>
            <input
              type="text"
              value={settings.bank_upi_id || ""}
              onChange={(e) => setSettings({ ...settings, bank_upi_id: e.target.value || null })}
              placeholder="8488899089@upi"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500 font-mono"
            />
          </div>
        </div>

        {/* GST & Terms */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-black flex items-center gap-2 border-b border-slate-800 pb-2">
            <Percent className="w-4 h-4 text-cyan-400" />
            Taxation & Standard Invoicing Terms
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Default GST Rate (%)</label>
              <input
                type="number"
                step="0.01"
                value={settings.default_gst_percent}
                onChange={(e) => setSettings({ ...settings, default_gst_percent: Number(e.target.value) })}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.enable_gst_by_default}
                  onChange={(e) => setSettings({ ...settings, enable_gst_by_default: e.target.checked })}
                  className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                />
                <span className="text-xs text-slate-300 font-medium">Apply 18% GST by default on new Invoices</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Standard Terms & Conditions (Appended to Invoices)</label>
            <textarea
              rows={4}
              value={settings.default_terms}
              onChange={(e) => setSettings({ ...settings, default_terms: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-black focus:outline-none focus:border-cyan-500 leading-relaxed font-mono"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black rounded-lg font-semibold text-xs shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? "Saving Changes..." : "Save Billing Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
