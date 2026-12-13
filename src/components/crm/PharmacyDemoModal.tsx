"use client";

import React, { useState } from "react";
import { X, CheckCircle2, RefreshCw, MessageSquare, ShieldCheck, Sparkles } from "lucide-react";
import { trackConversion } from "@/lib/seo-conversion-tracker";

interface PharmacyDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PharmacyDemoModal({ isOpen, onClose }: PharmacyDemoModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [branchCount, setBranchCount] = useState("1 - 3 Branches");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/leads/quick-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "pharmacy_demo",
          name,
          email,
          phone,
          company,
          branchCount,
          notes,
          landingPage: typeof window !== "undefined" ? window.location.pathname : "/products/pharmacy-erp",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit demo request.");
      }

      trackConversion("demo_request", {
        product: "Pharmacy ERP",
        branchCount,
      });

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "An error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#090E1A] border border-blue-500/30 shadow-2xl p-6 sm:p-8 overflow-hidden">
        {/* Glow */}
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {success ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-white">Live Demo Reserved!</h3>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm mx-auto">
              Thank you, <strong>{name}</strong>. Our senior ERP solution architect will contact you on WhatsApp/phone ({phone}) within 2 hours to confirm your screen-share time slot.
            </p>
            <div className="pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-500/10 border border-blue-500/30 text-blue-400 uppercase tracking-wider">
                Live Interactive Screen-Share
              </span>
              <h3 className="text-2xl font-extrabold text-white">
                Book Pharmacy ERP Demo
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tour our multi-branch inventory, Schedule H/M regulatory locks, and automated GST e-invoicing live with an engineer.
              </p>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Dr. Rajesh Patel"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98250 12345"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. rajesh@patelpharma.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Pharmacy / Company Name
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Patel Medi-Care Pvt Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Retail / Wholesale Branches
              </label>
              <select
                value={branchCount}
                onChange={(e) => setBranchCount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none"
              >
                <option value="1 Branch (Single Store)">1 Branch (Single Store)</option>
                <option value="2 - 5 Branches">2 - 5 Branches (Chain)</option>
                <option value="6 - 15 Branches">6 - 15 Branches (Regional Distribution)</option>
                <option value="15+ Branches">15+ Branches (Enterprise Wholesale)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Specific Modules Needed (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Batch expiry warnings, barcode scanning, tally export..."
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-xs focus:border-blue-500 focus:outline-none resize-none"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Confidential &bull; Zero spam
              </span>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Reserving...
                  </>
                ) : (
                  <>Schedule Live Demo &rarr;</>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
