"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Edit,
  Trash2,
  Copy,
  Plus,
  Calendar,
  Sparkles,
  ShieldCheck,
  Check,
  X,
} from "lucide-react";
import { Article, ArticleStatus } from "@/types/insights";

interface EditorialDashboardViewProps {
  onNavigateToGenerator: () => void;
  onNavigateToReview: (articleId?: number) => void;
}

export function EditorialDashboardView({
  onNavigateToGenerator,
  onNavigateToReview,
}: EditorialDashboardViewProps) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [stats, setStats] = useState({
    total_articles: 0,
    published_articles: 0,
    pending_review_articles: 0,
    draft_articles: 0,
    scheduled_articles: 0,
    total_views: 0,
  });
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.append("status", statusFilter);
      if (searchQuery.trim()) params.append("search", searchQuery.trim());

      const res = await fetch(`/api/insights/articles?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setArticles(data.articles || []);
        if (data.stats) setStats(data.stats);
      }
    } catch (err) {
      console.error("Failed to load articles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handlePublishNow = async (id: number) => {
    if (!confirm("Are you sure you want to publish this article directly to live routes?")) return;
    setActionLoading(id);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: id, action: "publish" }),
      });
      const data = await res.json();
      if (data.success) {
        await loadData();
      } else {
        alert(data.error || "Failed to publish");
      }
    } catch (err) {
      console.error("Publish error:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDuplicate = async (id: number) => {
    setActionLoading(id);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId: id, action: "duplicate" }),
      });
      const data = await res.json();
      if (data.success) {
        await loadData();
      }
    } catch (err) {
      console.error("Duplicate error:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(`Delete article #${id}? This cannot be undone.`)) return;
    setActionLoading(id);
    try {
      const res = await fetch(`/api/insights/articles/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        await loadData();
      }
    } catch (err) {
      console.error("Delete error:", err);
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: ArticleStatus) => {
    switch (status) {
      case "published":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> Live Published
          </span>
        );
      case "pending_review":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 animate-pulse">
            <AlertTriangle className="w-3 h-3" /> Pending Review
          </span>
        );
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
            <ShieldCheck className="w-3 h-3" /> Approved
          </span>
        );
      case "scheduled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            <Clock className="w-3 h-3" /> Scheduled
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <X className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-700/50 text-slate-300 border border-slate-600/50">
            <FileText className="w-3 h-3" /> Draft
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Fast Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-black tracking-tight">Technology Insights & Technical Editorial</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Transform trending architecture topics into E-E-A-T compliant technical articles with strict human review guardrails.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadData()}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={onNavigateToGenerator}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-black shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Generate New Article
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Articles</div>
          <div className="text-2xl font-black text-black mt-1">{stats.total_articles}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">In repository</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-emerald-500/20">
          <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Published
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{stats.published_articles}</div>
          <div className="text-[11px] text-emerald-500/70 mt-0.5">Live on public URLs</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-amber-500/30">
          <div className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> Review Queue
          </div>
          <div className="text-2xl font-black text-amber-400 mt-1">{stats.pending_review_articles}</div>
          <div className="text-[11px] text-amber-500/70 mt-0.5">Requires approval</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Drafts</div>
          <div className="text-2xl font-black text-slate-300 mt-1">{stats.draft_articles}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Unfinished work</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-indigo-500/20">
          <div className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
            <Clock className="w-3 h-3" /> Scheduled
          </div>
          <div className="text-2xl font-black text-indigo-400 mt-1">{stats.scheduled_articles}</div>
          <div className="text-[11px] text-indigo-500/70 mt-0.5">Automated release</div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/60 border border-blue-500/20">
          <div className="text-[11px] font-semibold text-blue-400 uppercase tracking-wider flex items-center gap-1">
            <Eye className="w-3 h-3" /> Total Views
          </div>
          <div className="text-2xl font-black text-blue-400 mt-1">{stats.total_views.toLocaleString()}</div>
          <div className="text-[11px] text-blue-500/70 mt-0.5">Organic readership</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {["all", "pending_review", "approved", "published", "scheduled", "draft", "rejected"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                statusFilter === st
                  ? "bg-indigo-600 text-black"
                  : "bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title or summary..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg text-xs bg-slate-950 border border-slate-700 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 w-52 md:w-64"
            />
          </div>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
          >
            Filter
          </button>
        </form>
      </div>

      {/* Articles List / Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs font-mono">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-indigo-400 mb-2" />
            Loading editorial repository...
          </div>
        ) : articles.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <div className="text-sm font-bold text-slate-300">No articles match your query</div>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Generate high-depth articles from verified trending topics or change your status filters.
            </p>
            <button
              onClick={onNavigateToGenerator}
              className="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-black cursor-pointer"
            >
              Generate First Article
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {articles.map((art) => (
              <div
                key={art.id}
                className="p-4 sm:p-5 hover:bg-slate-800/30 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(art.status)}
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                      {art.category}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      {art.read_time}
                    </span>
                    {art.views_count > 0 && (
                      <span className="text-[11px] text-blue-400 flex items-center gap-1">
                        <Eye className="w-3 h-3" /> {art.views_count} views
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-black hover:text-indigo-400 transition-colors line-clamp-2">
                    {art.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-2">
                    {art.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 pt-1">
                    <span className="flex items-center gap-1 text-slate-400">
                      <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                      Reviewer: <strong className="text-slate-300">{art.reviewed_by}</strong> ({art.reviewer_role})
                    </span>
                    <span>
                      Slug: <code className="text-indigo-300 font-mono">/insights/{art.slug}</code>
                    </span>
                    {art.published_at && (
                      <span className="text-emerald-400">
                        Published: {new Date(art.published_at).toLocaleDateString()}
                      </span>
                    )}
                    {art.scheduled_at && art.status === "scheduled" && (
                      <span className="text-indigo-400">
                        Scheduled for: {new Date(art.scheduled_at).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5 self-end lg:self-center shrink-0">
                  {art.status === "pending_review" && (
                    <button
                      onClick={() => onNavigateToReview(art.id)}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-amber-500/20"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Review & Approve
                    </button>
                  )}

                  {art.status === "approved" && (
                    <button
                      onClick={() => handlePublishNow(art.id)}
                      disabled={actionLoading === art.id}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-black flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Publish Now
                    </button>
                  )}

                  {art.status === "published" && (
                    <a
                      href={`/insights/${art.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black flex items-center gap-1 transition-all"
                    >
                      <ExternalLink className="w-3 h-3 text-emerald-400" />
                      Live Link
                    </a>
                  )}

                  <button
                    onClick={() => onNavigateToReview(art.id)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black transition-all cursor-pointer"
                    title="Edit in Review Queue"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDuplicate(art.id)}
                    disabled={actionLoading === art.id}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black transition-all cursor-pointer"
                    title="Duplicate as new draft"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleDelete(art.id)}
                    disabled={actionLoading === art.id}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 transition-all cursor-pointer"
                    title="Delete article"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
