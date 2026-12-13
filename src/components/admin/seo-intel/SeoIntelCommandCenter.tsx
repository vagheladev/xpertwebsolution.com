"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Award,
  Clock,
  FileText,
  FlaskConical,
  Globe2,
  KeyRound,
  LayoutDashboard,
  Link2,
  RefreshCw,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  AlertTriangle,
} from "lucide-react";
import { SeoIntelSectionsA } from "./SeoIntelSectionsA";
import { SeoIntelSectionsB } from "./SeoIntelSectionsB";
import KeywordMarketAnalysisCenter from "./KeywordMarketAnalysisCenter";

const SECTIONS = [
  { id: "keyword_market", label: "0. Keyword Market Rank", icon: KeyRound },
  { id: "overview", label: "1. Overview", icon: LayoutDashboard },
  { id: "competitors", label: "2. Competitor Analysis", icon: Activity },
  { id: "global_it", label: "3. Global Top 10 IT", icon: Award },
  { id: "country_competitors", label: "4. Country Competitors", icon: Globe2 },
  { id: "keywords", label: "5. Keyword Research", icon: KeyRound },
  { id: "keyword_gap", label: "6. Keyword Gap", icon: Search },
  { id: "rank_tracking", label: "7. Rank Tracking", icon: TrendingUp },
  { id: "backlinks", label: "8. Backlink Analysis", icon: Link2 },
  { id: "technical_audit", label: "9. Technical SEO Audit", icon: ShieldCheck },
  { id: "content_intel", label: "10. Content Intelligence", icon: FileText },
  { id: "smo", label: "11. SMO Analysis", icon: Share2 },
  { id: "lead_gen", label: "12. Lead Generation", icon: Users },
  { id: "ai_recommendations", label: "13. AI Recommendations", icon: Sparkles },
  { id: "country_performance", label: "14. Country Performance", icon: Globe2 },
  { id: "reports_scheduler", label: "15. Scheduled Reports", icon: Clock },
  { id: "settings", label: "16. Settings & APIs", icon: Settings },
] as const;

const SECTION_A_IDS = new Set([
  "overview",
  "competitors",
  "global_it",
  "country_competitors",
  "keywords",
  "keyword_gap",
  "rank_tracking",
  "backlinks",
]);

export function SeoIntelCommandCenter() {
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [demoMode, setDemoMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [data, setData] = useState<any>({});

  const loadOverview = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/seo-intel/overview?demo=${demoMode ? "1" : "0"}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        setToast({ type: "err", text: json.error || "Failed to load SEO Intelligence data" });
      }
    } catch (err: any) {
      setToast({ type: "err", text: err?.message || "Network error" });
    } finally {
      setLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleAction = async (endpoint: string, method: string, body?: any) => {
    setBusy(true);
    try {
      const res = await fetch(endpoint, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      if (json.success) {
        setToast({ type: "ok", text: json.message || "Operation completed successfully." });
      } else {
        setToast({ type: "err", text: json.message || json.error || "Action could not complete." });
      }
      return json;
    } catch (err: any) {
      setToast({ type: "err", text: err?.message || "Request failed" });
      return null;
    } finally {
      setBusy(false);
    }
  };

  const handleCrawl = async (
    url: string,
    opts?: {
      is_competitor?: boolean;
      competitor_id?: number;
      competitor_name?: string;
      target_country?: string;
      run_pagespeed?: boolean;
    }
  ) => {
    await handleAction("/api/seo-intel/crawl", "POST", { url, ...opts });
    await loadOverview();
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border border-indigo-500/30 p-6 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-[11px] font-bold uppercase tracking-wider">
            <FlaskConical className="w-3.5 h-3.5 text-cyan-400" />
            <span>Phase 4 — AI-Powered SEO, SMO & Competitor Intelligence</span>
          </div>
          <h2 className="text-2xl font-black text-black tracking-tight">
            Continuous Growth & Competitor Intelligence Command Center
          </h2>
          <p className="text-xs text-slate-300 max-w-2xl">
            Enforced by the Central Data Integrity Engine: zero fabricated production metrics, mandatory source/timestamp provenance, and isolated historical snapshots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setDemoMode((d) => !d)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              demoMode
                ? "bg-amber-500/20 border-amber-400 text-amber-300"
                : "bg-slate-900 border-slate-700 text-slate-300 hover:text-black"
            }`}
          >
            {demoMode ? "DEMO MODE: ON (Isolated)" : "Production Mode (Live DB)"}
          </button>
          <button
            type="button"
            disabled={loading || busy}
            onClick={loadOverview}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-black text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {demoMode && (
        <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-semibold flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{data?.demo_banner || "DEMO MODE ACTIVE — Illustrative records only. Excluded from production reports."}</span>
        </div>
      )}

      {toast && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${
            toast.type === "ok"
              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
              : "bg-amber-500/15 border-amber-500/40 text-amber-200"
          }`}
        >
          <span>{toast.text}</span>
          <button onClick={() => setToast(null)} className="text-slate-300 hover:text-black cursor-pointer">
            ×
          </button>
        </div>
      )}

      {/* 16-Section Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
        {SECTIONS.map((s) => {
          const Icon = s.icon;
          const active = activeSection === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer truncate ${
                active
                  ? "bg-indigo-600 text-black shadow-lg shadow-indigo-500/25"
                  : "bg-slate-900/70 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
              title={s.label}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Section View */}
      {activeSection === "keyword_market" ? (
        <KeywordMarketAnalysisCenter />
      ) : loading && !data?.websites && !demoMode ? (
        <div className="p-12 text-center text-slate-400 text-sm">Loading verified SEO intelligence...</div>
      ) : SECTION_A_IDS.has(activeSection) ? (
        <SeoIntelSectionsA
          section={activeSection}
          data={data}
          onRefresh={loadOverview}
          onCrawl={handleCrawl}
          onAction={handleAction}
          busy={busy}
        />
      ) : (
        <SeoIntelSectionsB
          section={activeSection}
          data={data}
          onRefresh={loadOverview}
          onCrawl={handleCrawl}
          onAction={handleAction}
          busy={busy}
        />
      )}
    </div>
  );
}
