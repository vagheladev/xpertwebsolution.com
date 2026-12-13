"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Copy,
  Clock,
  Send,
  Calendar,
  Layers,
  Search,
  Filter,
  Save,
  Trash2,
  AlertCircle,
  Loader2,
  Check,
  Share2,
  ExternalLink,
  Linkedin,
  Facebook,
  Instagram,
  Globe,
  Tag,
  Eye,
} from "lucide-react";
import { MarketingContent, ContentApprovalStatus, SocialPlatform, WORKFLOW_STATES } from "@/types/marketing";

interface ContentEditorViewProps {
  actorName?: string;
  onNavigateToCalendar?: () => void;
}

export function ContentEditorView({ actorName, onNavigateToCalendar }: ContentEditorViewProps) {
  const [contentList, setContentList] = useState<MarketingContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<MarketingContent | null>(null);
  const [activeTab, setActivePlatformTab] = useState<"linkedin" | "facebook" | "instagram" | "gmb">("linkedin");

  // Filtering
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleSlot, setScheduleSlot] = useState<"morning" | "evening" | "custom">("morning");
  const [scheduleDateTime, setScheduleDateTime] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  );
  const [selectedPlatforms, setSelectedPlatforms] = useState<SocialPlatform[]>([
    "linkedin",
    "facebook",
    "instagram",
    "google_business",
  ]);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketing/content?limit=50");
      const data = await res.json();
      if (data.success && data.content) {
        setContentList(data.content);
        if (!selectedPost && data.content.length > 0) {
          setSelectedPost(data.content[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load content list:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkflowAction = async (action: string, payload: any = {}) => {
    if (!selectedPost) return;
    setActionLoading(true);
    setActionFeedback(null);

    try {
      const res = await fetch("/api/marketing/content/approval", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({
          contentId: selectedPost.id,
          action,
          ...payload,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setActionFeedback(data.message);
        setTimeout(() => setActionFeedback(null), 3000);
        await fetchContent();
        if (data.content) {
          setSelectedPost(data.content);
        }
      } else {
        alert(data.error || "Action failed");
      }
    } catch (err: any) {
      alert("Request error: " + err.message);
    } finally {
      setActionLoading(false);
      setShowRejectModal(false);
      setShowScheduleModal(false);
    }
  };

  const handleSaveEdits = async () => {
    if (!selectedPost) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/marketing/content", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify(selectedPost),
      });
      const data = await res.json();
      if (data.success) {
        setActionFeedback("Post edits saved successfully");
        setTimeout(() => setActionFeedback(null), 3000);
        await fetchContent();
      }
    } catch (err: any) {
      alert("Save failed: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this marketing post?")) return;
    try {
      const res = await fetch(`/api/marketing/content?id=${id}`, {
        method: "DELETE",
        headers: { "x-actor-name": actorName || "Admin" },
      });
      const data = await res.json();
      if (data.success) {
        setContentList((prev) => prev.filter((c) => c.id !== id));
        if (selectedPost?.id === id) {
          setSelectedPost(null);
        }
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filteredList = contentList.filter((item) => {
    if (statusFilter !== "all" && item.status !== statusFilter) return false;
    if (searchQuery && !item.main_heading.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Editorial Command & Approval Workstation</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Review, edit, approve, reject, duplicate, or schedule posts across 9 strict workflow states.
          </p>
        </div>

        {actionFeedback && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>{actionFeedback}</span>
          </span>
        )}
      </div>

      {/* 9-State Pipeline Status Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setStatusFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            statusFilter === "all"
              ? "bg-slate-800 text-black border border-slate-700"
              : "bg-slate-900/60 hover:bg-slate-800 text-slate-400 border border-slate-800"
          }`}
        >
          All States ({contentList.length})
        </button>
        {WORKFLOW_STATES.map((st) => {
          const count = contentList.filter((c) => c.status === st.id).length;
          const isSelected = statusFilter === st.id;
          return (
            <button
              key={st.id}
              onClick={() => setStatusFilter(st.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? "bg-slate-800 text-black border border-slate-700"
                  : "bg-slate-900/60 hover:bg-slate-800 text-slate-400 border border-slate-800"
              }`}
            >
              <span>{st.label}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/40 text-[10px] font-mono">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Workstation Grid: Left Post List / Right Editorial Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Post Queue */}
        <div className="lg:col-span-5 space-y-3">
          {/* Search box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts by headline..."
              className="w-full pl-10 pr-4 py-2 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
            />
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-2 bg-slate-900/40 rounded-2xl border border-slate-800">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
              <span className="text-xs text-slate-400">Loading posts...</span>
            </div>
          ) : filteredList.length === 0 ? (
            <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
              <p className="text-xs font-bold text-slate-300">No posts in this filter.</p>
              <p className="text-[11px] text-slate-500">Change status pill or create new copy.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1">
              {filteredList.map((item) => {
                const isSelected = selectedPost?.id === item.id;
                const stateObj = WORKFLOW_STATES.find((s) => s.id === item.status) || WORKFLOW_STATES[0];

                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedPost(item)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isSelected
                        ? "bg-indigo-950/40 border-indigo-500/50 shadow-lg"
                        : "bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                        #{item.id} • {item.content_type.replace(/_/g, " ")}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${stateObj.color}`}>
                        {stateObj.label}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-black line-clamp-2 leading-snug">{item.main_heading}</h4>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                      <span>{item.created_by || "AI Synthesizer"}</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Editorial Workstation */}
        <div className="lg:col-span-7">
          {selectedPost ? (
            <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 shadow-xl">
              {/* Post Header & Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-black">Post #{selectedPost.id}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    {selectedPost.status}
                  </span>
                </div>

                {/* Workflow Actions Toolbar */}
                <div className="flex flex-wrap items-center gap-2">
                  {selectedPost.status !== "approved" && (
                    <button
                      onClick={() => handleWorkflowAction("approve")}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold transition-all cursor-pointer shadow-md"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {selectedPost.status !== "rejected" && (
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={actionLoading}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-bold transition-all cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  <button
                    onClick={() => setShowScheduleModal(true)}
                    disabled={actionLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-black text-xs font-bold transition-all cursor-pointer shadow-md"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Schedule</span>
                  </button>

                  <button
                    onClick={() => handleWorkflowAction("duplicate")}
                    disabled={actionLoading}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                    title="Duplicate Post"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(selectedPost.id)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete Post"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Rejection Alert (if rejected) */}
              {selectedPost.status === "rejected" && selectedPost.rejection_reason && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4" />
                    <span>Rejection Notice</span>
                  </div>
                  <p>{selectedPost.rejection_reason}</p>
                </div>
              )}

              {/* Approval Stamp (if approved) */}
              {selectedPost.status === "approved" && selectedPost.approved_by && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-400 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Approved by {selectedPost.approved_by}</span>
                  </span>
                  <span className="font-mono">{selectedPost.approved_at ? new Date(selectedPost.approved_at).toLocaleString() : ""}</span>
                </div>
              )}

              {/* Editable Headline */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">Main Headline</label>
                <input
                  type="text"
                  value={selectedPost.main_heading}
                  onChange={(e) => setSelectedPost({ ...selectedPost, main_heading: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-bold focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Platform Preview Switcher */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                  <button
                    onClick={() => setActivePlatformTab("linkedin")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "linkedin" ? "bg-blue-600 text-black" : "text-slate-400 hover:text-black"
                    }`}
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </button>
                  <button
                    onClick={() => setActivePlatformTab("facebook")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "facebook" ? "bg-blue-500 text-black" : "text-slate-400 hover:text-black"
                    }`}
                  >
                    <Facebook className="w-3.5 h-3.5" />
                    <span>Facebook</span>
                  </button>
                  <button
                    onClick={() => setActivePlatformTab("instagram")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "instagram" ? "bg-pink-600 text-black" : "text-slate-400 hover:text-black"
                    }`}
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </button>
                  <button
                    onClick={() => setActivePlatformTab("gmb")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "gmb" ? "bg-emerald-600 text-black" : "text-slate-400 hover:text-black"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Google Business</span>
                  </button>
                </div>

                {/* Platform Specific Caption Editor */}
                {activeTab === "linkedin" && (
                  <textarea
                    rows={10}
                    value={selectedPost.caption_linkedin}
                    onChange={(e) => setSelectedPost({ ...selectedPost, caption_linkedin: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-mono leading-relaxed focus:outline-none focus:border-blue-500"
                  />
                )}
                {activeTab === "facebook" && (
                  <textarea
                    rows={10}
                    value={selectedPost.caption_facebook}
                    onChange={(e) => setSelectedPost({ ...selectedPost, caption_facebook: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-sans leading-relaxed focus:outline-none focus:border-blue-500"
                  />
                )}
                {activeTab === "instagram" && (
                  <textarea
                    rows={10}
                    value={selectedPost.caption_instagram}
                    onChange={(e) => setSelectedPost({ ...selectedPost, caption_instagram: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-sans leading-relaxed focus:outline-none focus:border-pink-500"
                  />
                )}
                {activeTab === "gmb" && (
                  <textarea
                    rows={6}
                    value={selectedPost.caption_gmb}
                    onChange={(e) => setSelectedPost({ ...selectedPost, caption_gmb: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-sans leading-relaxed focus:outline-none focus:border-emerald-500"
                  />
                )}
              </div>

              {/* Destination URL & CTA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">CTA</span>
                  <input
                    type="text"
                    value={selectedPost.call_to_action}
                    onChange={(e) => setSelectedPost({ ...selectedPost, call_to_action: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200"
                  />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target URL</span>
                  <input
                    type="text"
                    value={selectedPost.target_url}
                    onChange={(e) => setSelectedPost({ ...selectedPost, target_url: e.target.value })}
                    className="w-full mt-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-mono"
                  />
                </div>
              </div>

              {/* Save Edits Action */}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end">
                <button
                  onClick={handleSaveEdits}
                  disabled={actionLoading}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black text-xs font-bold shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Edits</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-2">
              <p className="text-sm font-bold text-slate-300">Select a post from the list</p>
              <p className="text-xs text-slate-500">Choose any item from the left queue to open the editor.</p>
            </div>
          )}
        </div>
      </div>

      {/* Reject Reason Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0B132B] border border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <XCircle className="w-4 h-4 text-rose-400" />
              <span>Reject Marketing Post</span>
            </h3>
            <p className="text-xs text-slate-400">
              Provide feedback or a reason for rejecting this post so the copywriter can revise it.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. Tone too informal, revise headline to emphasize enterprise ERP capabilities..."
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-rose-500"
            />
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleWorkflowAction("reject", { reason: rejectReason })}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-black text-xs font-bold"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0B132B] border border-slate-800 p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-black flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <span>Schedule Post Publishing</span>
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Publishing Slot</label>
                <select
                  value={scheduleSlot}
                  onChange={(e) => setScheduleSlot(e.target.value as any)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black"
                >
                  <option value="morning">Morning Slot (09:00 AM Asia/Kolkata)</option>
                  <option value="evening">Evening Slot (09:00 PM Asia/Kolkata)</option>
                  <option value="custom">Custom Date &amp; Time</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Scheduled Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={scheduleDateTime}
                  onChange={(e) => setScheduleDateTime(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Channels</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: "linkedin", label: "LinkedIn Company" },
                    { id: "facebook", label: "Facebook Page" },
                    { id: "instagram", label: "Instagram Pro" },
                    { id: "google_business", label: "Google Business" },
                  ].map((p) => {
                    const isChecked = selectedPlatforms.includes(p.id as SocialPlatform);
                    return (
                      <label
                        key={p.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-950/60 border border-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedPlatforms([...selectedPlatforms, p.id as SocialPlatform]);
                            } else {
                              setSelectedPlatforms(selectedPlatforms.filter((pl) => pl !== p.id));
                            }
                          }}
                          className="w-3.5 h-3.5 accent-sky-500"
                        />
                        <span className="text-slate-300">{p.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => setShowScheduleModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() =>
                  handleWorkflowAction("schedule", {
                    slot: scheduleSlot,
                    scheduledAt: scheduleDateTime,
                    platforms: selectedPlatforms,
                  })
                }
                disabled={actionLoading || selectedPlatforms.length === 0}
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-black text-xs font-bold shadow-lg shadow-sky-600/30"
              >
                Confirm Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
