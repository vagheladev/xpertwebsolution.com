"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  Save,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Shield,
  Plus,
  Trash2,
} from "lucide-react";
import { SeoRobotsConfig } from "@/types/seo";

export function RobotsTxtManagerView() {
  const [config, setConfig] = useState<SeoRobotsConfig>({
    allow: ["/", "/favicon.ico", "/logo.png", "/_next/static/"],
    disallow: ["/admin", "/admin/", "/api/", "/dashboard", "/login"],
    sitemapUrl: "https://www.xpertwebsolution.com/sitemap.xml",
    isStaging: false,
  });

  const [previewText, setPreviewText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [newDisallowPath, setNewDisallowPath] = useState("");

  async function loadRobotsConfig() {
    setLoading(true);
    try {
      const res = await fetch("/api/seo/robots");
      const data = await res.json();
      if (data.success && data.config) {
        setConfig(data.config);
        setPreviewText(data.previewText || "");
      }
    } catch (err) {
      console.error("Failed to load robots config:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRobotsConfig();
  }, []);

  async function handleSave() {
    setSaving(true);
    setToastMessage(null);
    try {
      const res = await fetch("/api/seo/robots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage("Robots.txt configuration saved successfully!");
        loadRobotsConfig();
        setTimeout(() => setToastMessage(null), 4000);
      } else {
        alert("Failed to save: " + data.error);
      }
    } catch (err: any) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  function handleAddDisallow(e: React.FormEvent) {
    e.preventDefault();
    const clean = newDisallowPath.trim();
    if (!clean) return;
    if (clean === "/" || clean === "/*") {
      alert("Safety warning: Disallowing root '/' will de-index the whole website from search engines!");
      return;
    }
    if (!config.disallow.includes(clean)) {
      setConfig({
        ...config,
        disallow: [...config.disallow, clean],
      });
    }
    setNewDisallowPath("");
  }

  function handleRemoveDisallow(pathToRemove: string) {
    setConfig({
      ...config,
      disallow: config.disallow.filter((p) => p !== pathToRemove),
    });
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            <span>Robots.txt Crawler Directives</span>
          </h3>
          <p className="text-xs text-slate-400">
            Control search engine crawler behavior while keeping administrative and API endpoints strictly guarded.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/robots.txt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <span>Live /robots.txt</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? "Saving..." : "Save Directives"}</span>
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Editor & Preview Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Configuration Controls */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <h4 className="text-sm font-bold text-black flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>Crawl Rules Configuration</span>
            </h4>

            {/* Sitemap URL Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Sitemap Directive Location</label>
              <input
                type="url"
                value={config.sitemapUrl || ""}
                onChange={(e) => setConfig({ ...config, sitemapUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-xs font-mono focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Disallow Paths */}
            <div className="space-y-3 pt-3 border-t border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Protected / Disallowed Paths
                </label>
                <span className="text-[11px] text-slate-500">{config.disallow.length} paths protected</span>
              </div>

              <div className="space-y-2">
                {config.disallow.map((p) => (
                  <div
                    key={p}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-rose-300"
                  >
                    <span>Disallow: {p}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveDisallow(p)}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add New Disallow */}
              <form onSubmit={handleAddDisallow} className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newDisallowPath}
                  onChange={(e) => setNewDisallowPath(e.target.value)}
                  placeholder="/internal-reports/"
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-black font-mono focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Path</span>
                </button>
              </form>
            </div>

            {/* Staging Mode Safeguard */}
            <div className="pt-4 border-t border-slate-800">
              <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-black">Staging / Test Disallow Mode</div>
                  <div className="text-[11px] text-slate-400">
                    When active, emits <code className="text-rose-400">Disallow: /</code> to block search engine indexing of test copies.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={!!config.isStaging}
                  onChange={(e) => setConfig({ ...config, isStaging: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700 focus:ring-0"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Right: Live Simulated Output */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Simulated robots.txt Output
            </h4>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-slate-300 whitespace-pre-wrap leading-relaxed min-h-[220px]">
              {previewText || "Loading robots preview..."}
            </div>
            <div className="text-[11px] text-slate-500">
              Generated dynamically by Next.js <code className="text-cyan-400">src/app/robots.ts</code> and cached for 1 hour.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
