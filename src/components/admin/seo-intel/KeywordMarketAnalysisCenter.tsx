"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Compass,
  Download,
  FileText,
  Globe2,
  History,
  KeyRound,
  Layers,
  Mail,
  MonitorSmartphone,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";

const SUBMODULES = [
  { id: "overview", label: "1. Keyword Overview", icon: BarChart3 },
  { id: "research", label: "2. Keyword Research", icon: Search },
  { id: "tracking", label: "3. Position Tracking", icon: TrendingUp },
  { id: "competitors", label: "4. Competitor Analysis", icon: Activity },
  { id: "gap", label: "5. Keyword Gap", icon: Target },
  { id: "volume", label: "6. Search Volume", icon: BarChart3 },
  { id: "difficulty", label: "7. Keyword Difficulty", icon: ShieldAlert },
  { id: "intent", label: "8. Search Intent", icon: Compass },
  { id: "serp_features", label: "9. SERP Features", icon: Layers },
  { id: "mobile_desktop", label: "10. Mobile vs Desktop", icon: MonitorSmartphone },
  { id: "country_location", label: "11. Country & Location", icon: Globe2 },
  { id: "history", label: "12. Historical Rankings", icon: History },
  { id: "alerts", label: "13. Rank Alerts", icon: AlertTriangle },
  { id: "opportunities", label: "14. Opportunity Finder", icon: KeyRound },
  { id: "ai_recommendations", label: "15. AI Recommendations", icon: Sparkles },
  { id: "report_settings", label: "Report ON/OFF Controls", icon: Settings },
] as const;

type SubmoduleId = (typeof SUBMODULES)[number]["id"];

const REPORT_MODULE_LABELS: Record<string, string> = {
  full_keyword_market_rank: "Full Keyword Market Rank Analysis",
  competitor_market_analysis: "Competitor Market Analysis",
  keyword_research: "Keyword Research",
  google_ranking_monitoring: "Google Ranking Monitoring",
  seo_performance: "SEO Performance",
  backlink_analysis: "Backlink Analysis",
  seo_recommendations: "SEO Recommendations",
};

