"use client";

import React, { useState } from "react";
import { Settings, Save, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";

export function SeoSettingsView() {
  const [defaultDomain, setDefaultDomain] = useState("https://www.xpertwebsolution.com");
  const [titleTemplate, setTitleTemplate] = useState("%s | XPERT WEB SOLUTION");
  const [defaultOgImage, setDefaultOgImage] = useState("/og-image.png");
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <Settings className="w-5 h-5 text-slate-400" />
            <span>SEO Global Settings & Canonical Domain</span>
          </h3>
          <p className="text-xs text-slate-400">
            Configure primary canonical domain, global title formatting, and fallback social cards.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/20 transition-all cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Save Global Settings</span>
        </button>
      </div>

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Global SEO settings saved successfully!</span>
        </div>
      )}

      <div className="p-7 rounded-2xl bg-slate-900/90 border border-slate-800 max-w-2xl space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Default Canonical Domain</label>
          <input
            type="url"
            value={defaultDomain}
            onChange={(e) => setDefaultDomain(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-xs font-mono focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Default Meta Title Template</label>
          <input
            type="text"
            value={titleTemplate}
            onChange={(e) => setTitleTemplate(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-xs focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Default Social Share Image (OG Image)</label>
          <input
            type="text"
            value={defaultOgImage}
            onChange={(e) => setDefaultOgImage(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-xs font-mono focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
}
