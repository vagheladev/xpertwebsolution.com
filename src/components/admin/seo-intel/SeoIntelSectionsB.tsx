"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  FlaskConical,
  Globe2,
  Lightbulb,
  Play,
  Printer,
  RotateCcw,
  Save,
  Settings,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { DataIntegrityBadge, MissingDataNotice } from "./DataIntegrityBadge";
import { downloadInvoicePdf } from "@/lib/downloadPdf";

interface SectionsBProps {
  section: string;
  data: any;
  onRefresh: () => void;
  onCrawl: (url: string, opts?: { is_competitor?: boolean; run_pagespeed?: boolean }) => Promise<void>;
  onAction: (endpoint: string, method: string, body?: any) => Promise<any>;
  busy: boolean;
}

export function SeoIntelSectionsB({ section, data, onRefresh, onCrawl, onAction, busy }: SectionsBProps) {
  const [crawlUrl, setCrawlUrl] = useState("https://xpertwebsolution.com");
  const [briefKw, setBriefKw] = useState("Agentic AI Development");
  const [briefCountry, setBriefCountry] = useState("US");
  const [briefService, setBriefService] = useState("Agentic AI Development");

  const [expTitle, setExpTitle] = useState("");
  const [expWhat, setExpWhat] = useState("");
  const [expWhy, setExpWhy] = useState("");
  const [expUrl, setExpUrl] = useState("/services/agentic-ai");

  const [newCountryCode, setNewCountryCode] = useState("");
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryDomain, setNewCountryDomain] = useState("google.de");
  const [newCountryPrefix, setNewCountryPrefix] = useState("/de");

  const [selectedProvider, setSelectedProvider] = useState("google_pagespeed");
  const [providerKeyInput, setProviderKeyInput] = useState("");

  const [siteUrl, setSiteUrl] = useState("https://xpertwebsolution.com");
  const [siteBrand, setSiteBrand] = useState("Xpert Web Solution");
  const [siteFreq, setSiteFreq] = useState("15_days");
  const [siteIsPrimary, setSiteIsPrimary] = useState(true);
  const [siteCategories, setSiteCategories] = useState("IT Services, Custom Software Development, Agentic AI");
  const [siteServices, setSiteServices] = useState("Agentic AI Development, Custom ERP, Next.js Web Engineering");
  const [siteCustomDays, setSiteCustomDays] = useState("15");

  const pageAudits = data?.page_audits || [];
  const smoSnapshots = data?.smo_snapshots || [];
  const actualLeads = data?.actual_leads || {};
  const recommendations = data?.recommendations || [];
  const experiments = data?.experiments || [];
  const contentOpportunities = data?.content_opportunities || [];
  const aiAnalyses = data?.ai_analyses || [];
  const countries = data?.countries || [];
  const schedules = data?.schedules || [];
  const alerts = data?.alerts || [];
  const alertRules = data?.alert_rules || [];
  const websites = data?.websites || [];
  const reports = data?.reports || [];
  const providers = data?.providers || [];
  const dataAuditLogs = data?.data_audit_logs || [];
  const score = data?.score_breakdown;

  // Section 9: Technical SEO Audit
  if (section === "technical_audit") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Technical & On-Page SEO Audit + Core Web Vitals</span>
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await onCrawl(crawlUrl, { run_pagespeed: true });
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="url"
              value={crawlUrl}
              onChange={(e) => setCrawlUrl(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
              required
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              {busy ? "Crawling..." : "Crawl URL & Run PageSpeed"}
            </button>
          </form>
        </div>

        {pageAudits.length === 0 ? (
          <MissingDataNotice
            status="DATA_COLLECTION_PENDING"
            message="No crawl snapshots recorded yet. Run a live crawl above to inspect meta tags, H1-H3, Schema.org, ALT tags, HTTPS, robots.txt, sitemap, and speed."
          />
        ) : (
          <div className="space-y-4">
            {pageAudits.map((a: any) => (
              <div key={a.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-black font-mono">{a.page_url}</div>
                    <div className="text-xs text-slate-400">
                      HTTP {a.http_status ?? "N/A"} • {a.response_time_ms ?? "N/A"}ms • {a.word_count} words •{" "}
                      {a.is_competitor ? "Competitor" : "Primary Website"}
                    </div>
                  </div>
                  <DataIntegrityBadge
                    classification={a.data_classification}
                    confidence={a.confidence_level}
                    sourceProvider={a.source_provider}
                    collectedAt={a.collected_at}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">Title ({a.meta_title?.length || 0} chars):</span>
                    <div className="text-black font-medium truncate">{a.meta_title || "Missing"}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">H1 / H2 / Schema:</span>
                    <div className="text-black font-medium">
                      {(a.h1_tags || []).length} / {(a.h2_tags || []).length} / {(a.schema_types || []).join(", ") || "None"}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">Images Missing ALT:</span>
                    <div className="text-black font-medium">
                      {a.images_missing_alt} / {a.images_total}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-slate-400">Missing Elements:</span>
                    <div className="text-amber-300 font-medium">
                      {(a.missing_elements || []).join(", ") || "None"}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Section 10: Content Intelligence
  if (section === "content_intel") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>AI Content Opportunity Engine & Original Briefs</span>
          </h3>
          <p className="text-xs text-slate-400">
            Generate structured original briefs for missing country pages, service pages, technical guides, and FAQs. Never copies competitor text.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              value={briefKw}
              onChange={(e) => setBriefKw(e.target.value)}
              placeholder="Target Keyword"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            />
            <input
              type="text"
              value={briefService}
              onChange={(e) => setBriefService(e.target.value)}
              placeholder="Service Name"
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            />
            <select
              value={briefCountry}
              onChange={(e) => setBriefCountry(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            >
              {countries.map((c: any) => (
                <option key={c.country_code} value={c.country_code}>
                  {c.country_name}
                </option>
              ))}
            </select>
            <button
              disabled={busy}
              onClick={async () => {
                await onAction("/api/seo-intel/ai", "POST", {
                  action: "create_content_brief",
                  target_keyword: briefKw,
                  target_country: briefCountry,
                  service_name: briefService,
                  opportunity_type: "missing_country_page",
                });
                onRefresh();
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              Generate Content Brief
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {contentOpportunities.length === 0 ? (
            <MissingDataNotice
              status="DATA_COLLECTION_PENDING"
              message="No content briefs generated yet. Create a localized or service content brief above."
            />
          ) : (
            contentOpportunities.map((b: any) => (
              <div key={b.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-black text-sm">{b.suggested_title}</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono">
                    {b.target_country} • {b.search_intent}
                  </span>
                </div>
                <div className="text-slate-300">
                  <b>Headings:</b> {(b.recommended_headings || []).join(" → ")}
                </div>
                <div className="text-slate-400">
                  <b>Internal Links:</b> {(b.suggested_internal_links || []).join(", ")} • <b>CTA:</b> {b.recommended_cta}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Section 11: SMO Analysis
  if (section === "smo") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Share2 className="w-4 h-4 text-purple-400" />
                <span>Social Media Optimization (SMO) Intelligence</span>
              </h3>
              <p className="text-xs text-slate-400">
                Separate SMO Score: <b>{score?.smo_score !== null && score?.smo_score !== undefined ? `${score.smo_score}/100` : "Pending"}</b>.
                Note: Social media engagement builds brand visibility and referral traffic, and does not directly cause Google search rankings.
              </p>
            </div>
          </div>
        </div>

        {smoSnapshots.length === 0 ? (
          <MissingDataNotice
            status="DATA_COLLECTION_PENDING"
            message="Run a website or competitor crawl to detect public social links (Facebook, Instagram, LinkedIn, YouTube, X). Engagement metrics require official platform APIs."
          />
        ) : (
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Website</th>
                  <th className="p-3.5">Platform</th>
                  <th className="p-3.5">Detected Profile</th>
                  <th className="p-3.5">Engagement / Cadence</th>
                  <th className="p-3.5">Provenance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {smoSnapshots.map((s: any) => (
                  <tr key={s.id}>
                    <td className="p-3.5 font-bold text-black">{s.target_website}</td>
                    <td className="p-3.5 uppercase font-mono">{s.platform}</td>
                    <td className="p-3.5">
                      {s.profile_url ? (
                        <a href={s.profile_url} target="_blank" rel="noreferrer" className="text-cyan-400 underline">
                          {s.profile_url}
                        </a>
                      ) : (
                        <span className="text-slate-500">Not Detected in Public HTML</span>
                      )}
                    </td>
                    <td className="p-3.5 text-amber-300">
                      {s.followers_count !== null ? `${s.followers_count} followers` : s.missing_status || "API Connection Required"}
                    </td>
                    <td className="p-3.5">
                      <DataIntegrityBadge
                        classification={s.data_classification}
                        confidence={s.confidence_level}
                        sourceProvider={s.source_provider}
                        collectedAt={s.collected_at}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Recommended SMO Content Strategy (Section 6) */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h4 className="text-sm font-bold text-black">Recommended Social Content Opportunities (Xpert Web Solution)</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="font-bold text-cyan-300">LinkedIn & X Technical Posts</div>
              <p className="text-slate-400">Architecture diagrams for Agentic AI workflows, Enterprise RAG benchmarks, and Next.js performance wins.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="font-bold text-purple-300">YouTube & Short Walkthrough Videos</div>
              <p className="text-slate-400">2-minute Pharmacy ERP & School ERP live feature demos plus AI automation ROI breakdowns.</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
              <div className="font-bold text-emerald-300">Case Studies & Client Proof</div>
              <p className="text-slate-400">Industry-specific delivery spotlights linking directly to localized /us, /uk, /ca, /au, and /in service pages.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Section 12: Lead Generation Analysis
  if (section === "lead_gen") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <span>Actual Website Leads & Competitor Conversion Signals</span>
              </h3>
              <p className="text-xs text-slate-400">
                Xpert Web Solution inquiry counts are ACTUAL records from your CRM & conversion tables. Competitor lead-gen checks show OBSERVED public CTAs only — never invented conversion rates.
              </p>
            </div>
            <DataIntegrityBadge
              classification="ACTUAL"
              confidence="HIGH"
              sourceProvider="internal_mysql_crm"
              collectedAt={actualLeads.collected_at}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400">Total Verified Inquiries</div>
              <div className="text-2xl font-black text-black">{actualLeads.total_leads ?? 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400">Organic Search Inquiries</div>
              <div className="text-2xl font-black text-emerald-400">{actualLeads.organic_leads ?? 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400">Qualified Inquiries</div>
              <div className="text-2xl font-black text-blue-400">{actualLeads.qualified_leads ?? 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400">Converted Deals</div>
              <div className="text-2xl font-black text-amber-300">{actualLeads.converted_deals ?? 0}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-xs text-slate-400">Conversion / Organic %</div>
              <div className="text-lg font-black text-cyan-400">
                {actualLeads.inquiry_conversion_rate ?? "N/A"}% / {actualLeads.organic_share_percent ?? "N/A"}%
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-black uppercase">Actual Country-Wise & Service-Wise Leads</h4>
              {(actualLeads.by_country || []).map((c: any, idx: number) => (
                <div key={idx} className="flex justify-between text-xs border-b border-slate-800 pb-1">
                  <span className="font-mono text-cyan-300">{c.country_code}</span>
                  <span className="text-slate-200">
                    {c.leads} leads ({c.converted} converted)
                  </span>
                </div>
              ))}
              {(actualLeads.by_service || []).slice(0, 4).map((sv: any, idx: number) => (
                <div key={`sv-${idx}`} className="flex justify-between text-xs border-b border-slate-800 pb-1">
                  <span className="text-slate-300">{sv.service}</span>
                  <span className="text-emerald-300 font-semibold">{sv.count}</span>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-black uppercase">Observed Competitor Lead-Gen Signals</h4>
              {pageAudits.filter((a: any) => a.is_competitor).length === 0 ? (
                <p className="text-xs text-slate-400">Crawl competitor pages to inspect forms, WhatsApp/phone CTAs, and case studies.</p>
              ) : (
                pageAudits
                  .filter((a: any) => a.is_competitor)
                  .slice(0, 6)
                  .map((a: any) => (
                    <div key={a.id} className="text-xs border-b border-slate-800 pb-2">
                      <div className="font-bold text-cyan-300">{a.target_website}</div>
                      <div className="text-slate-400">
                        Contact Form: {String(Boolean(a.lead_gen_signals?.has_contact_form))} • Quote Form:{" "}
                        {String(Boolean(a.lead_gen_signals?.has_quote_form))} • WhatsApp:{" "}
                        {String(Boolean(a.lead_gen_signals?.has_whatsapp_cta))} • Likelihood:{" "}
                        <b>{a.lead_gen_signals?.inquiry_page_likelihood || "LOW"}</b>
                      </div>
                    </div>
                  ))
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <h4 className="text-xs font-bold text-black uppercase">Actual Leads by Landing Page</h4>
              {(actualLeads.by_landing_page || []).length === 0 ? (
                <p className="text-xs text-slate-400">No landing page attribution rows recorded yet.</p>
              ) : (
                actualLeads.by_landing_page.slice(0, 6).map((lp: any, i: number) => (
                  <div key={i} className="flex justify-between text-xs border-b border-slate-800 pb-1">
                    <span className="font-mono text-slate-300">{lp.page}</span>
                    <span className="text-emerald-300 font-bold">{lp.leads} leads</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Section 13: AI Recommendations & Experiments
  if (section === "ai_recommendations") {
    const latestAnalysis = aiAnalyses[0]?.answers_json;

    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>AI Competitor Intelligence, Action Plan & Experiments</span>
            </h3>
            <p className="text-xs text-slate-400">
              Evidence-based strategic analysis, approval-gated change management with backup/rollback, and 15/30/60/90-day experiment tracking.
            </p>
          </div>
          <button
            disabled={busy}
            onClick={async () => {
              await onAction("/api/seo-intel/ai", "POST", { action: "run_analysis", target_country: "GLOBAL" });
              onRefresh();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 text-black text-xs font-semibold cursor-pointer"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Generate AI Strategic Comparison</span>
          </button>
        </div>

        {/* AI 10+12 Questions */}
        {latestAnalysis && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 max-h-96 overflow-y-auto">
              <h4 className="text-sm font-bold text-black">10 Competitor Intelligence Questions</h4>
              {(latestAnalysis.competitor_intelligence_10 || []).map((q: any, i: number) => (
                <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-cyan-300">{q.question}</div>
                  <p className="text-slate-300">{q.answer}</p>
                  <div className="text-[10px] text-slate-500">
                    Status: {q.evidence_status} • Source: {q.source_reference}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 max-h-96 overflow-y-auto">
              <h4 className="text-sm font-bold text-black">12-Point Strategic Comparison</h4>
              {(latestAnalysis.strategic_comparison_12 || []).map((q: any, i: number) => (
                <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                  <div className="font-bold text-indigo-300">{q.question}</div>
                  <p className="text-slate-300">{q.answer}</p>
                  <div className="text-[10px] text-slate-500">
                    Status: {q.evidence_status} • Source: {q.source_reference}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {latestAnalysis?.long_term_learning && (
          <div className="p-4 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 text-xs space-y-1">
            <div className="font-bold text-indigo-300 uppercase tracking-wider text-[11px]">
              Long-Term AI Strategy Learning (Section 19L)
            </div>
            <p className="text-slate-200">{latestAnalysis.long_term_learning.summary}</p>
          </div>
        )}

        {/* Approval-Gated Action Plan */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-black">Action Plan & Change Management (With Backup & Rollback)</h4>
          {recommendations.length === 0 ? (
            <MissingDataNotice
              status="DATA_COLLECTION_PENDING"
              message="Run a live crawl in Section 9 to automatically generate evidence-backed SEO recommendations."
            />
          ) : (
            <div className="space-y-3">
              {recommendations.map((r: any) => (
                <div key={r.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 font-bold mr-2">
                        {r.priority}
                      </span>
                      <span className="font-bold text-black text-sm">{r.title}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 font-semibold">
                      {r.status}
                    </span>
                  </div>
                  <p className="text-slate-300">{r.suggested_solution}</p>
                  <div className="text-[11px] text-slate-400">
                    URL: <span className="font-mono text-cyan-300">{r.affected_url}</span> • Evidence:{" "}
                    {r.supporting_metric} ({r.source_reference}, {r.confidence_level})
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {["Approved", "In Progress", "Completed", "Verified", "Rejected"].map((st) => (
                      <button
                        key={st}
                        onClick={async () => {
                          await onAction("/api/seo-intel/ai", "POST", {
                            action: "update_recommendation",
                            id: r.id,
                            status: st,
                          });
                          onRefresh();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-200 text-[11px] cursor-pointer"
                      >
                        Mark {st}
                      </button>
                    ))}
                    {r.backup_id && (
                      <button
                        onClick={async () => {
                          await onAction("/api/seo-intel/ai", "POST", {
                            action: "rollback_recommendation",
                            id: r.id,
                          });
                          onRefresh();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 text-amber-300 text-[11px] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Rollback</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SEO Experiments */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-black flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-emerald-400" />
            <span>SEO Experiment & 15/30/60/90-Day Results Tracking</span>
          </h4>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!expTitle || !expWhat) return;
              await onAction("/api/seo-intel/ai", "POST", {
                action: "create_experiment",
                data: {
                  title: expTitle,
                  what_changed: expWhat,
                  why_changed: expWhy || "Evidence-based SEO improvement",
                  previous_condition: "Baseline before change",
                  new_condition: expWhat,
                  affected_url: expUrl,
                },
              });
              setExpTitle("");
              setExpWhat("");
              setExpWhy("");
              onRefresh();
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3"
          >
            <input
              type="text"
              placeholder="Experiment Title"
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <input
              type="text"
              placeholder="What changed"
              value={expWhat}
              onChange={(e) => setExpWhat(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <input
              type="text"
              placeholder="Affected URL"
              value={expUrl}
              onChange={(e) => setExpUrl(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-semibold cursor-pointer"
            >
              Log Experiment Baseline
            </button>
          </form>

          {experiments.map((exp: any) => (
            <div key={exp.id} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-black">
                  {exp.title} <span className="text-slate-400 font-mono">({exp.affected_url})</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    await onAction("/api/seo-intel/ai", "POST", { action: "evaluate_experiment", id: exp.id });
                    onRefresh();
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-black text-[11px] font-semibold cursor-pointer"
                >
                  Capture 15/30/60/90d Snapshot
                </button>
              </div>
              <div className="text-slate-400">
                Implemented: {new Date(exp.implemented_at).toLocaleDateString()} • Note: {exp.confounding_factors_note}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  Baseline: {exp.baseline_metrics?.actual_organic_leads ?? 0} org leads
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  Day 15: {exp.day_15_metrics ? `${exp.day_15_metrics.actual_organic_leads} org` : "Pending"}
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  Day 30: {exp.day_30_metrics ? `${exp.day_30_metrics.actual_organic_leads} org` : "Pending"}
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  Day 60: {exp.day_60_metrics ? `${exp.day_60_metrics.actual_organic_leads} org` : "Pending"}
                </div>
                <div className="p-2 rounded bg-slate-900 border border-slate-800">
                  Day 90: {exp.day_90_metrics ? `${exp.day_90_metrics.actual_organic_leads} org` : "Pending"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Section 14: Country Performance
  if (section === "country_performance") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-black flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-cyan-400" />
            <span>Country-Wise SEO Targeting & Localized Landing Pages</span>
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newCountryCode || !newCountryName) return;
              await onAction("/api/seo-intel/config", "POST", {
                action: "add_country",
                data: {
                  country_code: newCountryCode,
                  country_name: newCountryName,
                  search_engine_domain: newCountryDomain,
                  url_prefix: newCountryPrefix,
                },
              });
              setNewCountryCode("");
              setNewCountryName("");
              onRefresh();
            }}
            className="grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              placeholder="ISO Code (e.g. DE)"
              value={newCountryCode}
              onChange={(e) => setNewCountryCode(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <input
              type="text"
              placeholder="Country Name"
              value={newCountryName}
              onChange={(e) => setNewCountryName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <input
              type="text"
              placeholder="google.de"
              value={newCountryDomain}
              onChange={(e) => setNewCountryDomain(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            />
            <input
              type="text"
              placeholder="/de"
              value={newCountryPrefix}
              onChange={(e) => setNewCountryPrefix(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              Add Country
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {countries.map((c: any) => (
            <div key={c.id} className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-black">
                  {c.country_name} ({c.country_code})
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono">
                  {c.url_prefix}
                </span>
              </div>
              <div className="text-slate-400">Search Engine: {c.search_engine_domain}</div>
              <div className="text-slate-300">
                Sample Localized URL:{" "}
                <a
                  href={`${c.url_prefix}/${
                    c.country_code === "US"
                      ? "software-development"
                      : c.country_code === "GB"
                      ? "web-development"
                      : c.country_code === "CA"
                      ? "it-outsourcing"
                      : c.country_code === "AU"
                      ? "mobile-app-development"
                      : "php-development"
                  }`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-400 underline font-mono"
                >
                  Open Live Page
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Section 15: Scheduled Reports & Alerts
  if (section === "reports_scheduler") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Automated Monitoring Schedules, Alerts & Exports</span>
            </h3>
            <p className="text-xs text-slate-400">
              All exports enforce Central Data Integrity Guard: demo metrics are blocked and every row includes source, classification, timestamp, and confidence.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href="/api/seo-intel/reports?format=csv"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-black text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export CSV</span>
            </a>
            <a
              href="/api/seo-intel/reports?format=excel"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-black text-xs font-semibold"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export Excel (.xls)</span>
            </a>
            <button
              onClick={async () => {
                if (data?.demo_mode) {
                  alert("Production PDF export is blocked while DEMO MODE is active.");
                  return;
                }
                await downloadInvoicePdf(
                  "phase4-pdf-summary",
                  `xws-seo-intel-report-${new Date().toISOString().slice(0, 10)}.pdf`
                );
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Download PDF Report</span>
            </button>
          </div>
        </div>

        {/* Printable / PDF Executive Report Container */}
        <div id="phase4-pdf-summary" className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h4 className="text-sm font-bold text-black">Xpert Web Solution — Executive SEO & Competitor Intelligence Summary</h4>
              <div className="text-slate-400">Generated: {new Date().toLocaleString()} • Strictly verified production snapshot</div>
            </div>
            <div className="text-right font-mono text-cyan-300">
              SEO Score: {score?.total_score ?? "Pending"}/100 • SMO: {score?.smo_score ?? "Pending"}/100
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400">Actual Website Inquiries</div>
              <div className="text-lg font-bold text-black">{actualLeads?.total_leads ?? 0}</div>
              <div className="text-[10px] text-emerald-400">ACTUAL (CRM DB)</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400">Organic Inquiries</div>
              <div className="text-lg font-bold text-emerald-300">{actualLeads?.organic_leads ?? 0}</div>
              <div className="text-[10px] text-emerald-400">ACTUAL (CRM DB)</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400">Tracked Competitors</div>
              <div className="text-lg font-bold text-black">{(data?.competitors || []).length}</div>
              <div className="text-[10px] text-amber-300">OBSERVED / ESTIMATED</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-slate-400">Open Recommendations</div>
              <div className="text-lg font-bold text-black">{recommendations.length}</div>
              <div className="text-[10px] text-cyan-300">EVIDENCE-BACKED</div>
            </div>
          </div>
        </div>

        {/* Schedules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schedules.map((s: any) => (
            <div key={s.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-black">{s.label}</div>
                <div className="text-slate-400">
                  Every {s.interval_days} day(s) • Last Run:{" "}
                  {s.last_run_at ? new Date(s.last_run_at).toLocaleString() : "Never"}
                </div>
              </div>
              <button
                disabled={busy}
                onClick={async () => {
                  await onAction("/api/seo-intel/scheduler", "POST", {
                    action: "run_job",
                    job_key: s.job_key,
                  });
                  onRefresh();
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black font-semibold cursor-pointer shrink-0"
              >
                <Play className="w-3 h-3" />
                <span>Run Now</span>
              </button>
            </div>
          ))}
        </div>

        {/* Alerts Feed */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h4 className="text-sm font-bold text-black flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-400" />
            <span>Automated SEO & Competitor Alerts ({alerts.length})</span>
          </h4>
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-400">No active SEO alerts.</p>
          ) : (
            alerts.map((al: any) => (
              <div key={al.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex justify-between gap-3">
                <div>
                  <span className="font-bold text-black">{al.title}</span> —{" "}
                  <span className="text-slate-300">{al.message}</span>
                </div>
                {!al.is_read && (
                  <button
                    onClick={async () => {
                      await onAction("/api/seo-intel/scheduler", "POST", {
                        action: "mark_alert_read",
                        id: al.id,
                      });
                      onRefresh();
                    }}
                    className="text-cyan-400 hover:underline shrink-0 cursor-pointer"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {/* Stored Reports */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h4 className="text-sm font-bold text-black">Configurable Alert Thresholds</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {alertRules.map((rule: any) => (
              <div key={rule.rule_key} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-black">{rule.label}</div>
                  <div className="text-slate-400">
                    Threshold: {rule.threshold_value} {rule.threshold_unit} • Email: {rule.email_enabled ? "ON" : "OFF"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onAction("/api/seo-intel/scheduler", "POST", {
                      action: "update_alert_rule",
                      rule_key: rule.rule_key,
                      threshold_value: Number(rule.threshold_value),
                      email_enabled: !rule.email_enabled,
                      is_enabled: true,
                    });
                    onRefresh();
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-blue-600 text-slate-200 cursor-pointer shrink-0"
                >
                  Toggle Email
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Stored Reports */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
          <h4 className="text-sm font-bold text-black">Historical Generated Reports ({reports.length})</h4>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-400">Run a 15-day or 30-day job above to generate and archive a report snapshot.</p>
          ) : (
            reports.map((rep: any) => (
              <div key={rep.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex justify-between">
                <span>
                  <b>{rep.report_type}</b> ({rep.period_start} → {rep.period_end}) — {rep.target_website}
                </span>
                <span className="text-slate-400">{new Date(rep.created_at).toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // Section 16: Settings & API Integrations
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <h3 className="text-base font-bold text-black flex items-center gap-2">
          <Settings className="w-4 h-4 text-slate-300" />
          <span>Website Configuration & Encrypted API Integrations</span>
        </h3>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onAction("/api/seo-intel/config", "POST", {
              action: "upsert_website",
              data: {
                url: siteUrl,
                brand_name: siteBrand,
                is_primary: siteIsPrimary,
                business_categories: siteCategories.split(",").map((s) => s.trim()).filter(Boolean),
                services: siteServices.split(",").map((s) => s.trim()).filter(Boolean),
                monitoring_frequency: siteFreq,
                custom_interval_days: siteFreq === "custom" ? Number(siteCustomDays) || 15 : null,
              },
            });
            onRefresh();
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <input
            type="url"
            value={siteUrl}
            onChange={(e) => setSiteUrl(e.target.value)}
            placeholder="Website URL (Primary or Additional)"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
            required
          />
          <input
            type="text"
            value={siteBrand}
            onChange={(e) => setSiteBrand(e.target.value)}
            placeholder="Brand Name"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            required
          />
          <select
            value={siteFreq}
            onChange={(e) => setSiteFreq(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
          >
            <option value="7_days">Every 7 days</option>
            <option value="15_days">Every 15 days</option>
            <option value="30_days">Every 30 days</option>
            <option value="custom">Custom interval</option>
          </select>
          <input
            type="text"
            value={siteCategories}
            onChange={(e) => setSiteCategories(e.target.value)}
            placeholder="Business Categories (comma-separated)"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
          />
          <input
            type="text"
            value={siteServices}
            onChange={(e) => setSiteServices(e.target.value)}
            placeholder="Services (comma-separated)"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
          />
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={siteIsPrimary}
                onChange={(e) => setSiteIsPrimary(e.target.checked)}
              />
              Primary
            </label>
            {siteFreq === "custom" && (
              <input
                type="number"
                min={1}
                max={365}
                value={siteCustomDays}
                onChange={(e) => setSiteCustomDays(e.target.value)}
                className="w-20 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-black"
                placeholder="Days"
              />
            )}
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Website</span>
            </button>
          </div>
        </form>

        {websites.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {websites.map((w: any) => (
              <div key={w.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs flex justify-between items-center">
                <div>
                  <div className="font-bold text-black">
                    {w.brand_name}{" "}
                    {w.is_primary && <span className="ml-1 px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px]">PRIMARY</span>}
                  </div>
                  <div className="text-cyan-400 font-mono">{w.url}</div>
                </div>
                <span className="text-slate-400">{w.monitoring_frequency}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* API Provider Config */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-black">Configure External SEO / AI API Keys (AES-256-GCM Encrypted)</h4>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              await onAction("/api/seo-intel/scheduler", "POST", { action: "sync_gsc" });
              onRefresh();
            }}
            className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-semibold cursor-pointer"
          >
            Sync Google Search Console Now
          </button>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await onAction("/api/seo-intel/config", "POST", {
              action: "configure_provider",
              provider_key: selectedProvider,
              apiKey: providerKeyInput,
            });
            setProviderKeyInput("");
            onRefresh();
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        >
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
          >
            {providers.map((p: any) => (
              <option key={p.provider_key} value={p.provider_key}>
                {p.display_name} ({p.status})
              </option>
            ))}
          </select>
          <input
            type="password"
            value={providerKeyInput}
            onChange={(e) => setProviderKeyInput(e.target.value)}
            placeholder="Paste API Key / Token"
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black font-mono"
            required
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-semibold cursor-pointer"
          >
            Encrypt & Save API Key
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          {providers.map((p: any) => (
            <div key={p.provider_key} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-black">{p.display_name}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    p.is_configured
                      ? "bg-emerald-500/20 text-emerald-300"
                      : "bg-amber-500/20 text-amber-300"
                  }`}
                >
                  {p.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Quota Used Today: {p.daily_quota_used ?? 0} / {p.daily_quota_limit ?? "∞"}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Integrity Audit Log */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
        <h4 className="text-sm font-bold text-black flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-cyan-400" />
          <span>Central Data Integrity Engine Audit Log</span>
        </h4>
        <div className="max-h-60 overflow-y-auto space-y-1.5 text-xs">
          {dataAuditLogs.map((log: any) => (
            <div key={log.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex justify-between gap-2">
              <span>
                <b className="text-cyan-300">{log.validation_status}</b> • {log.metric_name} ({log.target_website}) —{" "}
                <span className="text-slate-400">{log.details}</span>
              </span>
              <span className="text-slate-500 shrink-0">{new Date(log.created_at).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
