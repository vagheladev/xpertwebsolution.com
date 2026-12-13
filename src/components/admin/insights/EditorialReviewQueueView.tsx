"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  Check,
  Edit,
  Save,
  RefreshCw,
  Eye,
  FileText,
  HelpCircle,
  Link as LinkIcon,
  Globe,
  ExternalLink,
  Calendar,
} from "lucide-react";
import { Article, ArticleStatus, ArticleFaqItem, ArticleInternalLinkItem } from "@/types/insights";

interface EditorialReviewQueueViewProps {
  initialArticleId?: number;
  onRefreshStats?: () => void;
}

export function EditorialReviewQueueView({
  initialArticleId,
  onRefreshStats,
}: EditorialReviewQueueViewProps) {
  const [pendingArticles, setPendingArticles] = useState<Article[]>([]);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Edit fields for selected article
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [reviewedBy, setReviewedBy] = useState("Devsinh Vaghela");
  const [reviewerRole, setReviewerRole] = useState("Founder & Project Lead");
  const [faqs, setFaqs] = useState<ArticleFaqItem[]>([]);
  const [internalLinks, setInternalLinks] = useState<ArticleInternalLinkItem[]>([]);

  // Dialogs
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");

  const loadPendingArticles = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/insights/articles?status=pending_review");
      const data = await res.json();
      if (data.success) {
        const list: Article[] = data.articles || [];
        setPendingArticles(list);

        if (initialArticleId) {
          const found = list.find((a) => a.id === initialArticleId);
          if (found) {
            loadArticleDetails(found.id);
          } else {
            // Might be another status, load directly
            loadArticleDetails(initialArticleId);
          }
        } else if (list.length > 0 && !selectedArticle) {
          loadArticleDetails(list[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load review queue:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadArticleDetails = async (id: number) => {
    try {
      const res = await fetch(`/api/insights/articles/${id}`);
      const data = await res.json();
      if (data.success && data.article) {
        const art: Article = data.article;
        setSelectedArticle(art);
        setTitle(art.title);
        setSlug(art.slug);
        setSummary(art.summary);
        setContent(art.content);
        setCategory(art.category);
        setReviewedBy(art.reviewed_by || "Devsinh Vaghela");
        setReviewerRole(art.reviewer_role || "Founder & Project Lead");
        setFaqs(art.faqs || []);
        setInternalLinks(art.internal_links || []);
      }
    } catch (err) {
      console.error("Failed to load article details:", err);
    }
  };

  useEffect(() => {
    loadPendingArticles();
  }, [initialArticleId]);

  const handleSaveEdits = async () => {
    if (!selectedArticle) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/insights/articles/${selectedArticle.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          summary,
          content,
          category,
          reviewed_by: reviewedBy,
          reviewer_role: reviewerRole,
          faqs,
          internal_links: internalLinks,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadArticleDetails(selectedArticle.id);
      } else {
        alert(data.error || "Failed to save edits");
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!selectedArticle) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: selectedArticle.id,
          action: "approve",
          reviewerName: reviewedBy,
          reviewerRole: reviewerRole,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Article #${selectedArticle.id} approved successfully!`);
        await loadPendingArticles();
        if (onRefreshStats) onRefreshStats();
      } else {
        alert(data.error || "Approval failed");
      }
    } catch (err) {
      console.error("Approve error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!selectedArticle) return;
    if (!confirm("Confirm publishing this article directly to live production routes?")) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: selectedArticle.id,
          action: "publish",
          reviewerName: reviewedBy,
          reviewerRole: reviewerRole,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Article #${selectedArticle.id} published live!`);
        await loadPendingArticles();
        if (onRefreshStats) onRefreshStats();
      } else {
        alert(data.error || "Publish failed");
      }
    } catch (err) {
      console.error("Publish error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArticle || !rejectionReason.trim()) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: selectedArticle.id,
          action: "reject",
          rejectionReason: rejectionReason.trim(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowRejectModal(false);
        setRejectionReason("");
        await loadPendingArticles();
        if (onRefreshStats) onRefreshStats();
      } else {
        alert(data.error || "Reject failed");
      }
    } catch (err) {
      console.error("Reject error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArticle || !scheduledAt) return;
    setActionLoading(true);
    try {
      const res = await fetch("/api/insights/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          articleId: selectedArticle.id,
          action: "schedule",
          scheduledAt,
          reviewerName: reviewedBy,
          reviewerRole: reviewerRole,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setShowScheduleModal(false);
        setScheduledAt("");
        await loadPendingArticles();
        if (onRefreshStats) onRefreshStats();
      } else {
        alert(data.error || "Schedule failed");
      }
    } catch (err) {
      console.error("Schedule error:", err);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-900 border border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-black tracking-tight">Editorial Review Queue & E-E-A-T Gate</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Mandatory human-in-the-loop sign-off before AI articles are published to public live routes.
          </p>
        </div>

        <button
          onClick={loadPendingArticles}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Queue ({pendingArticles.length})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left: Pending Articles List */}
        <div className="space-y-2 lg:col-span-1">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
            Pending Review ({pendingArticles.length})
          </div>

          {loading ? (
            <div className="p-6 text-center text-xs text-slate-500">Loading queue...</div>
          ) : pendingArticles.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-500">
              <CheckCircle2 className="w-8 h-8 text-emerald-500/60 mx-auto mb-2" />
              All articles have been reviewed! No items in queue.
            </div>
          ) : (
            <div className="space-y-2">
              {pendingArticles.map((art) => (
                <button
                  key={art.id}
                  onClick={() => loadArticleDetails(art.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedArticle?.id === art.id
                      ? "bg-indigo-600/20 border-indigo-500 text-black shadow-lg"
                      : "bg-slate-900/70 hover:bg-slate-800/80 border-slate-800 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                    <span className="font-semibold text-amber-400">#{art.id}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{art.category}</span>
                  </div>
                  <div className="text-xs font-bold line-clamp-2">{art.title}</div>
                  <div className="text-[10px] text-slate-500 mt-1 font-mono">{art.read_time}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Selected Article Editor & Verification Controls */}
        <div className="lg:col-span-3 space-y-5">
          {selectedArticle ? (
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Pending Review
                  </span>
                  <span className="text-xs text-slate-400 font-mono">Article #{selectedArticle.id}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleSaveEdits}
                    disabled={actionLoading}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5 text-blue-400" />
                    Save Edits
                  </button>

                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-black flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Approve Article
                  </button>

                  <button
                    onClick={handlePublish}
                    disabled={actionLoading}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-600/25"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Publish to Live
                  </button>

                  <button
                    onClick={() => setShowScheduleModal(true)}
                    disabled={actionLoading}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                    Schedule
                  </button>

                  <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={actionLoading}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>

              {saveSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Edits successfully saved to database!
                </div>
              )}

              {/* Verified Reviewer Attribution (E-E-A-T Standards) */}
              <div className="p-4 rounded-xl bg-slate-950 border border-indigo-500/30 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> E-E-A-T Verified Reviewer Name
                  </label>
                  <input
                    type="text"
                    value={reviewedBy}
                    onChange={(e) => setReviewedBy(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1">
                    Reviewer Professional Role
                  </label>
                  <input
                    type="text"
                    value={reviewerRole}
                    onChange={(e) => setReviewerRole(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Title & Slug */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Article Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-slate-950 border border-slate-700 text-black font-bold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-700 text-indigo-300 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Executive Summary / TL;DR
                  </label>
                  <textarea
                    rows={3}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>

                {/* Longform Content */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Full Article Markdown Content
                  </label>
                  <textarea
                    rows={16}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full p-4 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 font-mono focus:outline-none focus:border-indigo-500 leading-relaxed"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-2xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-500">
              Select an article from the left queue to begin editorial review.
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <X className="w-4 h-4 text-rose-400" /> Reject Article with Feedback
            </h3>
            <p className="text-xs text-slate-400">
              Provide specific editorial instructions so the technical research team can revise the article.
            </p>
            <textarea
              rows={4}
              required
              placeholder="e.g. Needs more detailed code snippet for the validation layer..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-3 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectSubmit}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-black cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="text-base font-bold text-black flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-400" /> Schedule Publication
            </h3>
            <p className="text-xs text-slate-400">
              Select the exact publication date and time for automatic live release.
            </p>
            <input
              type="datetime-local"
              required
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className="w-full p-3 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleScheduleSubmit}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-black cursor-pointer"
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
