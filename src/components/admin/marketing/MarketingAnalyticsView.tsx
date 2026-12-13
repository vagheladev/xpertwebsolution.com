"use client";

import React, { useState, useEffect } from "react";
import { SocialPlatform } from "@/types/marketing";

interface AnalyticsSummary {
  total_posts_tracked: number;
  total_impressions: number;
  total_reach: number;
  total_clicks: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
  avg_engagement_rate: number;
}

interface PlatformStat {
  platform: SocialPlatform;
  total_posts: number;
  total_impressions: number;
  total_reach: number;
  total_clicks: number;
  total_likes: number;
  total_comments: number;
  total_shares: number;
  avg_engagement_rate: number;
}

interface TopContentStat {
  id: number;
  main_heading: string;
  content_type: string;
  target_url: string;
  impressions: number;
  clicks: number;
  likes: number;
  engagement_rate: number;
}

interface UtmStat {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  total_campaign_posts: number;
  total_clicks: number;
}

const PLATFORM_CONFIGS: Record<SocialPlatform, { icon: string; name: string; color: string; border: string }> = {
  linkedin: { icon: "💼", name: "LinkedIn", color: "#0A66C2", border: "border-blue-500/30" },
  facebook: { icon: "📘", name: "Facebook", color: "#1877F2", border: "border-indigo-500/30" },
  instagram: { icon: "📸", name: "Instagram", color: "#E4405F", border: "border-pink-500/30" },
  google_business: { icon: "📍", name: "Google Business", color: "#4285F4", border: "border-sky-500/30" },
};

