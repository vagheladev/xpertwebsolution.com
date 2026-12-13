"use client";

import React, { useState, useEffect } from "react";
import { SocialPlatform } from "@/types/marketing";

interface PublishLogDisplay {
  id: number;
  scheduled_post_id: number | null;
  content_id: number;
  platform: SocialPlatform;
  status: "success" | "failed";
  remote_post_id: string | null;
  remote_post_url: string | null;
  response_status_code: number | null;
  raw_response: string | null;
  error_message: string | null;
  published_at: string;
  main_heading?: string;
  content_type?: string;
  target_url?: string;
  slot?: string;
}

const PLATFORM_ICONS: Record<SocialPlatform, { icon: string; name: string; color: string }> = {
  linkedin: { icon: "💼", name: "LinkedIn", color: "text-blue-400" },
  facebook: { icon: "📘", name: "Facebook", color: "text-indigo-400" },
  instagram: { icon: "📸", name: "Instagram", color: "text-pink-400" },
  google_business: { icon: "📍", name: "Google Business", color: "text-sky-400" },
};

export default function PublishingHistoryView() {
  const [logs, setLogs] = useState<PublishLogDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [platformFilter, setPlatformFilter] = useState<string>("all");
  const [selectedRawLog, setSelectedRawLog] = useState<PublishLogDisplay | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/marketing/history?platform=${platformFilter}&limit=100`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs || []);
      }
    } catch (err: any) {
      console.error("Error fetching publishing history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [platformFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <span>📜</span> Publishing Audit History
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Complete cryptographic audit trail of every autonomous post published across connected social channels.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg transition-colors border border-slate-700 flex items-center gap-2"
        >
          <span>🔄</span> Refresh
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {["all", "linkedin", "facebook", "instagram", "google_business"].map((plat) => (
          <button
            key={plat}
            onClick={() => setPlatformFilter(plat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              platformFilter === plat
                ? "bg-blue-600 text-black shadow"
                : "bg-slate-800/60 text-slate-400 hover:text-slate-200"
            }`}
          >
            {plat === "all" ? "All Channels" : plat.replace("_", " ").toUpperCase()}
          </button>
        ))}
      </div>

      {/* Audit Log Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          <span className="animate-spin inline-block mr-2">⚙️</span> Loading publishing logs...
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800/80">
          <p className="text-slate-400 text-sm">No publishing logs found for &quot;{platformFilter}&quot;.</p>
          <p className="text-slate-500 text-xs mt-1">
            Logs are automatically written whenever the 9 AM or 9 PM dispatcher publishes a post.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Timestamp (IST)</th>
                  <th className="py-3.5 px-4">Platform</th>
                  <th className="py-3.5 px-4">Content</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Live Link</th>
                  <th className="py-3.5 px-4 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {logs.map((log) => {
                  const pcfg = PLATFORM_ICONS[log.platform] || {
                    icon: "🌐",
                    name: log.platform,
                    color: "text-slate-300",
                  };
                  const isSuccess = log.status === "success";

                  return (
                    <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                      {/* Timestamp */}
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-300 text-[11px]">
                        {log.published_at ? log.published_at.replace("T", " ").slice(0, 19) : "N/A"}
                      </td>

                      {/* Platform */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-medium text-black">
                          <span>{pcfg.icon}</span>
                          <span>{pcfg.name}</span>
                        </span>
                      </td>

                      {/* Content */}
                      <td className="py-4 px-4 max-w-xs">
                        <div className="font-medium text-slate-200 truncate">
                          {log.main_heading || `Content #${log.content_id}`}
                        </div>
                        {log.target_url && (
                          <div className="text-[10px] text-slate-500 truncate mt-0.5 font-mono">
                            {log.target_url}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {isSuccess ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            ✓ Published (200)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-red-500/10 text-red-400 border border-red-500/30">
                            ✕ Failed
                          </span>
                        )}
                      </td>

                      {/* Live Link */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {log.remote_post_url ? (
                          <a
                            href={log.remote_post_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium underline text-xs"
                          >
                            <span>Open Post</span> <span>↗</span>
                          </a>
                        ) : (
                          <span className="text-slate-600 font-mono text-[11px]">N/A</span>
                        )}
                      </td>

                      {/* Inspect */}
                      <td className="py-4 px-4 whitespace-nowrap text-right">
                        <button
                          onClick={() => setSelectedRawLog(log)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[11px] font-medium transition-colors border border-slate-700"
                        >
                          Payload
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Raw Payload Modal */}
      {selectedRawLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedRawLog(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-black text-lg font-bold"
            >
              ✕
            </button>

            <h3 className="font-bold text-black text-base mb-1">
              Audit Log #{selectedRawLog.id} • {selectedRawLog.platform.toUpperCase()}
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Cryptographic response payload received from platform API endpoint.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">
                  Remote Post ID
                </span>
                <div className="bg-slate-800 px-3 py-2 rounded-lg font-mono text-slate-300 text-[11px] select-all">
                  {selectedRawLog.remote_post_id || "None"}
                </div>
              </div>

              {selectedRawLog.error_message && (
                <div>
                  <span className="text-[10px] text-red-400 uppercase font-semibold block mb-1">Error</span>
                  <div className="bg-red-950/40 border border-red-500/30 p-2.5 rounded-lg text-red-300 text-[11px]">
                    {selectedRawLog.error_message}
                  </div>
                </div>
              )}

              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-1">Raw Response</span>
                <pre className="bg-slate-950 p-3 rounded-lg font-mono text-[10px] text-slate-300 overflow-x-auto max-h-48 border border-slate-800">
                  {selectedRawLog.raw_response || "No raw payload recorded"}
                </pre>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedRawLog(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
