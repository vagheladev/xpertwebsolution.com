"use client";

import React, { useState, useEffect } from "react";
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Check,
  CheckCircle2,
  Sparkles,
  Server,
  Cpu,
  ShieldCheck,
  RefreshCw,
  X,
  AlertCircle,
  Clock,
  Layers,
} from "lucide-react";
import { ServicePackage, PackageBillingCycle } from "@/types/revenue";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";

export function PackagesManagerView() {
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<ServicePackage | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    package_id: "",
    name: "",
    category: "hosting",
    tagline: "",
    price: 12999,
    original_price: 15999,
    currency: "INR",
    billing_cycle: "annual" as PackageBillingCycle,
    badge: "",
    popular: false,
    features: [""],
    display_order: 1,
    is_active: true,
  });

  const fetchPackages = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/revenue/packages");
      const data = await res.json();
      if (data.success) {
        setPackages(data.packages || []);
      }
    } catch (err) {
      console.error("Error fetching packages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPackages();
  }, []);

  const openCreateModal = () => {
    setEditingPkg(null);
    setFormData({
      package_id: `pkg-${Date.now().toString().slice(-6)}`,
      name: "",
      category: "hosting",
      tagline: "",
      price: 12999,
      original_price: 15999,
      currency: "INR",
      billing_cycle: "annual",
      badge: "",
      popular: false,
      features: [
        "High-Speed NVMe Storage",
        "Free SSL Certificate",
        "Business Email Inboxes",
        "Automated Backups",
        "99.9% Uptime Guarantee",
        "Direct WhatsApp Support",
      ],
      display_order: packages.length + 1,
      is_active: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (pkg: ServicePackage) => {
    setEditingPkg(pkg);
    setFormData({
      package_id: pkg.package_id,
      name: pkg.name,
      category: pkg.category,
      tagline: pkg.tagline || "",
      price: pkg.price,
      original_price: pkg.original_price || 0,
      currency: pkg.currency || "INR",
      billing_cycle: pkg.billing_cycle,
      badge: pkg.badge || "",
      popular: pkg.popular,
      features: pkg.features && pkg.features.length > 0 ? [...pkg.features] : [""],
      display_order: pkg.display_order,
      is_active: pkg.is_active,
    });
    setModalOpen(true);
  };

  const handleFeatureChange = (index: number, val: string) => {
    const updated = [...formData.features];
    updated[index] = val;
    setFormData({ ...formData, features: updated });
  };

  const addFeatureInput = () => {
    setFormData({ ...formData, features: [...formData.features, ""] });
  };

  const removeFeatureInput = (index: number) => {
    const updated = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: updated.length ? updated : [""] });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price) {
      alert("Name and Price are required.");
      return;
    }

    try {
      setSaving(true);
      const cleanFeatures = formData.features.map((f) => f.trim()).filter(Boolean);

      const payload = {
        ...formData,
        features: cleanFeatures,
        price: Number(formData.price),
        original_price: formData.original_price ? Number(formData.original_price) : null,
      };

      let res;
      if (editingPkg) {
        res = await fetch(`/api/revenue/packages/${editingPkg.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch("/api/revenue/packages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      const data = await res.json();
      if (data.success) {
        setStatusMessage({
          type: "success",
          text: editingPkg ? "Package updated successfully" : "New package created successfully",
        });
        setModalOpen(false);
        fetchPackages();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || "Save failed");
      }
    } catch (err: any) {
      alert(err.message || "Failed to save package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pkg: ServicePackage) => {
    if (!confirm(`Are you sure you want to delete package "${pkg.name}"?`)) return;
    try {
      const res = await fetch(`/api/revenue/packages/${pkg.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setStatusMessage({ type: "success", text: `Package ${pkg.name} deleted.` });
        fetchPackages();
        setTimeout(() => setStatusMessage(null), 3000);
      }
    } catch (err) {
      alert("Failed to delete package.");
    }
  };

  const filtered = packages.filter((p) => {
    if (filterCategory === "all") return true;
    return p.category === filterCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <Package className="w-5 h-5 text-cyan-400" />
            Productized Packages & Pricing Catalog
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage annual hosting plans, recurring AMC packages, and fixed-scope AI solutions displayed on the public pricing page.
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={fetchPackages}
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
            Add Package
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

      {/* Filter Category Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {[
          { id: "all", label: "All Packages", count: packages.length },
          { id: "hosting", label: "Web & Cloud Hosting", count: packages.filter((p) => p.category === "hosting").length },
          { id: "ai_services", label: "Agentic AI & RAG", count: packages.filter((p) => p.category === "ai_services").length },
          { id: "amc", label: "AMC & DevOps Maintenance", count: packages.filter((p) => p.category === "amc").length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterCategory(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
              filterCategory === tab.id
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <span>{tab.label}</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Packages Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
          <p className="text-sm">Loading packages catalog...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-12 text-center text-slate-400 bg-slate-900/40 rounded-xl border border-slate-800 p-8">
          <p className="text-sm">No packages found for this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((pkg) => {
            const discountPercent =
              pkg.original_price && pkg.original_price > pkg.price
                ? Math.round(((pkg.original_price - pkg.price) / pkg.original_price) * 100)
                : null;

            return (
              <div
                key={pkg.id}
                className={`relative rounded-xl border flex flex-col justify-between transition-all ${
                  pkg.popular
                    ? "bg-slate-900/90 border-cyan-500/50 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/40"
                    : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
                } p-6`}
              >
                {/* Badges */}
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-wider ${
                      pkg.popular
                        ? "bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30"
                        : pkg.badge
                        ? "bg-blue-500/20 text-blue-300 border border-blue-500/30"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {pkg.badge || pkg.category}
                  </span>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded ${
                      pkg.is_active
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                    }`}
                  >
                    {pkg.is_active ? "Live / Active" : "Disabled"}
                  </span>
                </div>

                {/* Title & Tagline */}
                <div>
                  <h3 className="text-lg font-bold text-black flex items-center gap-1.5">
                    {pkg.category === "hosting" && <Server className="w-4 h-4 text-cyan-400" />}
                    {pkg.category === "ai_services" && <Cpu className="w-4 h-4 text-violet-400" />}
                    {pkg.category === "amc" && <ShieldCheck className="w-4 h-4 text-blue-400" />}
                    {pkg.name}
                  </h3>
                  {pkg.tagline && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {pkg.tagline}
                    </p>
                  )}
                </div>

                {/* Price Display */}
                <div className="mt-4 pt-4 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-black tracking-tight">
                      {formatCurrencyINR(pkg.price)}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      /{pkg.billing_cycle === "one_time" ? "one-time" : pkg.billing_cycle === "monthly" ? "mo" : "year"}
                    </span>
                  </div>

                  {pkg.original_price && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500 line-through">
                        {formatCurrencyINR(pkg.original_price)}
                      </span>
                      {discountPercent && (
                        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20">
                          Save {discountPercent}%
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Features List */}
                <div className="mt-4 flex-1">
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
                    Included Features ({pkg.features?.length || 0}):
                  </p>
                  <ul className="space-y-1.5">
                    {(pkg.features || []).slice(0, 6).map((feat, i) => (
                      <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                    {(pkg.features?.length || 0) > 6 && (
                      <li className="text-[11px] text-cyan-400 pt-1">
                        + {pkg.features.length - 6} more features included
                      </li>
                    )}
                  </ul>
                </div>

                {/* Card Actions */}
                <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-500 font-mono">
                    ID: {pkg.package_id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => openEditModal(pkg)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black transition-colors"
                      title="Edit Package"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(pkg)}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="Delete Package"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Package className="w-4 h-4 text-cyan-400" />
                {editingPkg ? `Edit Package: ${editingPkg.name}` : "Create New Productized Package"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-black p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Package Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Standard Hosting Plan"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Unique Package ID / Slug *</label>
                  <input
                    type="text"
                    required
                    value={formData.package_id}
                    onChange={(e) => setFormData({ ...formData, package_id: e.target.value })}
                    placeholder="e.g. hosting-standard"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value="hosting">Hosting</option>
                    <option value="ai_services">AI Services</option>
                    <option value="amc">AMC & DevOps</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Selling Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Original / Strikethrough Price (₹)</label>
                  <input
                    type="number"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Billing Cycle</label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value as PackageBillingCycle })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  >
                    <option value="annual">Annual (1 Year)</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="one_time">One-Time Deliverable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Badge Text</label>
                  <input
                    type="text"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    placeholder="e.g. Most Popular, Starter"
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: Number(e.target.value) })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Tagline / Short Summary</label>
                <input
                  type="text"
                  value={formData.tagline}
                  onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                  placeholder="e.g. Best suited for high-traffic corporate portals requiring 99.95% SLA"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-black focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 py-2 border-y border-slate-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.popular}
                    onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-300 font-medium">Highlight as Most Popular</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-xs text-slate-300 font-medium">Active (Visible Publicly)</span>
                </label>
              </div>

              {/* Features List Inputs */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-medium text-slate-300">Feature Bullet Points</label>
                  <button
                    type="button"
                    onClick={addFeatureInput}
                    className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Line
                  </button>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {formData.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-mono w-4">{idx + 1}.</span>
                      <input
                        type="text"
                        value={feat}
                        onChange={(e) => handleFeatureChange(idx, e.target.value)}
                        placeholder="Feature description (e.g. 50 GB NVMe Storage)"
                        className="flex-1 bg-slate-800 border border-slate-700 rounded px-2.5 py-1.5 text-xs text-black focus:outline-none focus:border-cyan-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeFeatureInput(idx)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-black text-xs font-medium shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingPkg ? "Update Package" : "Create Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