export default function MarketingAnalyticsView() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [platforms, setPlatforms] = useState<PlatformStat[]>([]);
  const [topContent, setTopContent] = useState<TopContentStat[]>([]);
  const [utmAttribution, setUtmAttribution] = useState<UtmStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/marketing/analytics");
      const data = await res.json();
      if (data.success) {
        setSummary(data.summary || null);
        setPlatforms(data.platforms || []);
        setTopContent(data.topContent || []);
        setUtmAttribution(data.utmAttribution || []);
      }
    } catch (err: any) {
      console.error("Error fetching analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleSync = async () => {
    try {
      setSyncing(true);
      const res = await fetch("/api/marketing/analytics", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        fetchAnalytics();
      }
    } catch (err: any) {
      alert("Failed to sync analytics: " + err.message);
    } finally {
      setSyncing(false);
    }
  };

  const totalEngagements = summary
    ? Number(summary.total_likes || 0) + Number(summary.total_comments || 0) + Number(summary.total_shares || 0)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <span>📈</span> Marketing Analytics &amp; UTM Tracking
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time engagement telemetry, reach, link clicks, and multi-channel attribution.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
          >
            🔄 Refresh
          </button>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-2"
          >
            {syncing ? (
              <>
                <span className="animate-spin">⚙️</span> Syncing Telemetry...
              </>
            ) : (
              <>
                <span>⚡</span> Sync Live Telemetry
              </>
            )}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {/* Posts */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 shadow">
          <span className="text-[11px] text-slate-400 block mb-1">Posts Tracked</span>
          <span className="text-2xl font-bold text-black">
            {summary?.total_posts_tracked ?? 0}
          </span>
          <span className="text-[10px] text-blue-400 block mt-1">Across 4 channels</span>
        </div>

        {/* Impressions */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 shadow">
          <span className="text-[11px] text-slate-400 block mb-1">Total Impressions</span>
          <span className="text-2xl font-bold text-emerald-400">
            {Number(summary?.total_impressions ?? 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-emerald-500 block mt-1">Global Views</span>
        </div>

        {/* Reach */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 shadow">
          <span className="text-[11px] text-slate-400 block mb-1">Unique Reach</span>
          <span className="text-2xl font-bold text-sky-400">
            {Number(summary?.total_reach ?? 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-sky-500 block mt-1">Unique Accounts</span>
        </div>

        {/* Clicks */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 shadow">
          <span className="text-[11px] text-slate-400 block mb-1">UTM Link Clicks</span>
          <span className="text-2xl font-bold text-purple-400">
            {Number(summary?.total_clicks ?? 0).toLocaleString()}
          </span>
          <span className="text-[10px] text-purple-400 block mt-1">Site Referrals</span>
        </div>

        {/* Engagement Rate */}
        <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 shadow col-span-2 md:col-span-1">
          <span className="text-[11px] text-slate-400 block mb-1">Avg Engagement</span>
          <span className="text-2xl font-bold text-amber-400">
            {Number(summary?.avg_engagement_rate ?? 0).toFixed(1)}%
          </span>
          <span className="text-[10px] text-slate-400 block mt-1">
            {totalEngagements} interactions
          </span>
        </div>
      </div>

      {/* Platform Breakdown Cards */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-200">Social Channel Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {(["linkedin", "facebook", "instagram", "google_business"] as SocialPlatform[]).map((plat) => {
            const cfg = PLATFORM_CONFIGS[plat];
            const pStat = platforms.find((p) => p.platform === plat);

            return (
              <div
                key={plat}
                className={`p-4 rounded-2xl bg-slate-900/60 border ${cfg.border} shadow`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xl">{cfg.icon}</span>
                  <span className="font-semibold text-black text-xs">{cfg.name}</span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Impressions:</span>
                    <span className="font-semibold text-slate-200">
                      {pStat?.total_impressions ? Number(pStat.total_impressions).toLocaleString() : "0"}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Link Clicks:</span>
                    <span className="font-semibold text-purple-400">{pStat?.total_clicks ?? 0}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Interactions:</span>
                    <span className="font-semibold text-amber-400">
                      {(pStat?.total_likes || 0) + (pStat?.total_comments || 0) + (pStat?.total_shares || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                    <span>Engagement:</span>
                    <span className="font-bold text-emerald-400">
                      {pStat?.avg_engagement_rate ? Number(pStat.avg_engagement_rate).toFixed(1) : "0.0"}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* UTM Campaign Attribution Table */}
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-bold text-black">UTM Campaign Traffic Attribution</h3>
            <p className="text-[11px] text-slate-400">
              Verified clicks and conversion sources generated by AI copywriting parameters.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">UTM Source</th>
                <th className="py-3 px-4">UTM Medium</th>
                <th className="py-3 px-4">UTM Campaign</th>
                <th className="py-3 px-4">Tracked Posts</th>
                <th className="py-3 px-4 text-right">Referral Clicks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {utmAttribution.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500 italic">
                    No UTM tracking traffic recorded yet.
                  </td>
                </tr>
              ) : (
                utmAttribution.map((u, i) => (
                  <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-blue-400">{u.utm_source || "social_ai"}</td>
                    <td className="py-3 px-4 font-mono text-slate-300">{u.utm_medium || "organic_social"}</td>
                    <td className="py-3 px-4 font-mono text-emerald-400">{u.utm_campaign || "daily_ai_marketing"}</td>
                    <td className="py-3 px-4 text-slate-300">{u.total_campaign_posts}</td>
                    <td className="py-3 px-4 text-right font-bold text-purple-400">{u.total_clicks}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Performing Content */}
      <div className="bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-sm font-bold text-black">Top Performing AI Posts</h3>
          <p className="text-[11px] text-slate-400">
            Posts ranked by click-through conversion and engagement rates.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Heading</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Impressions</th>
                <th className="py-3 px-4">Clicks</th>
                <th className="py-3 px-4 text-right">Engagement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {topContent.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500 italic">
                    No top content available yet. Click &quot;Sync Live Telemetry&quot; to populate.
                  </td>
                </tr>
              ) : (
                topContent.map((tc) => (
                  <tr key={tc.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-slate-200 max-w-xs truncate">
                      {tc.main_heading}
                    </td>
                    <td className="py-3 px-4 text-slate-400 capitalize">{tc.content_type?.replace("_", " ")}</td>
                    <td className="py-3 px-4 text-emerald-400 font-semibold">
                      {Number(tc.impressions).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-purple-400 font-semibold">{tc.clicks}</td>
                    <td className="py-3 px-4 text-right font-bold text-amber-400">
                      {Number(tc.engagement_rate).toFixed(1)}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
