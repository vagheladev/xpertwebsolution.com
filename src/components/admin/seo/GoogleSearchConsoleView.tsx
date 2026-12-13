"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Lock,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Key,
  ShieldCheck,
  Copy,
  Check,
  TrendingUp,
  MousePointer,
  Eye,
  BarChart3,
  Globe2,
  Unlink,
} from "lucide-react";

interface GscIntegration {
  id: number;
  provider: "google_search_console";
  property_id: string | null;
  property_name: string | null;
  client_id: string | null;
  hasClientSecret: boolean;
  hasRefreshToken: boolean;
  is_connected: boolean;
  token_expiry: string | null;
  last_synced_at: string | null;
  sync_status: string;
  last_error: string | null;
}

interface GscPerformanceRow {
  query?: string;
  page?: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

interface GscReport {
  isConnected: boolean;
  propertyId: string | null;
  startDate: string;
  endDate: string;
  totalClicks: number;
  totalImpressions: number;
  averageCtr: number;
  averagePosition: number;
  queries: GscPerformanceRow[];
  pages: GscPerformanceRow[];
  error?: string | null;
  verifiedSites?: string[];
}

export function GoogleSearchConsoleView() {
  const [integration, setIntegration] = useState<GscIntegration | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [authorizing, setAuthorizing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"queries" | "pages">("queries");
  const [dateRange, setDateRange] = useState<"7d" | "28d" | "90d">("28d");

  // Form inputs & status feedback
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [propertyId, setPropertyId] = useState("https://www.xpertwebsolution.com/");
  const [report, setReport] = useState<GscReport | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const redirectUri =
    typeof window !== "undefined"
      ? `${window.location.hostname === "xpertwebsolution.com" ? "https://www.xpertwebsolution.com" : window.location.origin}/api/seo/integrations/google/callback`
      : "https://www.xpertwebsolution.com/api/seo/integrations/google/callback";

  // Load integration info
  const loadIntegration = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/seo/integrations/google").then((r) => r.json());
      if (res.success && res.integration) {
        setIntegration(res.integration);
        setClientId(res.integration.client_id || "");
        if (res.integration.property_id) {
          setPropertyId(res.integration.property_id);
        }

        if (res.integration.is_connected) {
          loadPerformance(dateRange);
        }
      }
    } catch (err) {
      console.error("Failed to load GSC integration status:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load performance data from real Google Search Console API
  const loadPerformance = async (range: "7d" | "28d" | "90d") => {
    try {
      setSyncing(true);
      const today = new Date();
      const end = new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const days = range === "7d" ? 7 : range === "90d" ? 90 : 28;
      const start = new Date(today.getTime() - (days + 2) * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      const res = await fetch(`/api/seo/integrations/google/performance?startDate=${start}&endDate=${end}`).then((r) => r.json());
      if (res.success && res.report) {
        setReport(res.report);
        if (res.report.error) {
          setFeedback({ type: "error", message: res.report.error });
        }
      } else if (!res.success && res.error) {
        setFeedback({ type: "error", message: res.error });
      }
    } catch (err: any) {
      console.error("Failed to load GSC performance:", err);
      setFeedback({ type: "error", message: err.message || "Failed to load Search Console metrics." });
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const status = params.get("status");
      const err = params.get("error");
      if (status === "connected") {
        setFeedback({
          type: "success",
          message: "Google Search Console OAuth authorization succeeded! Syncing search performance metrics...",
        });
      } else if (err) {
        setFeedback({
          type: "error",
          message: `Google OAuth authorization failed: ${err}`,
        });
      }
    } catch {
      // Ignore query parsing failure
    }
    loadIntegration();
  }, []);

  const persistCredentials = async (): Promise<boolean> => {
    if (!clientId.trim()) {
      setFeedback({ type: "error", message: "Please enter a valid Google Client ID." });
      return false;
    }

    const res = await fetch("/api/seo/integrations/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: clientId.trim(),
        clientSecret: clientSecret.trim() ? clientSecret.trim() : undefined,
        propertyId: propertyId.trim() || "https://www.xpertwebsolution.com/",
        propertyName: "Xpert Web Solution",
      }),
    }).then((r) => r.json());

    if (res.success) {
      setClientSecret("");
      if (res.integration) {
        setIntegration(res.integration);
        setClientId(res.integration.client_id || clientId.trim());
      }
      return true;
    }

    setFeedback({ type: "error", message: res.error || "Failed to save credentials" });
    return false;
  };

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFeedback(null);
      const saved = await persistCredentials();
      if (saved) {
        setFeedback({
          type: "success",
          message: "Google Search Console credentials saved securely. Click 'Authorize with Google Account' to connect.",
        });
        await loadIntegration();
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: `Save error: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleAuthorizeOAuth = async () => {
    try {
      setAuthorizing(true);
      setFeedback(null);

      // Auto-save unsaved edits (Client ID, Client Secret, Property ID) before launching OAuth
      const hasChanges =
        clientId.trim() !== (integration?.client_id || "").trim() ||
        Boolean(clientSecret.trim()) ||
        propertyId.trim() !== (integration?.property_id || "").trim() ||
        !integration?.hasClientSecret;

      if (hasChanges) {
        if (!integration?.hasClientSecret && !clientSecret.trim()) {
          setFeedback({
            type: "error",
            message: "Please enter your Google Client Secret before authorizing.",
          });
          return;
        }
        const saved = await persistCredentials();
        if (!saved) return;
      }

      const res = await fetch("/api/seo/integrations/google/oauth?format=json").then((r) => r.json());
      if (res.success && res.authUrl) {
        window.location.href = res.authUrl;
      } else {
        setFeedback({
          type: "error",
          message: res.error || "Could not generate Google OAuth URL. Please verify your Client ID.",
        });
      }
    } catch (err: any) {
      setFeedback({ type: "error", message: `OAuth error: ${err.message}` });
    } finally {
      setAuthorizing(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm("Are you sure you want to disconnect Google Search Console? Live metrics will stop streaming until reconnected.")) {
      return;
    }

    try {
      setDisconnecting(true);
      const res = await fetch("/api/seo/integrations/google", {
        method: "DELETE",
      }).then((r) => r.json());

      if (res.success) {
        setReport(null);
        loadIntegration();
      } else {
        alert(res.error || "Failed to disconnect");
      }
    } catch (err: any) {
      alert(`Disconnect error: ${err.message}`);
    } finally {
      setDisconnecting(false);
    }
  };

  const copyRedirectUri = () => {
    navigator.clipboard.writeText(redirectUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
        <span className="text-sm">Connecting to Search Console service...</span>
      </div>
    );
  }

  const isConnected = integration?.is_connected;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-400" />
            <h3 className="text-lg font-bold text-black">Google Search Console Integration</h3>
            {isConnected ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Awaiting Authorization
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Enterprise OAuth 2.0 integration with real search query impressions, organic clicks, CTR, and average SERP positions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isConnected && (
            <button
              onClick={() => loadPerformance(dateRange)}
              disabled={syncing}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin text-blue-400" : ""}`} />
              <span>{syncing ? "Syncing..." : "Sync Real Data"}</span>
            </button>
          )}

          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-all"
          >
            <span>Google Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Zero Fabricated Metrics Guarantee Banner */}
      <div className="p-4 rounded-xl bg-slate-900/60 border border-cyan-500/20 flex items-start gap-3 text-xs text-slate-300">
        <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-semibold text-cyan-200">Strict Data Integrity Guarantee</p>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            In compliance with architectural standards, zero fabricated or simulated click metrics are rendered.
            All metrics stream exclusively from Google&apos;s official Search Analytics API once your Google Cloud OAuth Client is authenticated.
          </p>
        </div>
      </div>

      {/* Live OAuth / Error / Sync Feedback Banner */}
      {(feedback || integration?.last_error) && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
            feedback?.type === "success" && !integration?.last_error
              ? "bg-emerald-950/50 border-emerald-500/30 text-emerald-200"
              : "bg-rose-950/50 border-rose-500/30 text-rose-200"
          }`}
        >
          {feedback?.type === "success" && !integration?.last_error ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-1">
            <p className="font-semibold">
              {feedback?.message || integration?.last_error}
            </p>
            {integration?.last_error && feedback?.message && integration.last_error !== feedback.message && (
              <p className="text-[11px] opacity-90">{integration.last_error}</p>
            )}
          </div>
        </div>
      )}

      {/* Disconnected State / Setup View */}
      {!isConnected ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Step 1: Google Cloud Setup Guide */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-black flex items-center gap-2">
              <Key className="w-4 h-4 text-blue-400" />
              <span>OAuth 2.0 Setup Instructions</span>
            </h4>

            <ol className="space-y-3 text-xs text-slate-400 list-decimal list-inside">
              <li className="leading-relaxed">
                Open the{" "}
                <a
                  href="https://console.cloud.google.com/apis/library/searchconsole.googleapis.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-400 hover:underline"
                >
                  Google Cloud Console
                </a>{" "}
                and enable the <strong>Google Search Console API</strong>.
              </li>
              <li className="leading-relaxed">
                Go to <strong>Credentials &rarr; Create Credentials &rarr; OAuth client ID</strong>.
              </li>
              <li className="leading-relaxed">
                Select <strong>Web application</strong> as Application type.
              </li>
              <li className="leading-relaxed">
                Add this exact URL under <strong>Authorized redirect URIs</strong>:
                <div className="mt-2 p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-cyan-400 flex items-center justify-between gap-2 break-all">
                  <span>{redirectUri}</span>
                  <button
                    type="button"
                    onClick={copyRedirectUri}
                    className="p-1 hover:text-black shrink-0 cursor-pointer"
                    title="Copy URI"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </li>
              <li className="leading-relaxed">
                Paste your <strong>Client ID</strong> and <strong>Client Secret</strong> into the form on the right and click <strong>Authorize</strong>.
              </li>
            </ol>
          </div>

          {/* Step 2: Credentials Form */}
          <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5">
            <h4 className="text-sm font-bold text-black flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              <span>Configure OAuth Credentials</span>
            </h4>

            <form onSubmit={handleSaveCredentials} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Google Client ID <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="e.g. 123456789-abcdefgh.apps.googleusercontent.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-black placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Google Client Secret {integration?.hasClientSecret && <span className="text-emerald-400 font-normal">(Encrypted Secret Stored)</span>}
                </label>
                <input
                  type="password"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  placeholder={integration?.hasClientSecret ? "•••••••••••••••• (Leave blank to keep current secret)" : "Enter Google Client Secret"}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-black placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">
                  Target Search Console Property
                </label>
                <input
                  type="text"
                  value={propertyId}
                  onChange={(e) => setPropertyId(e.target.value)}
                  placeholder="https://xpertwebsolution.com/ or sc-domain:xpertwebsolution.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-black placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500 mt-1 block">
                  Must match the URL-prefix or Domain property verified in your Google Search Console account.
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    "https://www.xpertwebsolution.com/",
                    "https://xpertwebsolution.com/",
                    "sc-domain:xpertwebsolution.com",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setPropertyId(preset)}
                      className={`px-2 py-0.5 rounded-md font-mono text-[10px] border transition-colors cursor-pointer ${
                        propertyId.trim() === preset
                          ? "bg-blue-600/30 border-blue-400 text-blue-200"
                          : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={saving || authorizing}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Saving..." : "Save Credentials"}
                </button>

                {(integration?.client_id || clientId.trim()) && (
                  <button
                    type="button"
                    onClick={handleAuthorizeOAuth}
                    disabled={saving || authorizing}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{authorizing ? "Redirecting to Google..." : "Authorize with Google Account"}</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* Connected State / Live Performance View */
        <div className="space-y-6">
          {/* Active Connection Bar */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <span className="text-slate-400">Authenticated Property: </span>
                <span className="font-mono text-cyan-300 font-semibold">{integration?.property_id}</span>
              </div>
              <div className="hidden md:block text-slate-600">|</div>
              <div className="hidden md:block text-slate-400">
                Last Synced: <span className="text-slate-200">{integration?.last_synced_at ? new Date(integration.last_synced_at).toLocaleString() : "Just now"}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Date Range Selector */}
              <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
                {(["7d", "28d", "90d"] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      setDateRange(r);
                      loadPerformance(r);
                    }}
                    className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                      dateRange === r ? "bg-blue-600 text-black" : "text-slate-400 hover:text-black"
                    }`}
                  >
                    {r === "7d" ? "Last 7 Days" : r === "28d" ? "Last 28 Days" : "Last 3 Months"}
                  </button>
                ))}
              </div>

              <button
                onClick={handleDisconnect}
                disabled={disconnecting}
                title="Disconnect Google Search Console"
                className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all cursor-pointer"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Metric Cards (Real Google Search Console Data) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">Total Organic Clicks</span>
                <MousePointer className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-black tracking-tight">
                {(report?.totalClicks || 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">Authentic clicks from Google SERP</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">Total Impressions</span>
                <Eye className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-bold text-black tracking-tight">
                {(report?.totalImpressions || 0).toLocaleString()}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">SERP impressions in selected period</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">Average CTR</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-black tracking-tight">
                {report?.averageCtr || 0}%
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">Click-Through Rate</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium">Average Position</span>
                <BarChart3 className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-2xl font-bold text-black tracking-tight">
                {report?.averagePosition || 0}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 block">Weighted average Google rank</span>
            </div>
          </div>

          {/* Analytics Data Tables */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("queries")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === "queries"
                      ? "bg-blue-600 text-black"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Top Search Queries ({report?.queries?.length || 0})
                </button>
                <button
                  onClick={() => setActiveTab("pages")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    activeTab === "pages"
                      ? "bg-blue-600 text-black"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Top Landing Pages ({report?.pages?.length || 0})
                </button>
              </div>

              <span className="text-[11px] text-slate-500">
                Period: {report?.startDate} &rarr; {report?.endDate}
              </span>
            </div>

            {activeTab === "queries" ? (
              <div className="overflow-x-auto">
                {(!report?.queries || report.queries.length === 0) ? (
                  <div className="py-12 text-center text-slate-500 text-xs space-y-1">
                    <p className="font-semibold text-slate-400">No Query Data Recorded in This Window</p>
                    <p className="text-[11px]">
                      Google Search Console has not recorded search queries with clicks or impressions for this date range.
                      New keywords will appear here automatically as traffic grows.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-medium">
                        <th className="py-2.5 px-3">Top Search Query</th>
                        <th className="py-2.5 px-3 text-right">Clicks</th>
                        <th className="py-2.5 px-3 text-right">Impressions</th>
                        <th className="py-2.5 px-3 text-right">CTR</th>
                        <th className="py-2.5 px-3 text-right">Position</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                      {report.queries.map((q, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 font-sans font-medium text-slate-200">{q.query}</td>
                          <td className="py-2.5 px-3 text-right text-blue-400 font-bold">{q.clicks}</td>
                          <td className="py-2.5 px-3 text-right text-purple-400">{q.impressions.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right text-emerald-400">{q.ctr}%</td>
                          <td className="py-2.5 px-3 text-right text-amber-400">{q.position}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                {(!report?.pages || report.pages.length === 0) ? (
                  <div className="py-12 text-center text-slate-500 text-xs space-y-1">
                    <p className="font-semibold text-slate-400">No Page Impressions Recorded in This Window</p>
                    <p className="text-[11px]">
                      Google Search Console has not recorded page impressions for this date range yet.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-medium">
                        <th className="py-2.5 px-3">Indexed Page URL</th>
                        <th className="py-2.5 px-3 text-right">Clicks</th>
                        <th className="py-2.5 px-3 text-right">Impressions</th>
                        <th className="py-2.5 px-3 text-right">CTR</th>
                        <th className="py-2.5 px-3 text-right">Position</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                      {report.pages.map((p, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30">
                          <td className="py-2.5 px-3 text-slate-300 break-all">{p.page}</td>
                          <td className="py-2.5 px-3 text-right text-blue-400 font-bold">{p.clicks}</td>
                          <td className="py-2.5 px-3 text-right text-purple-400">{p.impressions.toLocaleString()}</td>
                          <td className="py-2.5 px-3 text-right text-emerald-400">{p.ctr}%</td>
                          <td className="py-2.5 px-3 text-right text-amber-400">{p.position}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
