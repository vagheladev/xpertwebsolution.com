"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { SeoRedirectRecord } from "@/types/seo";

interface RedirectManagerViewProps {
  actorName?: string;
  actorId?: number;
}

export function RedirectManagerView({ actorName, actorId }: RedirectManagerViewProps) {
  const [redirects, setRedirects] = useState<SeoRedirectRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [sourceUrl, setSourceUrl] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [httpStatus, setHttpStatus] = useState<301 | 302>(301);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function loadRedirects() {
    setLoading(true);
    try {
      const res = await fetch("/api/seo/redirects");
      const data = await res.json();
      if (data.success && Array.isArray(data.redirects)) {
        setRedirects(data.redirects);
      }
    } catch (err) {
      console.error("Failed to load redirects:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRedirects();
  }, []);

  async function handleCreateRedirect(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch("/api/seo/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source_url: sourceUrl,
          destination_url: destinationUrl,
          http_status: httpStatus,
          notes,
          adminUserId: actorId,
          adminUserName: actorName || "SEO Admin",
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setSourceUrl("");
        setDestinationUrl("");
        setNotes("");
        loadRedirects();
      } else {
        setFormError(data.error || "Failed to create redirect");
      }
    } catch (err: any) {
      setFormError(err.message || "Request failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this redirect rule?")) return;
    try {
      await fetch(`/api/seo/redirects?id=${id}`, { method: "DELETE" });
      loadRedirects();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Controls */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <span>URL Redirect Manager (301 / 302)</span>
          </h3>
          <p className="text-xs text-slate-400">
            Zero-latency redirect routing with infinite loop protection and hit telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadRedirects()}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
            title="Refresh rules"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Redirect</span>
          </button>
        </div>
      </div>

      {/* Redirects Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-xs text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3.5 px-4">Source URL</th>
                <th className="py-3.5 px-4">Destination URL</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Hits</th>
                <th className="py-3.5 px-4">Notes</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {redirects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500">
                    No active redirect rules found. Add one above to handle legacy URLs or campaign aliases.
                  </td>
                </tr>
              ) : (
                redirects.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-cyan-400 text-xs">{r.source_url}</td>
                    <td className="py-3.5 px-4 font-mono text-emerald-400 text-xs">{r.destination_url}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                          r.http_status === 301
                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                            : "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                        }`}
                      >
                        {r.http_status} {r.http_status === 301 ? "Permanent" : "Temporary"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-black text-xs">{r.hit_count}</td>
                    <td className="py-3.5 px-4 text-xs text-slate-400">{r.notes || "—"}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                        title="Delete redirect"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Redirect Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Create New Redirect Rule</span>
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-black text-lg font-bold"
              >
                ×
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleCreateRedirect} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Source Path <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  placeholder="/old-contact-page"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm font-mono focus:border-blue-500 focus:outline-none"
                />
                <span className="text-[11px] text-slate-500">Must start with a leading slash (/), e.g. /legacy-service</span>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-300">
                  Destination URL <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={destinationUrl}
                  onChange={(e) => setDestinationUrl(e.target.value)}
                  placeholder="/contact"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm font-mono focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">HTTP Status Code</label>
                  <select
                    value={httpStatus}
                    onChange={(e) => setHttpStatus(Number(e.target.value) as 301 | 302)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                  >
                    <option value={301}>301 — Moved Permanently (SEO Recommended)</option>
                    <option value={302}>302 — Found (Temporary Redirect)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Notes / Reason</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="URL rebrand / migrated path"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold shadow-lg shadow-blue-500/25 disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Saving..." : "Create Redirect"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
