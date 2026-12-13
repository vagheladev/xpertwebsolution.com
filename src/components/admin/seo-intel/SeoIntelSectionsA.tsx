"use client";

import React, { useState } from "react";
import {
  Activity,
  Award,
  Globe2,
  KeyRound,
  Link2,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { DataIntegrityBadge, MissingDataNotice } from "./DataIntegrityBadge";

interface SectionsAProps {
  section: string;
  data: any;
  onRefresh: () => void;
  onCrawl: (url: string, opts?: { is_competitor?: boolean; competitor_id?: number; competitor_name?: string; target_country?: string; run_pagespeed?: boolean }) => Promise<void>;
  onAction: (endpoint: string, method: string, body?: any) => Promise<any>;
  busy: boolean;
}

export function SeoIntelSectionsA({ section, data, onRefresh, onCrawl, onAction, busy }: SectionsAProps) {
  const [compName, setCompName] = useState("");
  const [compUrl, setCompUrl] = useState("");
  const [compGroup, setCompGroup] = useState<"global_it_top10" | "direct_seo_top10" | "country_top5">("direct_seo_top10");
  const [compCountry, setCompCountry] = useState("US");

  const [kwText, setKwText] = useState("");
  const [kwCountry, setKwCountry] = useState("US");
  const [kwIntent, setKwIntent] = useState("commercial");
  const [kwTargetUrl, setKwTargetUrl] = useState("/services");

  const score = data?.score_breakdown;
  const kpis = data?.kpis || {};
  const competitors = data?.competitors || [];
  const keywords = data?.keywords || [];
  const rankSnapshots = data?.rank_snapshots || [];
  const backlinks = data?.backlinks || [];
  const changes = data?.competitor_changes || [];
  const countries = data?.countries || [];
  const primarySite = (data?.websites || []).find((w: any) => w.is_primary) || data?.websites?.[0];

  if (section === "overview") {
    return (
      <div className="space-y-6">
        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>OVERALL SEO BENCHMARK</span>
              <Award className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-3xl font-black text-black">
              {score?.total_score !== null && score?.total_score !== undefined ? `${score.total_score}/100` : "Pending"}
            </div>
            <DataIntegrityBadge
              classification="CALCULATED"
              confidence={score?.confidence_level || "UNVERIFIED"}
              sourceProvider="internal_scoring_engine"
              collectedAt={score?.calculated_at}
              calculationFormula="Weighted across available verified components (not Google official score)"
            />
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>ACTUAL WEBSITE INQUIRIES</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-black text-black">{kpis.actual_website_inquiries ?? 0}</div>
            <div className="text-xs text-slate-400">
              Organic Inquiries: <span className="text-emerald-300 font-bold">{kpis.organic_inquiry_count ?? 0}</span>
            </div>
            <DataIntegrityBadge
              classification="ACTUAL"
              confidence="HIGH"
              sourceProvider="internal_mysql_crm"
              collectedAt={data?.actual_leads?.collected_at}
            />
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>TRACKED KEYWORDS / TOP 10</span>
              <Search className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-black text-black">
              {keywords.length}{" "}
              <span className="text-sm font-semibold text-slate-400">
                (Top3: {kpis.top_3_keywords ?? 0} / Top10: {kpis.top_10_keywords ?? 0})
              </span>
            </div>
            <DataIntegrityBadge
              classification={rankSnapshots.length > 0 ? "ACTUAL" : "UNVERIFIED"}
              confidence={rankSnapshots.length > 0 ? "MEDIUM" : "UNVERIFIED"}
              sourceProvider={rankSnapshots.length > 0 ? "gsc_or_serp" : "collection_pending"}
            />
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
              <span>OPEN RECOMMENDATIONS & ERRORS</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-black text-black">
              {kpis.pending_recommendations ?? 0}{" "}
              <span className="text-sm font-semibold text-rose-400">
                / {kpis.technical_errors_count ?? "N/A"} tech gaps
              </span>
            </div>
            <DataIntegrityBadge
              classification="OBSERVED"
              confidence={kpis.technical_errors_count !== null ? "HIGH" : "UNVERIFIED"}
              sourceProvider="public_crawler + ai_engine"
            />
          </div>
        </div>

        {/* Transparent 100-Point Scoring Breakdown */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-black">Transparent Benchmarking Breakdown (Out of 100)</h3>
              <p className="text-xs text-slate-400">{score?.benchmark_disclaimer}</p>
            </div>
            <button
              disabled={busy}
              onClick={() => onCrawl(primarySite?.url || "https://xpertwebsolution.com", { run_pagespeed: true })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-black text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} />
              <span>Run Live Baseline Crawl + PageSpeed</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Technical SEO", item: score?.technical_seo },
              { label: "On-Page SEO", item: score?.on_page_seo },
              { label: "Content Quality", item: score?.content_quality },
              { label: "Off-Page SEO", item: score?.off_page_seo },
              { label: "Keyword Visibility", item: score?.keyword_visibility },
              { label: "Conversion Opt.", item: score?.conversion_optimisation },
            ].map((b) => (
              <div key={b.label} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <div className="text-[11px] text-slate-400 font-semibold">{b.label}</div>
                <div className="text-lg font-black text-black">
                  {b.item?.unavailable || b.item?.score === null || b.item?.score === undefined
                    ? "N/A"
                    : `${b.item.score}/${b.item.max}`}
                </div>
                <div className="text-[10px] text-slate-500">
                  {b.item?.unavailable ? "Data Collection / API Required" : "Verified Input"}
                </div>
              </div>
            ))}
          </div>

          {score?.unavailable_components?.length > 0 && (
            <MissingDataNotice
              status="INSUFFICIENT_DATA"
              message={`Unavailable score components are never fabricated: ${score.unavailable_components.join(" • ")}`}
            />
          )}
        </div>

        {/* Country-wise Visibility & Quick Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-cyan-400" />
              <span>Target Country Coverage</span>
            </h3>
            <div className="space-y-2">
              {countries.map((c: any) => {
                const cComps = competitors.filter((x: any) => x.target_country === c.country_code).length;
                const cKws = keywords.filter((x: any) => x.target_country === c.country_code).length;
                return (
                  <div key={c.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <div>
                      <span className="font-bold text-black">{c.country_name}</span>{" "}
                      <span className="text-slate-400 font-mono">({c.url_prefix})</span>
                    </div>
                    <div className="text-slate-300">
                      Competitors: <b>{cComps}</b> • Keywords: <b>{cKws}</b>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>Recent Competitor Changes</span>
            </h3>
            {changes.length === 0 ? (
              <MissingDataNotice
                status="DATA_COLLECTION_PENDING"
                message="No competitor page diffs detected yet. Add competitors and run two crawl cycles to populate the Change Tracker."
              />
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {changes.slice(0, 8).map((ch: any) => (
                  <div key={ch.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-black">{ch.competitor_name}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] uppercase font-bold">
                        {ch.change_category}
                      </span>
                    </div>
                    <p className="text-slate-400">{ch.possible_seo_impact}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (section === "competitors" || section === "global_it" || section === "country_competitors") {
    const groupFilter =
      section === "global_it"
        ? "global_it_top10"
        : section === "country_competitors"
        ? "country_top5"
        : null;
    const filteredComps = groupFilter
      ? competitors.filter((c: any) => c.competitor_group === groupFilter)
      : competitors;

    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-black">
                {section === "global_it"
                  ? "Global Top 10 IT & Software Companies"
                  : section === "country_competitors"
                  ? "Country-Wise Top 5 Competitors"
                  : "Competitor Analysis, Discovery & Change Tracker"}
              </h3>
              <p className="text-xs text-slate-400">
                Competitor traffic & visibility metrics are strictly labeled ESTIMATED or OBSERVED — never verified internal data.
              </p>
            </div>
            <button
              disabled={busy}
              onClick={async () => {
                await onAction("/api/seo-intel/competitors", "POST", {
                  action: "discover",
                  country_code: compCountry,
                  competitor_group: groupFilter || compGroup,
                });
                onRefresh();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Auto-Discover via Google SERP ({compCountry})</span>
            </button>
          </div>

          {/* Add Competitor Form */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!compName || !compUrl) return;
              await onAction("/api/seo-intel/competitors", "POST", {
                name: compName,
                url: compUrl,
                competitor_group: groupFilter || compGroup,
                target_country: (groupFilter || compGroup) === "global_it_top10" ? "GLOBAL" : compCountry,
              });
              setCompName("");
              setCompUrl("");
              onRefresh();
            }}
            className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2"
          >
            <input
              type="text"
              placeholder="Competitor Name"
              value={compName}
              onChange={(e) => setCompName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <input
              type="url"
              placeholder="https://competitor.com"
              value={compUrl}
              onChange={(e) => setCompUrl(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
              required
            />
            <select
              value={groupFilter || compGroup}
              onChange={(e) => setCompGroup(e.target.value as any)}
              disabled={Boolean(groupFilter)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            >
              <option value="global_it_top10">Global Top 10 IT</option>
              <option value="direct_seo_top10">Direct SEO Top 10</option>
              <option value="country_top5">Country Top 5</option>
            </select>
            <select
              value={compCountry}
              onChange={(e) => setCompCountry(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            >
              <option value="GLOBAL">GLOBAL</option>
              {countries.map((c: any) => (
                <option key={c.country_code} value={c.country_code}>
                  {c.country_name} ({c.country_code})
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Competitor</span>
            </button>
          </form>
        </div>

        {filteredComps.length === 0 ? (
          <MissingDataNotice
            status="DATA_COLLECTION_PENDING"
            message="No competitors configured in this group yet. Add competitors manually above or configure Serper SERP API to discover real SERP competitors."
          />
        ) : (
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3.5">Competitor</th>
                  <th className="p-3.5">Group / Country</th>
                  <th className="p-3.5">Discovery</th>
                  <th className="p-3.5">Visibility / Overlap</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-200">
                {filteredComps.map((c: any) => (
                  <tr key={c.id} className="hover:bg-slate-800/30">
                    <td className="p-3.5">
                      <div className="font-bold text-black">{c.name}</div>
                      <div className="text-[11px] text-cyan-400 font-mono">{c.url}</div>
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                        {c.competitor_group}
                      </span>{" "}
                      <span className="text-slate-400">{c.target_country}</span>
                    </td>
                    <td className="p-3.5">{c.discovery_source}</td>
                    <td className="p-3.5 space-y-1">
                      <div>
                        Visibility:{" "}
                        {c.organic_visibility_index !== null ? `${c.organic_visibility_index}` : "Pending"} • Overlap:{" "}
                        {c.keyword_overlap_score !== null ? `${c.keyword_overlap_score}%` : "Pending"}
                      </div>
                      <DataIntegrityBadge
                        classification={c.visibility_classification || "UNVERIFIED"}
                        confidence={c.visibility_source ? "MEDIUM" : "UNVERIFIED"}
                        sourceProvider={c.visibility_source || "manual_or_pending"}
                      />
                    </td>
                    <td className="p-3.5 text-right space-x-2">
                      <button
                        disabled={busy}
                        onClick={() =>
                          onCrawl(c.url, {
                            is_competitor: true,
                            competitor_id: c.id,
                            competitor_name: c.name,
                            target_country: c.target_country,
                          })
                        }
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-600 text-black text-[11px] cursor-pointer"
                      >
                        Crawl Now
                      </button>
                      <button
                        onClick={async () => {
                          await onAction(`/api/seo-intel/competitors?id=${c.id}`, "DELETE");
                          onRefresh();
                        }}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/30 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  if (section === "keywords" || section === "keyword_gap" || section === "rank_tracking") {
    return (
      <div className="space-y-6">
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <div>
            <h3 className="text-base font-bold text-black">
              {section === "keyword_gap"
                ? "Competitor Keyword Gap Analysis"
                : section === "rank_tracking"
                ? "Country-Wise Rank Tracking & Movement History"
                : "Target Keyword Research & Country Mapping"}
            </h3>
            <p className="text-xs text-slate-400">
              Own rankings come from Google Search Console (ACTUAL) or SERP API; competitor rankings are ESTIMATED.
            </p>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!kwText) return;
              await onAction("/api/seo-intel/keywords", "POST", {
                keyword: kwText,
                target_country: kwCountry,
                search_intent: kwIntent,
                target_url: kwTargetUrl,
              });
              setKwText("");
              onRefresh();
            }}
            className="grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              placeholder="Target Keyword (e.g. Custom ERP US)"
              value={kwText}
              onChange={(e) => setKwText(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black sm:col-span-2"
              required
            />
            <select
              value={kwCountry}
              onChange={(e) => setKwCountry(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            >
              {countries.map((c: any) => (
                <option key={c.country_code} value={c.country_code}>
                  {c.country_code}
                </option>
              ))}
            </select>
            <select
              value={kwIntent}
              onChange={(e) => setKwIntent(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-black"
            >
              <option value="commercial">Commercial</option>
              <option value="transactional">Transactional</option>
              <option value="informational">Informational</option>
              <option value="navigational">Navigational</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Track Keyword</span>
            </button>
          </form>
        </div>

        {section === "keyword_gap" && rankSnapshots.length === 0 && (
          <MissingDataNotice
            status="API_CONNECTION_REQUIRED"
            message="Keyword Gap Analysis compares competitor ranking keywords against yours. Connect Semrush, Ahrefs, or Google SERP API in Section 16 to populate verified gap opportunities."
          />
        )}

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Keyword</th>
                <th className="p-3.5">Country</th>
                <th className="p-3.5">Intent</th>
                <th className="p-3.5">Target URL</th>
                <th className="p-3.5">Latest Position / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {keywords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    No target keywords tracked yet. Add your primary service keywords above.
                  </td>
                </tr>
              ) : (
                keywords.map((k: any) => {
                  const snap = rankSnapshots.find((s: any) => s.keyword_id === k.id && !s.is_competitor);
                  return (
                    <tr key={k.id}>
                      <td className="p-3.5 font-semibold text-black">{k.keyword}</td>
                      <td className="p-3.5 font-mono">{k.target_country}</td>
                      <td className="p-3.5 capitalize">{k.search_intent}</td>
                      <td className="p-3.5 font-mono text-cyan-400">{k.target_url || "/"}</td>
                      <td className="p-3.5">
                        {snap ? (
                          <div className="space-y-1">
                            <span>Pos #{snap.position ?? "N/A"}</span>
                            <DataIntegrityBadge
                              classification={snap.data_classification}
                              confidence={snap.confidence_level}
                              sourceProvider={snap.source_provider}
                              collectedAt={snap.collected_at}
                            />
                          </div>
                        ) : (
                          <span className="text-amber-300 text-[11px]">Data Collection Pending / GSC Required</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Section 8: Backlink Analysis
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
        <h3 className="text-base font-bold text-black flex items-center gap-2">
          <Link2 className="w-4 h-4 text-blue-400" />
          <span>Backlink Profile, Referring Domains & Link Opportunities</span>
        </h3>
        <p className="text-xs text-slate-400">
          Backlink counts, referring domains, anchor text, and new/lost link velocity require Ahrefs or Semrush API integration. Never estimated or fabricated locally.
        </p>
      </div>

      {backlinks.length === 0 ? (
        <MissingDataNotice
          status="API_CONNECTION_REQUIRED"
          message="Connect Ahrefs or Semrush API in Section 16 (Settings & API Integrations) to retrieve verified referring domains, anchor distribution, and competitor backlink gap targets."
        />
      ) : (
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="p-3.5">Website</th>
                <th className="p-3.5">Backlinks</th>
                <th className="p-3.5">Referring Domains</th>
                <th className="p-3.5">New / Lost</th>
                <th className="p-3.5">Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-200">
              {backlinks.map((b: any) => (
                <tr key={b.id}>
                  <td className="p-3.5 font-bold text-black">{b.target_website}</td>
                  <td className="p-3.5">{b.total_backlinks ?? "N/A"}</td>
                  <td className="p-3.5">{b.referring_domains ?? "N/A"}</td>
                  <td className="p-3.5">
                    +{b.new_backlinks ?? 0} / -{b.lost_backlinks ?? 0}
                  </td>
                  <td className="p-3.5">
                    <DataIntegrityBadge
                      classification={b.data_classification}
                      confidence={b.confidence_level}
                      sourceProvider={b.source_provider}
                      collectedAt={b.collected_at}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