export default function KeywordMarketAnalysisCenter({
  userRole = "admin",
  userId = null,
}: {
  userRole?: string;
  userId?: number | null;
}) {
  const [activeTab, setActiveTab] = useState<SubmoduleId>("overview");
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [projects, setProjects] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number>(0);
  const [activeProject, setActiveProject] = useState<any>(null);
  const [dataForSeoConfigured, setDataForSeoConfigured] = useState(false);
  const [ga4Config, setGa4Config] = useState<any>(null);
  const [gscActuals, setGscActuals] = useState<any[]>([]);

  const [keywords, setKeywords] = useState<any[]>([]);
  const [rankings, setRankings] = useState<any[]>([]);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [competitorRankings, setCompetitorRankings] = useState<any[]>([]);
  const [gaps, setGaps] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [reportHistory, setReportHistory] = useState<any[]>([]);
  const [apiUsage, setApiUsage] = useState<any[]>([]);

  // Settings state
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [pdfEnabled, setPdfEnabled] = useState(true);
  const [frequency, setFrequency] = useState("daily");
  const [recipientEmail, setRecipientEmail] = useState("vagheladevr@gmail.com");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [moduleToggles, setModuleToggles] = useState<Record<string, boolean>>({});

  // Forms
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjName, setNewProjName] = useState("");
  const [newProjDomain, setNewProjDomain] = useState("");
  const [newProjEmail, setNewProjEmail] = useState("");

  const [newKw, setNewKw] = useState("");
  const [newKwCountry, setNewKwCountry] = useState("IN");
  const [newKwLocation, setNewKwLocation] = useState("India");
  const [newKwDevice, setNewKwDevice] = useState("desktop");
  const [newKwIntent, setNewKwIntent] = useState("commercial");

  const [newCompDomain, setNewCompDomain] = useState("");
  const [newCompName, setNewCompName] = useState("");

  const [countryFilter, setCountryFilter] = useState("ALL");
  const [deviceFilter, setDeviceFilter] = useState("ALL");

  const showToast = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const loadData = useCallback(
    async (pid?: number) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams();
        if (pid || selectedProjectId) qs.set("projectId", String(pid || selectedProjectId));
        if (userId) qs.set("userId", String(userId));
        qs.set("role", userRole);
        const res = await fetch(`/api/keyword-market?${qs.toString()}`);
        const data = await res.json();
        if (data.success) {
          setProjects(data.projects || []);
          setActiveProject(data.activeProject || null);
          if (data.activeProject?.id) setSelectedProjectId(data.activeProject.id);
          setDataForSeoConfigured(Boolean(data.dataForSeoConfigured));
          setGa4Config(data.ga4Config || null);
          setGscActuals(data.gscActuals || []);
          setKeywords(data.keywords || []);
          setRankings(data.rankings || []);
          setCompetitors(data.competitors || []);
          setCompetitorRankings(data.competitorRankings || []);
          setGaps(data.gaps || []);
          setRecommendations(data.recommendations || []);
          setReportHistory(data.reportHistory || []);
          setApiUsage(data.apiUsage || []);

          if (data.reportSettings) {
            setEmailEnabled(Boolean(data.reportSettings.email_report_enabled));
            setPdfEnabled(Boolean(data.reportSettings.pdf_report_enabled));
            setFrequency(data.reportSettings.reporting_frequency || "daily");
            setRecipientEmail(data.reportSettings.recipient_email || "vagheladevr@gmail.com");
            setTimezone(data.reportSettings.timezone || "Asia/Kolkata");
          }
          if (data.reportModules) {
            setModuleToggles(data.reportModules);
          }
        }
      } catch (err: any) {
        showToast("err", err.message || "Failed to load keyword market data");
      } finally {
        setLoading(false);
      }
    },
    [selectedProjectId, userId, userRole]
  );

  useEffect(() => {
    loadData();
  }, []);

  const postAction = async (action: string, payload: Record<string, any> = {}) => {
    setBusyAction(action);
    try {
      const res = await fetch("/api/keyword-market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          projectId: activeProject?.id,
          actorId: userId,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.success === false) {
        showToast("err", data.message || "Action failed");
      } else {
        showToast("ok", data.message || "Completed successfully");
        await loadData(data.id || activeProject?.id);
      }
    } catch (err: any) {
      showToast("err", err.message || "Network error");
    } finally {
      setBusyAction(null);
    }
  };

  const filteredRankings = useMemo(() => {
    return rankings.filter((r) => {
      if (countryFilter !== "ALL" && (r.country || "IN") !== countryFilter) return false;
      if (deviceFilter !== "ALL" && (r.device || "desktop") !== deviceFilter) return false;
      return true;
    });
  }, [rankings, countryFilter, deviceFilter]);

  const rankedItems = useMemo(
    () => filteredRankings.filter((r) => Number(r.rank_position) > 0),
    [filteredRankings]
  );

  const avgRank = useMemo(() => {
    if (!rankedItems.length) return "N/A";
    const sum = rankedItems.reduce((acc, r) => acc + Number(r.rank_position), 0);
    return (sum / rankedItems.length).toFixed(1);
  }, [rankedItems]);

  const top10Count = useMemo(
    () => rankedItems.filter((r) => Number(r.rank_position) <= 10).length,
    [rankedItems]
  );

  const totalApiCost = useMemo(
    () => apiUsage.reduce((acc, row) => acc + Number(row.total_cost_usd || 0), 0),
    [apiUsage]
  );

  const countriesAvailable = useMemo(() => {
    const s = new Set<string>(["IN"]);
    keywords.forEach((k) => k.country && s.add(k.country));
    rankings.forEach((r) => r.country && s.add(r.country));
    return Array.from(s);
  }, [keywords, rankings]);

  return (
    <div className="space-y-5 text-black">
      {/* Header & Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-black">
                Full Keyword Market Rank Analysis
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  dataForSeoConfigured
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-amber-100 text-amber-900"
                }`}
              >
                {dataForSeoConfigured ? "DataForSEO Live" : "DataForSEO: API Key Required"}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  ga4Config?.isConnected
                    ? "bg-blue-100 text-blue-900"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {ga4Config?.isConnected ? `GA4: ${ga4Config.measurementId}` : "GA4: Not Configured"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
                GSC Actuals: {gscActuals.length}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Data Integrity Enforced: Verified GSC/GA4 actuals are strictly separated from DataForSEO estimated metrics. Missing metrics are never fabricated.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeProject?.id || ""}
              onChange={(e) => {
                const pid = Number(e.target.value);
                setSelectedProjectId(pid);
                loadData(pid);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-black"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_name} ({p.domain})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowNewProject((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-black hover:bg-slate-100"
            >
              <Plus className="h-3.5 w-3.5" /> Client Project
            </button>

            <button
              disabled={busyAction !== null || !activeProject}
              onClick={() => postAction("collect_now")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${busyAction === "collect_now" ? "animate-spin" : ""}`} />
              Collect SERP & Keywords
            </button>

            <button
              disabled={busyAction !== null || !activeProject}
              onClick={() => postAction("generate_ai_recommendations")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5" /> AI Recs
            </button>

            {pdfEnabled ? (
              <a
                href={`/api/keyword-market?projectId=${activeProject?.id || ""}&downloadPdf=1`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-black hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" /> PDF
              </a>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                PDF OFF
              </span>
            )}

            <button
              disabled={busyAction !== null || !activeProject}
              onClick={() => postAction("send_report_now")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" /> Run Report
            </button>
          </div>
        </div>

        {toast && (
          <div
            className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
              toast.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {toast.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            <span>{toast.text}</span>
          </div>
        )}

        {showNewProject && (
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-4 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <input
              placeholder="Client / Project Name"
              value={newProjName}
              onChange={(e) => setNewProjName(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
            />
            <input
              placeholder="Domain (e.g. client.com)"
              value={newProjDomain}
              onChange={(e) => setNewProjDomain(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
            />
            <input
              placeholder="Client Report Email"
              value={newProjEmail}
              onChange={(e) => setNewProjEmail(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
            />
            <button
              onClick={() => {
                postAction("create_project", {
                  projectName: newProjName,
                  domain: newProjDomain,
                  clientEmail: newProjEmail,
                  ownerUserId: userId,
                });
                setShowNewProject(false);
                setNewProjName("");
                setNewProjDomain("");
                setNewProjEmail("");
              }}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Create Client Project
            </button>
          </div>
        )}
      </div>

      {/* 15 Submodules + Report ON/OFF Navigation */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SUBMODULES.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                  : "border-slate-200 bg-white text-black hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Global Country & Device Filters for Ranking Views */}
      {["tracking", "mobile_desktop", "country_location", "history", "alerts"].includes(activeTab) && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs">
          <span className="font-semibold text-black">Filters:</span>
          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-black"
          >
            <option value="ALL">All Countries</option>
            {countriesAvailable.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-black"
          >
            <option value="ALL">All Devices (Desktop & Mobile)</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </select>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
          Loading Full Keyword Market Rank Analysis...
        </div>
      ) : (
        <>
          {/* 1. OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Tracked Keywords</div>
                  <div className="mt-1 text-2xl font-bold text-black">{keywords.length}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Avg. Google Rank</div>
                  <div className="mt-1 text-2xl font-bold text-black">{avgRank}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Top-10 Rankings</div>
                  <div className="mt-1 text-2xl font-bold text-emerald-700">{top10Count}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">Competitors / Limit</div>
                  <div className="mt-1 text-2xl font-bold text-black">
                    {competitors.length} / {activeProject?.competitor_limit || 5}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <div className="text-xs text-slate-500">API Expenditure</div>
                  <div className="mt-1 text-2xl font-bold text-black">${totalApiCost.toFixed(4)}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-bold text-black mb-2">
                    Verified Actuals (Google Search Console & GA4)
                  </h3>
                  {gscActuals.length === 0 ? (
                    <p className="text-xs text-slate-600">
                      No verified GSC records stored yet for {activeProject?.domain}. Connect GSC in SEO Settings to separate verified clicks/impressions from estimates.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-500">
                            <th className="py-1.5">Metric</th>
                            <th className="py-1.5">Dimension</th>
                            <th className="py-1.5">Value</th>
                            <th className="py-1.5">Classification</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gscActuals.slice(0, 8).map((g, i) => (
                            <tr key={i} className="border-b border-slate-100">
                              <td className="py-1.5 font-medium text-black">{g.metric_name}</td>
                              <td className="py-1.5 text-slate-600">{g.dimension_value || "-"}</td>
                              <td className="py-1.5 font-semibold text-black">{g.metric_value}</td>
                              <td className="py-1.5">
                                <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                                  ACTUAL
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <h3 className="text-sm font-bold text-black mb-2">
                    API Usage & Expenditure Tracking
                  </h3>
                  {apiUsage.length === 0 ? (
                    <p className="text-xs text-slate-600">No external API calls recorded yet for this project.</p>
                  ) : (
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-1.5">Provider</th>
                          <th className="py-1.5">Calls</th>
                          <th className="py-1.5">Succeeded</th>
                          <th className="py-1.5">Cost (USD)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {apiUsage.map((u, idx) => (
                          <tr key={idx} className="border-b border-slate-100">
                            <td className="py-1.5 font-semibold text-black">{u.provider}</td>
                            <td className="py-1.5">{u.calls}</td>
                            <td className="py-1.5">{u.ok_calls}</td>
                            <td className="py-1.5 font-semibold">${Number(u.total_cost_usd || 0).toFixed(4)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. FULL KEYWORD RESEARCH */}
          {activeTab === "research" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                <input
                  placeholder="Enter target keyword..."
                  value={newKw}
                  onChange={(e) => setNewKw(e.target.value)}
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
                />
                <input
                  placeholder="Country (IN, US)"
                  value={newKwCountry}
                  onChange={(e) => setNewKwCountry(e.target.value.toUpperCase())}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
                />
                <input
                  placeholder="Location (India)"
                  value={newKwLocation}
                  onChange={(e) => setNewKwLocation(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
                />
                <select
                  value={newKwDevice}
                  onChange={(e) => setNewKwDevice(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-black"
                >
                  <option value="desktop">Desktop</option>
                  <option value="mobile">Mobile</option>
                </select>
                <button
                  onClick={() => {
                    postAction("add_keyword", {
                      keyword: newKw,
                      country: newKwCountry,
                      location: newKwLocation,
                      device: newKwDevice,
                      intent: newKwIntent,
                    });
                    setNewKw("");
                  }}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  + Add Keyword
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2">Keyword</th>
                      <th className="py-2">Country / Device</th>
                      <th className="py-2">Volume</th>
                      <th className="py-2">KD</th>
                      <th className="py-2">CPC ($)</th>
                      <th className="py-2">Intent</th>
                      <th className="py-2">Source</th>
                      <th className="py-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {keywords.map((k) => (
                      <tr key={k.id} className="border-b border-slate-100">
                        <td className="py-2 font-semibold text-black">{k.keyword}</td>
                        <td className="py-2">{k.country || "IN"} / {k.device || "desktop"}</td>
                        <td className="py-2">{k.search_volume ?? "DATA_NOT_AVAILABLE"}</td>
                        <td className="py-2">{k.keyword_difficulty ?? "N/A"}</td>
                        <td className="py-2">{k.cpc ? `$${Number(k.cpc).toFixed(2)}` : "N/A"}</td>
                        <td className="py-2 capitalize">{k.intent || "commercial"}</td>
                        <td className="py-2 text-slate-600">{k.data_source || "pending_collection"}</td>
                        <td className="py-2">
                          <button
                            onClick={() => postAction("delete_keyword", { id: k.id })}
                            className="text-rose-600 hover:text-rose-800"
                            title="Delete keyword"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. POSITION TRACKING */}
          {activeTab === "tracking" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
              <h3 className="text-sm font-bold text-black mb-3">Google Position Tracking</h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Keyword</th>
                    <th className="py-2">Rank</th>
                    <th className="py-2">Change</th>
                    <th className="py-2">Device / Country</th>
                    <th className="py-2">Classification</th>
                    <th className="py-2">Ranking URL</th>
                    <th className="py-2">Collected At</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRankings.map((r) => (
                    <tr key={r.id} className="border-b border-slate-100">
                      <td className="py-2 font-semibold text-black">{r.keyword}</td>
                      <td className="py-2 font-bold">{r.rank_position || "Not in Top 100"}</td>
                      <td className="py-2">
                        {Number(r.rank_change) > 0 ? (
                          <span className="inline-flex items-center text-emerald-700 font-semibold">
                            <ArrowUpRight className="h-3.5 w-3.5" /> +{r.rank_change}
                          </span>
                        ) : Number(r.rank_change) < 0 ? (
                          <span className="inline-flex items-center text-rose-700 font-semibold">
                            <ArrowDownRight className="h-3.5 w-3.5" /> {r.rank_change}
                          </span>
                        ) : (
                          "0"
                        )}
                      </td>
                      <td className="py-2">{r.device} / {r.country}</td>
                      <td className="py-2">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-800">
                          {r.metric_type} ({r.confidence})
                        </span>
                      </td>
                      <td className="py-2 max-w-[220px] truncate text-slate-600">{r.ranking_url || "-"}</td>
                      <td className="py-2 text-slate-500">
                        {r.collected_at ? new Date(r.collected_at).toLocaleString() : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 4. COMPETITOR TRACKING */}
          {activeTab === "competitors" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  placeholder="Competitor Name"
                  value={newCompName}
                  onChange={(e) => setNewCompName(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
                />
                <input
                  placeholder="Competitor Domain (e.g. competitor.com)"
                  value={newCompDomain}
                  onChange={(e) => setNewCompDomain(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-black"
                />
                <button
                  onClick={() => {
                    postAction("add_competitor", {
                      competitorName: newCompName,
                      competitorDomain: newCompDomain,
                    });
                    setNewCompName("");
                    setNewCompDomain("");
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  + Add Competitor ({competitors.length}/{activeProject?.competitor_limit || 5})
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {competitors.map((c) => {
                  const compRanks = competitorRankings.filter((cr) => cr.competitor_id === c.id);
                  return (
                    <div key={c.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-black">{c.competitor_name}</div>
                          <div className="text-xs text-slate-600">{c.competitor_domain}</div>
                        </div>
                        <button
                          onClick={() => postAction("delete_competitor", { id: c.id })}
                          className="text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 text-xs text-slate-700">
                        SERP Matches Recorded: <strong>{compRanks.length}</strong>
                      </div>
                    </div>
                  );
                })}
              </div>

              {competitorRankings.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2">Keyword</th>
                        <th className="py-2">Competitor Rank</th>
                        <th className="py-2">Ranking URL</th>
                        <th className="py-2">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {competitorRankings.slice(0, 30).map((cr) => (
                        <tr key={cr.id} className="border-b border-slate-100">
                          <td className="py-2 font-semibold text-black">{cr.keyword}</td>
                          <td className="py-2 font-bold">#{cr.rank_position}</td>
                          <td className="py-2 max-w-xs truncate text-slate-600">{cr.ranking_url}</td>
                          <td className="py-2 text-slate-500">{cr.data_source}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 5. KEYWORD GAP */}
          {activeTab === "gap" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
              <h3 className="text-sm font-bold text-black mb-3">Keyword Gap Analysis</h3>
              {gaps.length === 0 ? (
                <p className="text-xs text-slate-600">
                  Run &quot;Collect SERP & Keywords&quot; with at least one competitor domain to discover real SERP keyword gaps.
                </p>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2">Keyword</th>
                      <th className="py-2">Gap Type</th>
                      <th className="py-2">Client Rank</th>
                      <th className="py-2">Competitor</th>
                      <th className="py-2">Competitor Rank</th>
                      <th className="py-2">Opportunity Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gaps.map((g) => (
                      <tr key={g.id} className="border-b border-slate-100">
                        <td className="py-2 font-semibold text-black">{g.keyword}</td>
                        <td className="py-2 capitalize">{g.gap_type}</td>
                        <td className="py-2">{g.client_rank || "Not Ranked"}</td>
                        <td className="py-2">{g.competitor_domain}</td>
                        <td className="py-2 font-bold text-indigo-700">#{g.competitor_rank}</td>
                        <td className="py-2 font-bold">{g.opportunity_score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* 6, 7, 8, 9, 10, 11, 12, 13, 14 */}
          {["volume", "difficulty", "intent", "serp_features", "mobile_desktop", "country_location", "history", "alerts", "opportunities"].includes(activeTab) && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 overflow-x-auto">
              <h3 className="text-sm font-bold text-black mb-3">
                {SUBMODULES.find((s) => s.id === activeTab)?.label}
              </h3>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Keyword</th>
                    <th className="py-2">Rank</th>
                    <th className="py-2">Delta</th>
                    <th className="py-2">Volume</th>
                    <th className="py-2">KD</th>
                    <th className="py-2">Intent</th>
                    <th className="py-2">Device / Country</th>
                    <th className="py-2">SERP Features</th>
                  </tr>
                </thead>
                <tbody>
                  {(activeTab === "alerts"
                    ? filteredRankings.filter((r) => Number(r.rank_change) !== 0)
                    : activeTab === "opportunities"
                    ? keywords.filter((k) => Number(k.search_volume || 0) > 0)
                    : filteredRankings.length > 0
                    ? filteredRankings
                    : keywords
                  ).map((row, idx) => (
                    <tr key={row.id || idx} className="border-b border-slate-100">
                      <td className="py-2 font-semibold text-black">{row.keyword}</td>
                      <td className="py-2 font-bold">{row.rank_position ?? row.current_rank ?? "-"}</td>
                      <td className="py-2">{row.rank_change ?? 0}</td>
                      <td className="py-2">{row.search_volume ?? "N/A"}</td>
                      <td className="py-2">{row.keyword_difficulty ?? "N/A"}</td>
                      <td className="py-2 capitalize">{row.intent || "commercial"}</td>
                      <td className="py-2">{row.device || "desktop"} / {row.country || "IN"}</td>
                      <td className="py-2 text-slate-600">{row.serp_features_json || "[]"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* 15. AI RECOMMENDATIONS */}
          {activeTab === "ai_recommendations" && (
            <div className="space-y-3">
              {recommendations.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-600">
                  No AI recommendations generated yet. Click &quot;AI Recs&quot; above to analyze your collected ranking and gap data.
                </div>
              ) : (
                recommendations.map((rec) => (
                  <div key={rec.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-black">{rec.affected_target}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          rec.priority === "Critical"
                            ? "bg-rose-100 text-rose-900"
                            : rec.priority === "High"
                            ? "bg-amber-100 text-amber-900"
                            : "bg-blue-100 text-blue-900"
                        }`}
                      >
                        {rec.priority}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      <div>
                        <strong className="text-black">What happened:</strong> {rec.what_happened}
                      </div>
                      <div>
                        <strong className="text-black">Why it matters:</strong> {rec.why_it_matters}
                      </div>
                      <div>
                        <strong className="text-black">What to do next:</strong> {rec.recommended_action}
                      </div>
                      <div>
                        <strong className="text-black">Expected outcome (Estimate):</strong>{" "}
                        {rec.expected_outcome_estimate}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* CLIENT-SPECIFIC REPORT ON/OFF SETTINGS */}
          {activeTab === "report_settings" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
                <h3 className="text-base font-bold text-black">
                  Client SEO Report ON/OFF Settings ({activeProject?.project_name})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-semibold">
                    <span className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-indigo-600" /> Email Report
                    </span>
                    <input
                      type="checkbox"
                      checked={emailEnabled}
                      onChange={(e) => setEmailEnabled(e.target.checked)}
                      className="h-4 w-4"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs font-semibold">
                    <span className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-indigo-600" /> PDF Report
                    </span>
                    <input
                      type="checkbox"
                      checked={pdfEnabled}
                      onChange={(e) => setPdfEnabled(e.target.checked)}
                      className="h-4 w-4"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Frequency</label>
                    <select
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-black"
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="every_15_days">Every 15 Days</option>
                      <option value="monthly">Monthly</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Recipient Email</label>
                    <input
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-black"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Timezone</label>
                    <input
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-black"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-black">Individual Report Modules (ON/OFF)</div>
                  {Object.entries(REPORT_MODULE_LABELS).map(([key, label]) => (
                    <label
                      key={key}
                      className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-black">{label}</span>
                      <input
                        type="checkbox"
                        checked={moduleToggles[key] ?? true}
                        onChange={(e) =>
                          setModuleToggles((prev) => ({ ...prev, [key]: e.target.checked }))
                        }
                        className="h-4 w-4"
                      />
                    </label>
                  ))}
                </div>

                <button
                  disabled={busyAction !== null}
                  onClick={() =>
                    postAction("save_report_settings", {
                      emailEnabled,
                      pdfEnabled,
                      frequency,
                      recipientEmail,
                      timezone,
                      modules: moduleToggles,
                    })
                  }
                  className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                >
                  Save Client Report Settings
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="text-base font-bold text-black mb-3">
                  Report Delivery History (Deduplicated)
                </h3>
                {reportHistory.length === 0 ? (
                  <p className="text-xs text-slate-600">No reports generated yet for this project.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2">Period</th>
                          <th className="py-2">Frequency</th>
                          <th className="py-2">PDF</th>
                          <th className="py-2">Email</th>
                          <th className="py-2">Created</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportHistory.map((h) => (
                          <tr key={h.id} className="border-b border-slate-100">
                            <td className="py-2 font-semibold">{h.period_key}</td>
                            <td className="py-2 capitalize">{h.frequency}</td>
                            <td className="py-2">{h.pdf_generated ? "YES" : "OFF"}</td>
                            <td className="py-2">{h.email_sent ? "SENT" : "OFF"}</td>
                            <td className="py-2 text-slate-500">
                              {new Date(h.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
