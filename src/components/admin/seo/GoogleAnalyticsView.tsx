"use client";

import React, { useState, useEffect } from "react";
import {
  Activity,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Save,
  RefreshCw,
  Send,
  MessageCircle,
  PhoneCall,
  UserCheck,
  FileSpreadsheet,
  Globe,
  ExternalLink,
  Layers,
  Sparkles,
} from "lucide-react";

interface Ga4Config {
  id: number;
  provider: "google_analytics_4";
  measurementId: string | null;
  propertyName: string | null;
  hasApiSecret: boolean;
  isConnected: boolean;
  trackForms: boolean;
  trackDemos: boolean;
  trackWhatsApp: boolean;
  lastSyncedAt: string | null;
}

interface ConversionEventRecord {
  id: number;
  event_name: string;
  page_path: string;
  traffic_source: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  session_id: string | null;
  ip_address: string | null;
  payload: Record<string, any> | null;
  created_at: string;
}

interface ConversionMetrics {
  totalConversions: number;
  leadsCount: number;
  demosCount: number;
  quotesCount: number;
  whatsAppCount: number;
  byEvent: Record<string, number>;
  bySource: Record<string, number>;
  topPages: Array<{ page_path: string; count: number }>;
  recentEvents: ConversionEventRecord[];
}

