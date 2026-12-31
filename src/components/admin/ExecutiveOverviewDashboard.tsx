"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  DollarSign,
  FolderKanban,
  Globe,
  Info,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  X,
} from "lucide-react";

interface ExecutiveOverviewProps {
  onSelectTab: (tab: any) => void;
  applicants: any[];
  vacancies: any[];
  wishesList: any[];
  onSelectCandidate: (app: any) => void;
  onInstantWish: (user: any, type: "birthday" | "anniversary") => void;
}

interface CardDrilldownInfo {
  title: string;
  valueDisplay: string;
  classification: string;
  source: string;
  updatedAt: string | null;
  explanation: string;
  details: Array<{ label: string; value: string }>;
  targetTab: string;
  targetLabel: string;
}

function formatUpdated(ts: string | null | undefined): string {
  if (!ts) return "Not yet collected";
  try {
    return new Date(ts).toLocaleString();
  } catch {
    return "Not yet collected";
  }
}

function ClassificationPill({ type }: { type: string }) {
  const normalized = (type || "UNVERIFIED").toUpperCase();
  const styles: Record<string, string> = {
    ACTUAL: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
    CALCULATED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/40",
    OBSERVED: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
    ESTIMATED: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    UNVERIFIED: "bg-slate-700/60 text-slate-300 border-slate-600",
  };
  const labelMap: Record<string, string> = {
    ACTUAL: "VERIFIED DATA",
    CALCULATED: "CALCULATED",
    OBSERVED: "OBSERVED",
    ESTIMATED: "ESTIMATED",
    UNVERIFIED: "UNAVAILABLE",
  };
  return (
    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase ${styles[normalized] || styles.UNVERIFIED}`}>
      {labelMap[normalized] || normalized}
    </span>
  );
}

export function ExecutiveOverviewDashboard({
  onSelectTab,
  applicants,
  vacancies,
  wishesList,
  onSelectCandidate,
  onInstantWish,
}: ExecutiveOverviewProps) {
  const [range, setRange] = useState<"7d" | "30d" | "90d" | "all">("30d");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [alertCategory, setAlertCategory] = useState<string>("All");
  const [alertSearch, setAlertSearch] = useState<string>("");
  const [recPriorityTab, setRecPriorityTab] = useState<"high" | "medium" | "low">("high");
  const [recSearch, setRecSearch] = useState<string>("");
  const [drilldown, setDrilldown] = useState<CardDrilldownInfo | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const loadExecutiveData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/executive-overview?range=${range}`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      } else {
        setError(json.error || "Unable to load executive overview.");
      }
    } catch (err: any) {
      setError(err?.message || "Connection error.");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadExecutiveData();
  }, [loadExecutiveData]);

  const handleRecStatus = async (id: number, status: "Approved" | "Completed" | "Rejected") => {
    setBusyId(id);
    try {
      await fetch("/api/seo-intel/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_recommendation", id, status }),
      });
      await loadExecutiveData();
    } finally {
      setBusyId(null);
    }
  };

  const m = data?.metrics;
  const exec30 = data?.executive_30s;
  const alerts: any[] = data?.alerts || [];
  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const catOk = alertCategory === "All" || a.category === alertCategory;
      const q = alertSearch.trim().toLowerCase();
      const qOk =
        !q ||
        `${a.title} ${a.impact} ${a.recommended_action} ${a.category}`.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [alerts, alertCategory, alertSearch]);

  const recGroups = data?.recommendations || { high: [], medium: [], low: [] };
  const activeRecs: any[] = useMemo(() => {
    const list: any[] = recGroups[recPriorityTab] || [];
    const q = recSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter((r) =>
      `${r.title} ${r.problem_identified} ${r.suggested_solution} ${r.affected_url}`
        .toLowerCase()
        .includes(q)
    );
  }, [recGroups, recPriorityTab, recSearch]);

  const alertCategories = [
    "All",
    "Critical Issues",
    "Warnings",
    "Pending Tasks",
    "SEO Improvements Required",
    "Website Errors",
    "Security Problems",
    "Email Replies Required",
  ];

  // Chart Series Helpers
  const leadSeries: Array<{ day: string; count: number }> = data?.charts?.lead_trends || [];
  const maxLeadCount = Math.max(1, ...leadSeries.map((x) => Number(x.count) || 0));

  const cashSeries: Array<{ month: string; income: number; expense: number }> = data?.charts?.cashflow_trends || [];
  const maxCash = Math.max(1, ...cashSeries.flatMap((c) => [Number(c.income) || 0, Number(c.expense) || 0]));

  const seoHistory: Array<{ date: string; score: number }> = data?.charts?.seo_health_history || [];

  return (
    <div className="space-y-8">
      {/* Header & Date Range Filter */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950/70 to-slate-900 border border-blue-500/30 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Executive Business & Website Command View</span>
          </div>
          <h2 className="text-2xl font-black text-black tracking-tight">
            30-Second Business & Digital Growth Overview
          </h2>
          <p className="text-xs text-slate-600">
            Live verified metrics from your CRM, Projects, Billing, Website Audits, and Search integrations. Last refreshed:{" "}
            <span className="text-cyan-700 font-semibold">{formatUpdated(data?.generated_at)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "7d", label: "7 Days" },
            { id: "30d", label: "30 Days" },
            { id: "90d", label: "90 Days" },
            { id: "all", label: "All Time" },
          ].map((opt) => (
            <button
              key={opt.id}
              onClick={() => setRange(opt.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                range === opt.id
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "bg-slate-100 border border-slate-300 text-slate-700 hover:text-slate-900"
              }`}
            >
              {opt.label}
            </button>
          ))}
          <button
            onClick={loadExecutiveData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-black text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
          {error}
        </div>
      )}

      {/* 30-Second Management Summary (6 Questions) */}
      {exec30 && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
            <div className="text-xs font-bold text-emerald-700 uppercase tracking-wider">1. What is working well?</div>
            <p className="text-xs text-slate-700 leading-relaxed">{exec30.working_well}</p>
          </div>
          <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/30 space-y-1.5">
            <div className="text-xs font-bold text-amber-700 uppercase tracking-wider">2. What needs attention?</div>
            <p className="text-xs text-slate-700 leading-relaxed">{exec30.needs_attention}</p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-cyan-700 uppercase tracking-wider">3. Changed since last report</div>
            <p className="text-xs text-slate-700 leading-relaxed">{exec30.changed_since_last_report}</p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-blue-700 uppercase tracking-wider">4. Next recommended action</div>
            <p className="text-xs text-slate-700 leading-relaxed">{exec30.recommended_next_action}</p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-indigo-700 uppercase tracking-wider">5. Completed by AI Agent</div>
            <p className="text-xs text-slate-700">
              <span className="text-xl font-black text-black mr-1.5">{exec30.ai_completed_count}</span>
              published articles, social posts & verified SEO improvements.
            </p>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-rose-700 uppercase tracking-wider">6. Waiting for human approval</div>
            <p className="text-xs text-slate-700">
              <span className="text-xl font-black text-black mr-1.5">{exec30.human_approval_count}</span>
              draft articles, scheduled posts & AI recommendations awaiting your review.
            </p>
          </div>
        </section>
      )}

      {/* SECTION 9: EXECUTIVE BUSINESS OVERVIEW */}
      {m && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-black">Executive Business Overview</h3>
            <span className="text-[11px] text-slate-400">Click any card to inspect data source & details</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Enquiries & Conversion */}
            <button
              type="button"
              onClick={() =>
                setDrilldown({
                  title: "Enquiries, Qualified Leads & Conversion Rate",
                  valueDisplay: `${m.enquiries_and_leads.total_enquiries} Enquiries`,
                  classification: m.enquiries_and_leads.classification,
                  source: m.enquiries_and_leads.source,
                  updatedAt: m.enquiries_and_leads.updated_at,
                  explanation: "Counts real customer leads and contact enquiries submitted through your website.",
                  details: [
                    { label: "Total Enquiries Received", value: String(m.enquiries_and_leads.total_enquiries) },
                    { label: "Qualified Leads", value: String(m.enquiries_and_leads.qualified_leads) },
                    { label: "Converted Clients", value: String(m.enquiries_and_leads.converted_leads) },
                    {
                      label: "Conversion Rate",
                      value: m.enquiries_and_leads.conversion_rate !== null ? `${m.enquiries_and_leads.conversion_rate}%` : "Not Available",
                    },
                    { label: "Pending Client Responses", value: String(m.enquiries_and_leads.pending_client_responses) },
                  ],
                  targetTab: "crm_leads",
                  targetLabel: "Open Customer Enquiries & CRM",
                })
              }
              className="text-left p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Enquiries & Leads</span>
                <Users className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-black text-black">
                {m.enquiries_and_leads.total_enquiries}{" "}
                <span className="text-xs font-semibold text-emerald-400">
                  ({m.enquiries_and_leads.qualified_leads} qualified)
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Conversion:{" "}
                <b className="text-black">
                  {m.enquiries_and_leads.conversion_rate !== null ? `${m.enquiries_and_leads.conversion_rate}%` : "Not Available"}
                </b>{" "}
                • Pending replies: <b className="text-amber-300">{m.enquiries_and_leads.pending_client_responses}</b>
              </div>
              <div className="flex items-center justify-between pt-1">
                <ClassificationPill type={m.enquiries_and_leads.classification} />
                <span className="text-[10px] text-slate-500">CRM DB</span>
              </div>
            </button>

            {/* Projects Status */}
            <button
              type="button"
              onClick={() =>
                setDrilldown({
                  title: "Client Projects Delivery",
                  valueDisplay: `${m.projects.active} Active / ${m.projects.completed} Completed`,
                  classification: m.projects.classification,
                  source: m.projects.source,
                  updatedAt: m.projects.updated_at,
                  explanation: "Live breakdown of active, pending/on-hold, and completed software projects.",
                  details: [
                    { label: "Active Projects (In Progress / Review)", value: String(m.projects.active) },
                    { label: "Pending / Planning / On Hold", value: String(m.projects.pending) },
                    { label: "Completed Projects", value: String(m.projects.completed) },
                    { label: "Total Projects", value: String(m.projects.total) },
                  ],
                  targetTab: "projects",
                  targetLabel: "Open Projects & Assignments",
                })
              }
              className="text-left p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Projects Overview</span>
                <FolderKanban className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-black">
                {m.projects.active} Active{" "}
                <span className="text-xs font-semibold text-slate-400">/ {m.projects.total} total</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Pending: <b className="text-amber-300">{m.projects.pending}</b> • Completed:{" "}
                <b className="text-emerald-400">{m.projects.completed}</b>
              </div>
              <div className="flex items-center justify-between pt-1">
                <ClassificationPill type={m.projects.classification} />
                <span className="text-[10px] text-slate-500">Projects DB</span>
              </div>
            </button>

            {/* Revenue & Outstanding (Actual Only) */}
            <button
              type="button"
              onClick={() =>
                setDrilldown({
                  title: "Revenue Collected & Outstanding Payments",
                  valueDisplay: m.financials.connected
                    ? `₹${m.financials.collected_revenue.toLocaleString("en-IN")}`
                    : "Not Available",
                  classification: m.financials.connected ? "ACTUAL" : "UNVERIFIED",
                  source: m.financials.source,
                  updatedAt: m.financials.updated_at,
                  explanation: "Calculated strictly from actual paid invoices and bank/daily ledger records.",
                  details: [
                    {
                      label: "Total Collected Revenue",
                      value: m.financials.connected ? `₹${m.financials.collected_revenue.toLocaleString("en-IN")}` : "Not Available",
                    },
                    {
                      label: "Outstanding Receivables",
                      value: m.financials.connected ? `₹${m.financials.outstanding_amount.toLocaleString("en-IN")}` : "Not Available",
                    },
                    { label: "Ledger Income", value: `₹${m.financials.ledger_income.toLocaleString("en-IN")}` },
                    { label: "Ledger Expense", value: `₹${m.financials.ledger_expense.toLocaleString("en-IN")}` },
                    { label: "Net Ledger Balance", value: `₹${m.financials.net_balance.toLocaleString("en-IN")}` },
                  ],
                  targetTab: "revenue_billing",
                  targetLabel: "Open Revenue & Billing",
                })
              }
              className="text-left p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Revenue & Outstanding</span>
                <DollarSign className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-400">
                {m.financials.connected
                  ? `₹${m.financials.collected_revenue.toLocaleString("en-IN")}`
                  : "Not Available"}
              </div>
              <div className="text-[11px] text-slate-400">
                Outstanding:{" "}
                <b className="text-amber-300">
                  {m.financials.connected
                    ? `₹${m.financials.outstanding_amount.toLocaleString("en-IN")}`
                    : "Not Available"}
                </b>
              </div>
              <div className="flex items-center justify-between pt-1">
                <ClassificationPill type={m.financials.connected ? "ACTUAL" : "UNVERIFIED"} />
                <span className="text-[10px] text-slate-500">Billing & Ledger</span>
              </div>
            </button>

            {/* Email Management & Security */}
            <button
              type="button"
              onClick={() =>
                setDrilldown({
                  title: "Email Delivery & Security Status",
                  valueDisplay: m.security_status.status_label,
                  classification: "ACTUAL",
                  source: `${m.email_management.source} + ${m.security_status.source}`,
                  updatedAt: m.security_status.updated_at,
                  explanation: "Tracks SMTP outbound email health, unanswered client emails, and admin security protection.",
                  details: [
                    { label: "Active Email Server", value: `${m.email_management.active_provider.toUpperCase()} (${m.email_management.from_email})` },
                    { label: "Client Replies Needed", value: String(m.email_management.pending_replies) },
                    { label: "Planner Emails Sent / Failed", value: `${m.email_management.planner_emails_sent} / ${m.email_management.planner_emails_failed}` },
                    { label: "Website HTTPS", value: m.security_status.https_enabled ? "Enabled" : "Action Needed" },
                    { label: "Blocked Access Attempts", value: String(m.security_status.blocked_breach_attempts) },
                  ],
                  targetTab: "settings",
                  targetLabel: "Open Email & Security Settings",
                })
              }
              className="text-left p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 transition-all space-y-2 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Email & Security Status</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-sm font-black text-black">{m.security_status.status_label}</div>
              <div className="text-[11px] text-slate-400">
                SMTP: <b className="text-cyan-300 uppercase">{m.email_management.active_provider}</b> • Replies needed:{" "}
                <b className="text-amber-300">{m.email_management.pending_replies}</b>
              </div>
              <div className="flex items-center justify-between pt-1">
                <ClassificationPill type="ACTUAL" />
                <span className="text-[10px] text-slate-500">Auth & SMTP</span>
              </div>
            </button>
          </div>
        </section>
      )}

      {/* SECTION 2: WEBSITE, GOOGLE SEARCH, COMPETITOR & CONTENT PERFORMANCE */}
      {m && (
        <section className="space-y-3">
          <h3 className="text-base font-bold text-black">Website, Search & Growth Health</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Overall Website Health",
                value: m.overall_website_health.value !== null ? `${m.overall_website_health.value}/100` : "Not Available",
                sub: m.technical_health.response_time_ms ? `Speed: ${m.technical_health.response_time_ms}ms` : "Run crawl/PageSpeed",
                icon: Activity,
                cls: m.overall_website_health.classification,
                src: m.overall_website_health.source,
                upd: m.overall_website_health.updated_at,
                tab: "seo_intel",
                exp: "Measures speed, HTTPS, mobile readiness, robots/sitemap, and broken link checks.",
              },
              {
                title: "SEO Performance Score",
                value: m.seo_performance.value !== null ? `${m.seo_performance.value}/100` : "Not Available",
                sub: `Keywords tracked: ${m.keyword_performance.tracked_count}`,
                icon: Globe,
                cls: m.seo_performance.classification,
                src: m.seo_performance.source,
                upd: m.seo_performance.updated_at,
                tab: "seo_growth",
                exp: "Internal technical & on-page SEO audit score (not Google's official ranking score).",
              },
              {
                title: "Google Search Clicks & Impressions",
                value:
                  m.google_organic_clicks.value !== null
                    ? `${m.google_organic_clicks.value} Clicks`
                    : "Not Available",
                sub:
                  m.google_impressions.value !== null
                    ? `${m.google_impressions.value} Impressions • Avg Pos ${m.average_search_position.value ?? "N/A"}`
                    : "Connect Google Search Console",
                icon: Search,
                cls: m.google_organic_clicks.classification,
                src: m.google_organic_clicks.source,
                upd: m.google_organic_clicks.updated_at,
                tab: "seo_growth",
                exp: "Verified clicks, impressions, and average Google position from Google Search Console.",
              },
              {
                title: "Website Traffic (GA4)",
                value:
                  m.website_traffic_ga4.value !== null
                    ? `${m.website_traffic_ga4.value} Events`
                    : "Not Available",
                sub: m.website_traffic_ga4.status,
                icon: TrendingUp,
                cls: m.website_traffic_ga4.classification,
                src: m.website_traffic_ga4.source,
                upd: m.website_traffic_ga4.updated_at,
                tab: "seo_growth",
                exp: "Conversion & visitor events tracked via Google Analytics 4.",
              },
              {
                title: "Website Errors & Issues",
                value: `${m.website_errors.critical_count} Critical / ${m.website_errors.warnings_count} Warn`,
                sub:
                  m.website_errors.broken_links !== null
                    ? `Broken links: ${m.website_errors.broken_links}`
                    : "Run crawl to check broken links",
                icon: AlertTriangle,
                cls: m.website_errors.classification,
                src: m.website_errors.source,
                upd: m.website_errors.updated_at,
                tab: "seo_growth",
                exp: "Critical metadata, missing tags, and broken link checks across public pages.",
              },
              {
                title: "Competitor Performance",
                value:
                  m.competitor_performance.tracked_competitors > 0
                    ? `${m.competitor_performance.tracked_competitors} Tracked`
                    : "Not Available",
                sub:
                  m.competitor_performance.tracked_competitors > 0
                    ? `${m.competitor_performance.crawled_competitors} crawled`
                    : "Add or discover competitors",
                icon: Users,
                cls: m.competitor_performance.classification,
                src: m.competitor_performance.source,
                upd: m.competitor_performance.updated_at,
                tab: "seo_intel",
                exp: "Competitor visibility is always labeled Estimated or Observed from public crawls.",
              },
              {
                title: "Content Performance",
                value: `${m.content_performance.published_articles} Published`,
                sub: `${m.content_performance.total_article_views} views • ${m.content_performance.pending_review} awaiting review`,
                icon: BookOpen,
                cls: m.content_performance.classification,
                src: m.content_performance.source,
                upd: m.content_performance.updated_at,
                tab: "technology_insights",
                exp: "Published Technology Insights articles and cumulative reader views.",
              },
              {
                title: "Code & Technical Health",
                value:
                  m.technical_health.robots_txt_ok === null
                    ? "Not Available"
                    : m.technical_health.robots_txt_ok && m.technical_health.sitemap_ok
                    ? "Healthy"
                    : "Needs Fix",
                sub:
                  m.technical_health.response_time_ms !== null
                    ? `Robots: ${m.technical_health.robots_txt_ok ? "OK" : "Missing"} • Sitemap: ${m.technical_health.sitemap_ok ? "OK" : "Missing"}`
                    : "Run Phase 4 baseline crawl",
                icon: CheckCircle2,
                cls: m.technical_health.classification,
                src: m.technical_health.source,
                upd: m.technical_health.updated_at,
                tab: "seo_intel",
                exp: "Verifies HTTPS, robots.txt, sitemap.xml reference, and server response speed.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() =>
                    setDrilldown({
                      title: card.title,
                      valueDisplay: card.value,
                      classification: card.cls,
                      source: card.src,
                      updatedAt: card.upd,
                      explanation: card.exp,
                      details: [{ label: "Current Status", value: card.sub }],
                      targetTab: card.tab,
                      targetLabel: "Open Detailed Module",
                    })
                  }
                  className="text-left p-5 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 transition-all space-y-2 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">{card.title}</span>
                    <Icon className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-xl font-black text-black">{card.value}</div>
                  <div className="text-[11px] text-slate-400">{card.sub}</div>
                  <div className="flex items-center justify-between pt-1">
                    <ClassificationPill type={card.cls} />
                    <span className="text-[10px] text-slate-500 truncate max-w-[120px]">{card.src}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 5: VISUAL CHARTS & TRENDS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Lead Generation Trends */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-blue-400" />
                <span>Lead Generation Trend ({range.toUpperCase()})</span>
              </h3>
              <p className="text-[11px] text-slate-400">Source: MySQL CRM (Verified)</p>
            </div>
            <ClassificationPill type="ACTUAL" />
          </div>
          {leadSeries.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Not Available — No CRM leads recorded in this date range yet.
            </div>
          ) : (
            <div className="h-40 flex items-end gap-1.5 pt-4 border-b border-slate-800 pb-2">
              {leadSeries.map((pt) => {
                const h = Math.max(8, Math.round((pt.count / maxLeadCount) * 100));
                return (
                  <div key={pt.day} className="flex-1 flex flex-col items-center gap-1 group" title={`${pt.day}: ${pt.count} lead(s)`}>
                    <span className="text-[10px] text-cyan-300 opacity-0 group-hover:opacity-100">{pt.count}</span>
                    <div className="w-full max-w-[24px] rounded-t bg-gradient-to-t from-blue-600 to-cyan-400" style={{ height: `${h}%` }} />
                    <span className="text-[9px] text-slate-500 truncate w-full text-center">{pt.day.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chart 2: Revenue & Cashflow Trends */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Income vs Expense Cashflow</span>
              </h3>
              <p className="text-[11px] text-slate-400">Source: MySQL Bank Ledger (Verified)</p>
            </div>
            <ClassificationPill type="ACTUAL" />
          </div>
          {cashSeries.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Not Available — No income/expense ledger entries in this range.
            </div>
          ) : (
            <div className="h-40 flex items-end gap-3 pt-4 border-b border-slate-800 pb-2">
              {cashSeries.map((c) => {
                const incH = Math.max(6, Math.round((Number(c.income) / maxCash) * 100));
                const expH = Math.max(6, Math.round((Number(c.expense) / maxCash) * 100));
                return (
                  <div key={c.month} className="flex-1 flex flex-col items-center gap-1" title={`${c.month}: In ₹${c.income} / Out ₹${c.expense}`}>
                    <div className="w-full h-28 flex items-end justify-center gap-1">
                      <div className="w-3 rounded-t bg-emerald-500" style={{ height: `${incH}%` }} />
                      <div className="w-3 rounded-t bg-rose-500" style={{ height: `${expH}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400">{c.month}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chart 3: SEO & Website Health History */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black">Website Health & SEO Score History</h3>
              <p className="text-[11px] text-slate-400">Source: Technical SEO Audit Runs</p>
            </div>
            <ClassificationPill type={seoHistory.length > 0 ? "CALCULATED" : "UNVERIFIED"} />
          </div>
          {seoHistory.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Not Available — Run a Technical SEO Audit to record historical website health scores.
            </div>
          ) : (
            <div className="h-32 flex items-end gap-2 pt-3 border-b border-slate-800 pb-2">
              {seoHistory.map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1" title={`${h.date}: ${h.score}/100`}>
                  <span className="text-[10px] text-indigo-300 font-bold">{h.score}</span>
                  <div className="w-full max-w-[28px] rounded-t bg-indigo-500" style={{ height: `${Math.max(10, h.score)}%` }} />
                  <span className="text-[9px] text-slate-500">{h.date.slice(5)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Chart 4: Competitor & Keyword Comparison */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-black">Competitor & Keyword Snapshot</h3>
              <p className="text-[11px] text-slate-400">Verified own ranks vs Estimated competitor visibility</p>
            </div>
            <ClassificationPill type={(data?.charts?.competitors || []).length > 0 ? "ESTIMATED" : "UNVERIFIED"} />
          </div>
          {(data?.charts?.competitors || []).length === 0 && (data?.charts?.keyword_rankings || []).length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Not Available — Add competitors or sync Google Search Console in Phase 4 SEO Intel to compare.
            </div>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto text-xs">
              {(data?.charts?.competitors || []).map((comp: any) => (
                <div key={comp.id} className="flex justify-between p-2 rounded-lg bg-slate-950 border border-slate-800">
                  <span className="text-black font-semibold">{comp.name}</span>
                  <span className="text-amber-300">
                    {comp.organic_visibility_index !== null ? `Visibility ${comp.organic_visibility_index} (ESTIMATED)` : "Crawl Pending"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3: IMPORTANT ALERTS & NOTIFICATIONS */}
      <section className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Important Alerts & Action Center ({filteredAlerts.length})</span>
            </h3>
            <p className="text-xs text-slate-400">
              Critical issues, security blocks, unanswered client emails, and website fixes prioritized for management.
            </p>
          </div>
          <input
            type="text"
            value={alertSearch}
            onChange={(e) => setAlertSearch(e.target.value)}
            placeholder="Search alerts..."
            className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black w-full md:w-64"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {alertCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => setAlertCategory(cat)}
              className={`px-3 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                alertCategory === cat
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-950 border border-slate-800 text-slate-300 hover:text-black"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredAlerts.length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-300 text-center">
            No alerts matching this filter. Everything looks clean.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-96 overflow-y-auto">
            {filteredAlerts.map((al) => (
              <div
                key={al.id}
                className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        al.severity === "critical"
                          ? "bg-rose-500/20 text-rose-300"
                          : al.severity === "high"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-blue-500/20 text-blue-300"
                      }`}
                    >
                      {al.category}
                    </span>
                    <span className="font-bold text-black">{al.title}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{al.status}</span>
                  </div>
                  <div className="text-slate-400">
                    <b>Impact:</b> {al.impact}
                  </div>
                  <div className="text-cyan-300">
                    <b>Recommended Action:</b> {al.recommended_action}
                  </div>
                </div>
                <button
                  onClick={() => onSelectTab(al.target_tab)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-blue-600 text-black text-[11px] font-semibold shrink-0 cursor-pointer"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 4: AI RECOMMENDATIONS (HIGH / MEDIUM / LOW) */}
      <section className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span>AI Recommendations (Business & Website Improvements)</span>
            </h3>
            <p className="text-xs text-slate-400">
              Evidence-based suggestions explaining the problem, why it matters, what to improve, and expected business benefit.
            </p>
          </div>
          <div className="flex gap-2">
            {(["high", "medium", "low"] as const).map((prio) => (
              <button
                key={prio}
                onClick={() => setRecPriorityTab(prio)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize cursor-pointer ${
                  recPriorityTab === prio
                    ? prio === "high"
                      ? "bg-rose-600 text-black"
                      : prio === "medium"
                      ? "bg-amber-600 text-black"
                      : "bg-blue-600 text-black"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-black"
                }`}
              >
                {prio} ({(recGroups[prio] || []).length})
              </button>
            ))}
            <input
              type="text"
              value={recSearch}
              onChange={(e) => setRecSearch(e.target.value)}
              placeholder="Filter..."
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black w-36"
            />
          </div>
        </div>

        {activeRecs.length === 0 ? (
          <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400 text-center">
            No {recPriorityTab} priority AI recommendations found. Run a live website crawl in AI SEO Intel to generate new evidence-backed actions.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeRecs.map((rec) => (
              <div key={rec.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-black text-sm">{rec.title}</div>
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 text-[10px] font-semibold shrink-0">
                    {rec.status}
                  </span>
                </div>
                <div className="text-slate-300">
                  <b>What is the problem?</b> {rec.problem_identified}
                </div>
                <div className="text-slate-400">
                  <b>Why does it matter?</b> {rec.reason_for_recommendation}
                </div>
                <div className="text-cyan-200">
                  <b>What should be improved?</b> {rec.suggested_solution}
                </div>
                <div className="text-emerald-300">
                  <b>Expected benefit:</b> {rec.expected_benefit}
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    disabled={busyId === rec.id}
                    onClick={() => handleRecStatus(rec.id, "Approved")}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black text-[11px] font-semibold cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    disabled={busyId === rec.id}
                    onClick={() => handleRecStatus(rec.id, "Completed")}
                    className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-black text-[11px] font-semibold cursor-pointer"
                  >
                    Mark Completed
                  </button>
                  <button
                    disabled={busyId === rec.id}
                    onClick={() => handleRecStatus(rec.id, "Rejected")}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-black text-[11px] font-semibold cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PRESERVED OVERVIEW MODULES: CANDIDATES & UPCOMING CELEBRATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-black">Interested Candidates & Job Applicants</h3>
              <p className="text-xs text-slate-400">
                {applicants.length} applicants across {vacancies.length} open vacancies
              </p>
            </div>
            <button
              onClick={() => onSelectTab("vacancies")}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>View All ({applicants.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {applicants.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">No applicants yet.</div>
          ) : (
            <div className="space-y-3">
              {applicants.slice(0, 4).map((app) => (
                <div
                  key={app.id}
                  className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-black">{app.full_name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300">
                        {String(app.status || "new").toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Role: <span className="text-slate-200">{app.vacancy_title}</span> • {app.email}
                    </div>
                  </div>
                  {app.status !== "selected" && (
                    <button
                      onClick={() => onSelectCandidate(app)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Select & Add to Team</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-slate-900/60 border border-slate-800 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-bold text-black">Upcoming Birthdays & Events</h3>
              <p className="text-xs text-slate-400">Auto email scheduled for 7:00 AM</p>
            </div>
            <button
              onClick={() => onSelectTab("wishes")}
              className="text-xs text-pink-400 hover:text-pink-300 font-semibold cursor-pointer"
            >
              Wish Center →
            </button>
          </div>
          <div className="space-y-3">
            {wishesList.slice(0, 4).map((u) => (
              <div
                key={u.id}
                className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-black">
                    {u.first_name} {u.last_name}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    DOB: {u.birthdate ? new Date(u.birthdate).toLocaleDateString() : "Not set"}
                  </div>
                </div>
                <button
                  onClick={() => onInstantWish(u, "birthday")}
                  className="px-2.5 py-1.5 rounded-lg bg-pink-600/20 hover:bg-pink-600 text-pink-300 hover:text-black text-[11px] font-semibold cursor-pointer"
                >
                  Send Wish
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* DRILL-DOWN DETAIL MODAL WHEN CLICKING ANY DASHBOARD CARD */}
      {drilldown && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <ClassificationPill type={drilldown.classification} />
                <h3 className="text-lg font-bold text-black mt-2">{drilldown.title}</h3>
              </div>
              <button
                onClick={() => setDrilldown(null)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-2xl font-black text-cyan-300">{drilldown.valueDisplay}</div>
            <p className="text-xs text-slate-300 leading-relaxed">{drilldown.explanation}</p>
            <div className="space-y-2 bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs">
              {drilldown.details.map((d, idx) => (
                <div key={idx} className="flex justify-between border-b border-slate-800/70 pb-1 last:border-none last:pb-0">
                  <span className="text-slate-400">{d.label}</span>
                  <span className="font-bold text-black">{d.value}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 text-[11px] text-slate-400">
                <span>Data Source</span>
                <span className="font-mono text-cyan-300">{drilldown.source}</span>
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Last Updated</span>
                <span>{formatUpdated(drilldown.updatedAt)}</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDrilldown(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const tab = drilldown.targetTab;
                  setDrilldown(null);
                  onSelectTab(tab);
                }}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
              >
                {drilldown.targetLabel} →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
