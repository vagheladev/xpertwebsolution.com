"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Trash2,
  Plus,
  Clock,
  Layers,
  ExternalLink,
  Loader2,
  Calendar,
  AlertCircle,
  FileCheck,
  Send,
  BookOpen,
} from "lucide-react";
import { MarketingTopic, TopicCategory } from "@/types/marketing";
import { TOPIC_CATEGORIES } from "@/lib/marketing-topics";

interface TopicResearchViewProps {
  actorName?: string;
  onSelectTopicForContent?: (topic: MarketingTopic) => void;
}

export function TopicResearchView({ actorName, onSelectTopicForContent }: TopicResearchViewProps) {
  const [topics, setTopics] = useState<MarketingTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [generating, setGenerating] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  // Generation Modal State
  const [genCategory, setGenCategory] = useState<TopicCategory>("agentic_ai");
  const [genSlot, setGenSlot] = useState<"morning" | "evening">("morning");
  const [genDate, setGenDate] = useState<string>(new Date().toISOString().split("T")[0]);

  useEffect(() => {
    fetchTopics();
  }, [selectedCategory]);

  const fetchTopics = async () => {
    setLoading(true);
    try {
      let url = "/api/marketing/topics";
      if (selectedCategory !== "all") {
        url += `?category=${selectedCategory}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (data.success && data.topics) {
        setTopics(data.topics);
      }
    } catch (err) {
      console.error("Failed to load topics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const res = await fetch("/api/marketing/topics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({
          action: "generate",
          category: genCategory,
          slot: genSlot,
          targetDate: genDate,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowGenerateModal(false);
        await fetchTopics();
      }
    } catch (err) {
      console.error("Topic generation failed:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch("/api/marketing/topics", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (data.success) {
        setTopics((prev) =>
          prev.map((t) => (t.id === id ? { ...t, status: status as any } : t))
        );
      }
    } catch (err) {
      console.error("Status update failed:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this research topic?")) return;
    try {
      const res = await fetch(`/api/marketing/topics?id=${id}`, {
        method: "DELETE",
        headers: {
          "x-actor-name": actorName || "Admin",
        },
      });
      const data = await res.json();
      if (data.success) {
        setTopics((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const filteredTopics = topics.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <span>AI Topic Research & Trend Verification</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Autonomous tech research across 10 core categories with search intent mapping, target audience definition, and verified citations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowGenerateModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-black font-bold text-xs shadow-lg shadow-sky-600/30 transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate AI Topics</span>
          </button>
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
            selectedCategory === "all"
              ? "bg-sky-500 text-black shadow-md shadow-sky-500/25"
              : "bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
          }`}
        >
          All Categories ({topics.length})
        </button>
        {TOPIC_CATEGORIES.map((c) => {
          const isSelected = selectedCategory === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isSelected
                  ? "bg-sky-500 text-black shadow-md shadow-sky-500/25"
                  : "bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Status Filter Bar */}
      <div className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-900/40 border border-slate-800/80 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <span>Status Filter:</span>
          {["all", "suggested", "approved", "rejected", "used"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold uppercase tracking-wider capitalize transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-slate-800 text-black border border-slate-700"
                  : "text-slate-400 hover:text-black"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="text-slate-500 text-[11px] font-mono">
          Showing {filteredTopics.length} of {topics.length} topics
        </div>
      </div>

      {/* Topics Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-12 space-y-3 bg-slate-900/40 rounded-2xl border border-slate-800">
          <Loader2 className="w-8 h-8 animate-spin text-sky-500" />
          <span className="text-sm font-medium text-slate-400">Loading researched marketing topics...</span>
        </div>
      ) : filteredTopics.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <BookOpen className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-sm font-bold text-slate-300">No topics found in this category.</p>
          <p className="text-xs text-slate-500">
            Click "Generate AI Topics" above to synthesize verified research concepts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredTopics.map((topic) => {
            const isApproved = topic.status === "approved";
            const isRejected = topic.status === "rejected";

            return (
              <div
                key={topic.id}
                className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 space-y-4 transition-all relative flex flex-col justify-between shadow-lg"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/20 text-sky-400 text-[10px] font-bold uppercase tracking-wider">
                        {topic.category.replace(/_/g, " ")}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400 text-[10px] font-bold uppercase tracking-wider">
                        {topic.search_intent}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400" />
                        <span>{topic.suggested_slot === "morning" ? "09:00 AM" : "09:00 PM"} IST</span>
                      </span>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        isApproved
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : isRejected
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}
                    >
                      {topic.status}
                    </span>
                  </div>

                  {/* Title & Suggested Headline */}
                  <div>
                    <h3 className="text-sm font-bold text-black leading-snug">{topic.suggested_heading}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 font-mono">Topic: {topic.topic}</p>
                  </div>

                  {/* Target Audience & Why it matters */}
                  <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1.5 text-xs">
                    <div className="flex items-start gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider shrink-0">
                        Audience:
                      </span>
                      <span className="text-slate-200 font-medium">{topic.target_audience}</span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider shrink-0">
                        Context:
                      </span>
                      <span className="text-slate-400 leading-relaxed text-[11px]">{topic.why_it_matters}</span>
                    </div>
                    <div className="flex items-start gap-1.5 pt-1 border-t border-slate-800/60">
                      <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider shrink-0">
                        CTA:
                      </span>
                      <span className="text-sky-300 font-medium text-[11px]">{topic.suggested_cta}</span>
                    </div>
                  </div>

                  {/* Sources & References */}
                  {topic.sources_and_references && topic.sources_and_references.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Verified Sources & References:
                      </p>
                      <ul className="text-[10px] text-slate-400 space-y-0.5 list-disc list-inside">
                        {topic.sources_and_references.map((src, i) => (
                          <li key={i} className="truncate">{src}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {!isApproved && (
                      <button
                        onClick={() => handleUpdateStatus(topic.id, "approved")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-[11px] font-bold transition-all cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Topic</span>
                      </button>
                    )}
                    {!isRejected && (
                      <button
                        onClick={() => handleUpdateStatus(topic.id, "rejected")}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-[11px] font-bold transition-all cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(topic.id)}
                    className="p-2 rounded-lg bg-slate-800/60 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 border border-slate-700/60 transition-all cursor-pointer"
                    title="Delete Topic"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate AI Topic Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl bg-[#0B132B] border border-slate-800 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-sky-400" />
                <span>Synthesize Technology Topic</span>
              </h3>
              <button
                onClick={() => setShowGenerateModal(false)}
                className="text-slate-400 hover:text-black"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Technology Category</label>
                <select
                  value={genCategory}
                  onChange={(e) => setGenCategory(e.target.value as TopicCategory)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500"
                >
                  {TOPIC_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Slot (IST)</label>
                  <select
                    value={genSlot}
                    onChange={(e) => setGenSlot(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500"
                  >
                    <option value="morning">Morning (09:00 AM)</option>
                    <option value="evening">Evening (09:00 PM)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Date</label>
                  <input
                    type="date"
                    value={genDate}
                    onChange={(e) => setGenDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-black font-bold text-xs shadow-lg shadow-sky-600/30 transition-all disabled:opacity-50"
                >
                  {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>Generate Topic</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
