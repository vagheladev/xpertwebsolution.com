"use client";

import React, { useState, useEffect } from "react";
import { ScheduleSlot, PublishStatus, SocialPlatform } from "@/types/marketing";

interface ScheduledPostDisplay {
  id: number;
  content_id: number;
  image_id: number | null;
  slot: ScheduleSlot;
  scheduled_at: string;
  platforms: SocialPlatform[];
  status: PublishStatus;
  attempts: number;
  max_retries: number;
  last_attempt_at: string | null;
  error_message: string | null;
  created_at: string;
  main_heading?: string;
  short_description?: string;
  content_type?: string;
  target_url?: string;
  image_file_path?: string;
  image_thumbnail_url?: string;
}

interface ScheduledPostsViewProps {
  actorName?: string;
}

const PLATFORM_ICONS: Record<SocialPlatform, { icon: string; label: string; color: string }> = {
  linkedin: { icon: "💼", label: "LinkedIn", color: "text-blue-400" },
  facebook: { icon: "📘", label: "Facebook", color: "text-indigo-400" },
  instagram: { icon: "📸", label: "Instagram", color: "text-pink-400" },
  google_business: { icon: "📍", label: "GMB", color: "text-sky-400" },
};

export default function ScheduledPostsView({ actorName }: ScheduledPostsViewProps) {
  const [posts, setPosts] = useState<ScheduledPostDisplay[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dispatching, setDispatching] = useState(false);
  const [dispatchResult, setDispatchResult] = useState<any>(null);
  const [istTime, setIstTime] = useState<string>("Loading IST clock...");

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/marketing/scheduler/posts?status=${filterStatus}`);
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts || []);
      }
    } catch (err: any) {
      console.error("Error fetching scheduled posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchIstInfo = async () => {
    try {
      const res = await fetch("/api/marketing/scheduler/dispatcher");
      const data = await res.json();
      if (data.success && data.ist) {
        setIstTime(`${data.ist.fullString} (Next Slot: ${data.ist.nextSlotTime})`);
      }
    } catch {
      // fallback
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchIstInfo();
    const interval = setInterval(fetchIstInfo, 30000);
    return () => clearInterval(interval);
  }, [filterStatus]);

  const handleRunDispatcher = async (forcePostId?: number) => {
    try {
      setDispatching(true);
      setDispatchResult(null);

      const res = await fetch("/api/marketing/scheduler/dispatcher", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "AdminUser",
        },
        body: JSON.stringify({ forcePostId }),
      });

      const data = await res.json();
      setDispatchResult(data);
      fetchPosts();
    } catch (err: any) {
      setDispatchResult({ success: false, error: err.message });
    } finally {
      setDispatching(false);
    }
  };

  const handleCancelPost = async (id: number) => {
    if (!confirm("Are you sure you want to cancel and remove this scheduled post?")) return;

    try {
      const res = await fetch(`/api/marketing/scheduler/posts?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchPosts();
      }
    } catch (err: any) {
      alert("Failed to cancel post: " + err.message);
    }
  };

  const morningCount = posts.filter((p) => p.slot === "morning").length;
  const eveningCount = posts.filter((p) => p.slot === "evening").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-5 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-black flex items-center gap-2">
            <span>⏱️</span> Dual-Slot Scheduled Queue & Dispatcher
          </h2>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Server Clock:</span>
            <span className="font-mono text-emerald-400 font-medium">{istTime}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchPosts}
            disabled={loading}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors border border-slate-700"
          >
            🔄 Refresh
          </button>
          <button
            onClick={() => handleRunDispatcher()}
            disabled={dispatching}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-xs font-semibold rounded-lg shadow-md transition-all flex items-center gap-2"
          >
            {dispatching ? (
              <>
                <span className="animate-spin">⚙️</span> Dispatching...
              </>
            ) : (
              <>
                <span>🚀</span> Run Dispatcher Now
              </>
            )}
          </button>
        </div>
      </div>

      {/* Dispatcher Live Result Toast */}
      {dispatchResult && (
        <div
          className={`p-4 rounded-xl border text-xs flex justify-between items-center ${
            dispatchResult.success
              ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
              : "bg-red-950/40 border-red-500/30 text-red-300"
          }`}
        >
          <div>
            <span className="font-bold">
              {dispatchResult.success ? "Dispatcher Run Complete:" : "Dispatcher Error:"}
            </span>{" "}
            Processed {dispatchResult.processedCount || 0} posts | Published: {dispatchResult.publishedCount || 0} | Failed:{" "}
            {dispatchResult.failedCount || 0}
          </div>
          <button onClick={() => setDispatchResult(null)} className="text-slate-400 hover:text-black">
            ✕
          </button>
        </div>
      )}

      {/* Dual Slots Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Morning Slot */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-amber-500/20 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-2xl">
                🌅
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-black text-base">Morning Slot (09:00 AM IST)</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    Slot A
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Core Focus: AI Solutions, Agentic AI, Architecture & Cloud Innovations
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-amber-400">{morningCount}</span>
              <span className="text-[10px] text-slate-500 block">queued</span>
            </div>
          </div>
        </div>

        {/* Evening Slot */}
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-indigo-500/20 relative overflow-hidden">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-2xl">
                🌙
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-black text-base">Evening Slot (09:00 PM IST)</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                    Slot B
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Core Focus: Enterprise ERP, Pharmacy ERP, Custom Software & Digital Transformation
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-indigo-400">{eveningCount}</span>
              <span className="text-[10px] text-slate-500 block">queued</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {["all", "scheduled", "publishing", "published", "failed"].map((st) => (
          <button
            key={st}
            onClick={() => setFilterStatus(st)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterStatus === st
                ? "bg-blue-600 text-black shadow"
                : "bg-slate-800/60 text-slate-400 hover:text-slate-200"
            }`}
          >
            {st.charAt(0).toUpperCase() + st.slice(1)}
          </button>
        ))}
      </div>

      {/* Queue Table */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          <span className="animate-spin inline-block mr-2">⚙️</span> Loading scheduled posts...
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12 bg-slate-900/40 rounded-2xl border border-slate-800/80">
          <p className="text-slate-400 text-sm">No scheduled posts found for filter &quot;{filterStatus}&quot;.</p>
          <p className="text-slate-500 text-xs mt-1">
            Approve content in the Content Editor to schedule new daily broadcasts.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Slot & Time (IST)</th>
                  <th className="py-3.5 px-4">Content</th>
                  <th className="py-3.5 px-4">Platforms</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Attempts</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {posts.map((post) => {
                  const isScheduled = post.status === "scheduled";
                  const isPublished = post.status === "published";
                  const isFailed = post.status === "failed";

                  return (
                    <tr key={post.id} className="hover:bg-slate-800/30 transition-colors">
                      {/* Slot & Time */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{post.slot === "morning" ? "🌅" : "🌙"}</span>
                          <div>
                            <span className="font-semibold text-black block">
                              {post.scheduled_at ? post.scheduled_at.replace("T", " ").slice(0, 16) : "N/A"}
                            </span>
                            <span className="text-[10px] text-slate-400 capitalize">{post.slot} Slot</span>
                          </div>
                        </div>
                      </td>

                      {/* Content Info */}
                      <td className="py-4 px-4 max-w-xs">
                        <div className="font-medium text-slate-200 truncate">
                          {post.main_heading || `Content #${post.content_id}`}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">
                          {post.short_description || "Ready for distribution"}
                        </div>
                      </td>

                      {/* Platforms */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          {post.platforms.map((plat) => {
                            const pcfg = PLATFORM_ICONS[plat] || { icon: "🌐", label: plat };
                            return (
                              <span
                                key={plat}
                                title={pcfg.label}
                                className="w-6 h-6 rounded-md bg-slate-800 flex items-center justify-center text-xs border border-slate-700"
                              >
                                {pcfg.icon}
                              </span>
                            );
                          })}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {isPublished ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            ✓ Published
                          </span>
                        ) : isScheduled ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/30">
                            ⏱ Scheduled
                          </span>
                        ) : isFailed ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-red-500/10 text-red-400 border border-red-500/30">
                            ✕ Failed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">
                            ⚙️ {post.status}
                          </span>
                        )}
                      </td>

                      {/* Attempts */}
                      <td className="py-4 px-4 whitespace-nowrap font-mono text-slate-400 text-xs">
                        {post.attempts} / {post.max_retries}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isScheduled && (
                            <button
                              onClick={() => handleRunDispatcher(post.id)}
                              className="px-2.5 py-1 bg-blue-600/80 hover:bg-blue-600 text-black rounded text-[11px] font-medium transition-colors"
                            >
                              Publish Now
                            </button>
                          )}
                          <button
                            onClick={() => handleCancelPost(post.id)}
                            className="px-2 py-1 bg-slate-800 hover:bg-red-950/60 text-slate-400 hover:text-red-400 rounded text-[11px] font-medium transition-colors border border-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Crontab Setup Helper */}
      <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
        <span className="font-semibold text-slate-300">Server Automation Dispatcher Cron:</span>
        <div className="bg-slate-950 px-3 py-2 rounded font-mono text-emerald-400 text-[11px] select-all border border-slate-800">
          */5 * * * * node /var/www/xpertwebsolution.com/scripts/daily_marketing_scheduler.cjs &gt;&gt; /var/log/marketing_scheduler.log 2&gt;&amp;1
        </div>
        <p className="text-[11px] text-slate-500">
          The background runner evaluates Asia/Kolkata timestamps every 5 minutes and automatically triggers posts matching the 09:00 AM &amp; 09:00 PM slots.
        </p>
      </div>
    </div>
  );
}
