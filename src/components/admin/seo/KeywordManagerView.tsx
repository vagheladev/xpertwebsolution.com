"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  Trash2,
  Tag,
  Star,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Globe,
  Download,
} from "lucide-react";
import { SeoKeywordRecord } from "@/types/seo";

export function KeywordManagerView() {
  const [keywords, setKeywords] = useState<SeoKeywordRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchFilter, setSearchFilter] = useState("");
  const [intentFilter, setIntentFilter] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [keyword, setKeyword] = useState("");
  const [searchIntent, setSearchIntent] = useState<"commercial" | "transactional" | "informational" | "navigational">("commercial");
  const [targetPage, setTargetPage] = useState("/");
  const [priority, setPriority] = useState<number>(3);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadKeywords() {
    setLoading(true);
    try {
      const res = await fetch("/api/seo/keywords");
      const data = await res.json();
      if (data.success && Array.isArray(data.keywords)) {
        setKeywords(data.keywords);
      }
    } catch (err) {
      console.error("Failed to load keywords:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadKeywords();
  }, []);

  async function handleAddKeyword(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/seo/keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword,
          search_intent: searchIntent,
          target_page: targetPage,
          priority: Number(priority),
          notes,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowAddModal(false);
        setKeyword("");
        setNotes("");
        loadKeywords();
      } else {
        alert("Failed to add keyword: " + (data.error || JSON.stringify(data.errors)));
      }
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this target keyword?")) return;
    try {
      await fetch(`/api/seo/keywords?id=${id}`, { method: "DELETE" });
      loadKeywords();
    } catch (err) {
      console.error("Failed to delete keyword:", err);
    }
  }

  function handleExportCsv() {
    const headers = ["ID", "Keyword", "Search Intent", "Target Page", "Priority", "Status", "Notes"];
    const rows = keywords.map((k) => [
      k.id,
      `"${k.keyword.replace(/"/g, '""')}"`,
      k.search_intent,
      `"${k.target_page || "/"}"`,
      k.priority,
      k.status,
      `"${(k.notes || "").replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `xws-seo-keywords-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filtered = keywords.filter((k) => {
    const matchSearch = k.keyword.toLowerCase().includes(searchFilter.toLowerCase());
    const matchIntent = intentFilter === "all" || k.search_intent === intentFilter;
    return matchSearch && matchIntent;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <Search className="w-5 h-5 text-indigo-400" />
            <span>Keyword Strategy & Intent Manager</span>
          </h3>
          <p className="text-xs text-slate-400">
            Track and associate high-intent commercial and transactional search queries with target landing pages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadKeywords()}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all cursor-pointer"
            title="Refresh keywords"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all cursor-pointer"
            title="Export to CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Target Keyword</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/70 border border-slate-800">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Search keywords..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-black placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-semibold">Intent:</span>
          {["all", "commercial", "transactional", "informational"].map((intent) => (
            <button
              key={intent}
              onClick={() => setIntentFilter(intent)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                intentFilter === intent
                  ? "bg-blue-600 text-black"
                  : "bg-slate-950 text-slate-400 hover:text-black border border-slate-800"
              }`}
            >
              {intent}
            </button>
          ))}
        </div>
      </div>

      {/* Keywords Table */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Keyword</th>
                <th className="py-3 px-4">Search Intent</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Target Landing Page</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-500">
                    No keywords found matching filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((k) => (
                  <tr key={k.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 font-bold text-black text-sm">{k.keyword}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[11px] font-semibold uppercase ${
                          k.search_intent === "commercial"
                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                            : k.search_intent === "transactional"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-purple-500/15 text-purple-400 border border-purple-500/30"
                        }`}
                      >
                        {k.search_intent}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-amber-400 flex items-center gap-0.5">
                      {Array.from({ length: k.priority || 1 }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400" />
                      ))}
                    </td>
                    <td className="py-3 px-4 font-mono text-cyan-400">{k.target_page || "/"}</td>
                    <td className="py-3 px-4 text-slate-400">{k.notes || "—"}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDelete(k.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 transition-all cursor-pointer"
                        title="Delete keyword"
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

      {/* Add Keyword Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-black">Add Target Keyword</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-black font-bold">
                ×
              </button>
            </div>

            <form onSubmit={handleAddKeyword} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Keyword Phrase *</label>
                <input
                  type="text"
                  required
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="e.g. Agentic AI Development Company"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Search Intent</label>
                  <select
                    value={searchIntent}
                    onChange={(e: any) => setSearchIntent(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-blue-500"
                  >
                    <option value="commercial">Commercial</option>
                    <option value="transactional">Transactional</option>
                    <option value="informational">Informational</option>
                    <option value="navigational">Navigational</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Priority (1 to 5)</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-blue-500"
                  >
                    <option value={5}>5 — Critical / Primary</option>
                    <option value={4}>4 — High Commercial</option>
                    <option value={3}>3 — Medium</option>
                    <option value={2}>2 — Secondary</option>
                    <option value={1}>1 — Long-Tail</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Target Landing Page Path</label>
                <input
                  type="text"
                  value={targetPage}
                  onChange={(e) => setTargetPage(e.target.value)}
                  placeholder="/services/agentic-ai"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Notes / Strategy</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Primary organic focus for Q1"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-semibold shadow-md shadow-blue-500/20"
                >
                  {submitting ? "Saving..." : "Add Keyword"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