export function GoogleAnalyticsView() {
  const [config, setConfig] = useState<Ga4Config | null>(null);
  const [metrics, setMetrics] = useState<ConversionMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  // Form fields
  const [measurementId, setMeasurementId] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [propertyName, setPropertyName] = useState("Xpert Web Solution GA4");
  const [trackForms, setTrackForms] = useState(true);
  const [trackDemos, setTrackDemos] = useState(true);
  const [trackWhatsApp, setTrackWhatsApp] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [configRes, metricsRes] = await Promise.all([
        fetch("/api/seo/integrations/ga4").then((r) => r.json()),
        fetch("/api/seo/conversion-events?days=30&limit=50").then((r) => r.json()),
      ]);

      if (configRes.success && configRes.config) {
        setConfig(configRes.config);
        setMeasurementId(configRes.config.measurementId || "");
        setPropertyName(configRes.config.propertyName || "Xpert Web Solution GA4");
      }

      if (metricsRes.success && metricsRes.metrics) {
        setMetrics(metricsRes.metrics);
      }
    } catch (err) {
      console.error("Failed to load GA4 & Conversion metrics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!measurementId.trim() || !measurementId.trim().toUpperCase().startsWith("G-")) {
      alert("Please enter a valid Google Analytics 4 Measurement ID starting with 'G-'.");
      return;
    }

    try {
      setSaving(true);
      const res = await fetch("/api/seo/integrations/ga4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          measurementId: measurementId.trim().toUpperCase(),
          apiSecret: apiSecret.trim() ? apiSecret.trim() : undefined,
          propertyName,
        }),
      }).then((r) => r.json());

      if (res.success) {
        alert("GA4 configuration saved successfully!");
        setApiSecret("");
        loadData();
      } else {
        alert(`Error: ${res.error || "Failed to save GA4 configuration"}`);
      }
    } catch (err: any) {
      alert(`Save error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleTestEvent = async () => {
    try {
      setTesting(true);
      const res = await fetch("/api/seo/conversion-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventName: "generate_lead",
          pagePath: "/contact",
          trafficSource: "organic",
          utmSource: "google",
          utmMedium: "organic",
          payload: {
            test: true,
            projectType: "Agentic AI Development",
            budget: "$10k - $25k",
            note: "Dispatched from Admin Verification Console",
          },
        }),
      }).then((r) => r.json());

      if (res.success) {
        await loadData();
      } else {
        alert(res.error || "Failed to send test event");
      }
    } catch (err: any) {
      alert(`Test error: ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
        <span className="text-sm">Loading Google Analytics & Conversion metrics...</span>
      </div>
    );
  }

  const isConnected = config?.isConnected;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-black">Google Analytics 4 & Conversion Tracking</h3>
            {isConnected ? (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> GA4 Active ({config?.measurementId})
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Setup Required
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real conversion event engine tracking contact inquiries, quotation requests, software demos, and WhatsApp intents into MySQL <code className="text-cyan-300">seo_conversion_events</code>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleTestEvent}
            disabled={testing}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-semibold transition-all disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className={`w-3.5 h-3.5 ${testing ? "animate-spin" : ""}`} />
            <span>{testing ? "Logging..." : "Test Event Trigger"}</span>
          </button>

          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <span>Open GA4 Dashboard</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Conversion Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <span className="text-[11px] text-slate-400 font-medium block mb-1">Total Conversions</span>
          <div className="text-2xl font-bold text-black tracking-tight">
            {(metrics?.totalConversions || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Recorded in last 30 days</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Contact Leads</span>
            <UserCheck className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-blue-400 tracking-tight">
            {(metrics?.leadsCount || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">generate_lead events</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Demo Requests</span>
            <Layers className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-purple-400 tracking-tight">
            {(metrics?.demosCount || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">request_demo events</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-400 font-medium">Quote Inquiries</span>
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 tracking-tight">
            {(metrics?.quotesCount || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">request_quote events</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] text-slate-400 font-medium">WhatsApp / Calls</span>
            <MessageCircle className="w-3.5 h-3.5 text-green-400" />
          </div>
          <div className="text-2xl font-bold text-green-400 tracking-tight">
            {(metrics?.whatsAppCount || 0).toLocaleString()}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">whatsapp_click events</span>
        </div>
      </div>

      {/* Two Column Configuration & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: GA4 Configuration Form */}
        <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
          <h4 className="text-sm font-bold text-black flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>GA4 Measurement Configuration</span>
          </h4>

          <form onSubmit={handleSaveConfig} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Measurement ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={measurementId}
                onChange={(e) => setMeasurementId(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-black placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono text-xs uppercase"
                required
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Found in Google Analytics Admin &rarr; Data Streams &rarr; Web stream details.
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1">
                Measurement Protocol API Secret {config?.hasApiSecret && <span className="text-emerald-400 font-normal">(Encrypted Secret Stored)</span>}
              </label>
              <input
                type="password"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                placeholder={config?.hasApiSecret ? "•••••••••••••••• (Leave blank to keep current secret)" : "Optional: for server-side event dispatch"}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-black placeholder-slate-600 focus:outline-none focus:border-blue-500 font-mono text-xs"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Allows secure server-side dispatch to GA4 when contact forms are submitted.
              </span>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Automatic Event Tracking Pipeline
              </label>

              <div className="space-y-2">
                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">Contact Form Leads</div>
                    <div className="text-[10px] text-slate-400">Dispatches `generate_lead` on form completion</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={trackForms}
                    onChange={(e) => setTrackForms(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">Software Product Demos</div>
                    <div className="text-[10px] text-slate-400">Dispatches `request_demo` for School / Pharmacy ERP</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={trackDemos}
                    onChange={(e) => setTrackDemos(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/60 text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">WhatsApp & Direct Calls</div>
                    <div className="text-[10px] text-slate-400">Dispatches `whatsapp_click` & `contact_intent`</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={trackWhatsApp}
                    onChange={(e) => setTrackWhatsApp(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 bg-slate-900 border-slate-700"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : "Save GA4 Settings"}</span>
            </button>
          </form>
        </div>

        {/* Right: Conversion Attribution & Top Converting Pages */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-black flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Conversion Attribution by Source</span>
            </h4>

            {(!metrics?.bySource || Object.keys(metrics.bySource).length === 0) ? (
              <p className="text-xs text-slate-500 py-3">No traffic source conversions recorded in this period.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(metrics.bySource).map(([src, cnt]) => (
                  <div key={src} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">{src}</span>
                    <span className="text-lg font-bold text-black mt-0.5 block">{cnt}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-black flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>Top Converting Landing Pages</span>
            </h4>

            {(!metrics?.topPages || metrics.topPages.length === 0) ? (
              <p className="text-xs text-slate-500 py-3">No page conversion events registered yet.</p>
            ) : (
              <div className="space-y-2">
                {metrics.topPages.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs font-mono">
                    <span className="text-slate-200">{p.page_path}</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20">
                      {p.count} conversions
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Real-time Conversion Event Stream Table */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h4 className="text-sm font-bold text-black flex items-center gap-2">
            <Activity className="w-4 h-4 text-purple-400" />
            <span>Live Conversion Event Stream (MySQL <code className="text-cyan-300 font-mono">seo_conversion_events</code>)</span>
          </h4>
          <span className="text-[11px] text-slate-400">
            Showing latest {metrics?.recentEvents?.length || 0} conversion records
          </span>
        </div>

        {(!metrics?.recentEvents || metrics.recentEvents.length === 0) ? (
          <div className="py-12 text-center text-slate-500 text-xs space-y-1">
            <p className="font-semibold text-slate-400">Zero Conversion Events Recorded Yet</p>
            <p className="text-[11px]">
              Click "Test Event Trigger" above or submit a real contact inquiry to view real-time logging here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-medium">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Event Name</th>
                  <th className="py-2.5 px-3">Page Path</th>
                  <th className="py-2.5 px-3">Source / UTM</th>
                  <th className="py-2.5 px-3">Session / IP</th>
                  <th className="py-2.5 px-3">Payload Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                {metrics.recentEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                      {new Date(ev.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded-md font-bold uppercase text-[10px] ${
                        ev.event_name === "generate_lead"
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/30"
                          : ev.event_name === "whatsapp_click"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                          : ev.event_name === "request_demo"
                          ? "bg-purple-500/10 text-purple-400 border border-purple-500/30"
                          : "bg-slate-800 text-slate-300 border border-slate-700"
                      }`}>
                        {ev.event_name}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300">{ev.page_path}</td>
                    <td className="py-2.5 px-3 text-slate-400">
                      <span className="text-cyan-400 font-semibold">{ev.traffic_source}</span>
                      {ev.utm_source && <span className="text-slate-500"> ({ev.utm_source})</span>}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 text-[10px]">
                      {ev.ip_address || "anonymous"}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400 max-w-xs truncate">
                      {ev.payload ? JSON.stringify(ev.payload) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
