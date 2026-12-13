"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Code,
  FileText,
  Layers,
  HelpCircle,
  Link as LinkIcon,
  RefreshCw,
  Eye,
  AlertCircle,
  Clock,
  Plus,
  Edit,
  Trash2,
  X,
} from "lucide-react";
import { SEO_SERVICES } from "@/data/seo-services";
import { GeneratedArticleData } from "@/types/insights";

interface ArticleGeneratorViewProps {
  onSuccess: (articleId?: number) => void;
}

export function ArticleGeneratorView({ onSuccess }: ArticleGeneratorViewProps) {
  const [topics, setTopics] = useState<any[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | "custom">("custom");
  const [customTitle, setCustomTitle] = useState("");
  const [category, setCategory] = useState("Agentic AI & Swarms");
  const [targetAudience, setTargetAudience] = useState("CTOs, Technical Directors & Enterprise Business Leaders");
  const [industryFocus, setIndustryFocus] = useState<string>("general");
  const [serviceSlug, setServiceSlug] = useState<string>("agentic-ai");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedArticle, setGeneratedArticle] = useState<GeneratedArticleData | null>(null);
  const [createdArticleId, setCreatedArticleId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"configure" | "preview">("configure");

  // Topic CRUD state (Add / Edit / Delete / Seed Trending Topics)
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState<number | null>(null);
  const [tmTopic, setTmTopic] = useState("");
  const [tmHeading, setTmHeading] = useState("");
  const [tmCategory, setTmCategory] = useState("agentic_ai");
  const [tmAudience, setTmAudience] = useState("CTOs, Technical Directors & Enterprise Business Leaders");
  const [tmServiceSlug, setTmServiceSlug] = useState("agentic-ai");
  const [tmWhyItMatters, setTmWhyItMatters] = useState("");
  const [savingTopic, setSavingTopic] = useState(false);
  const [seedingTopics, setSeedingTopics] = useState(false);
  const [topicNotice, setTopicNotice] = useState<string | null>(null);

  const loadTopics = async (selectId?: number) => {
    try {
      const res = await fetch("/api/marketing/topics?limit=100");
      const data = await res.json();
      if (data.success && data.topics) {
        setTopics(data.topics);
        if (selectId) {
          const picked = data.topics.find((t: any) => t.id === selectId);
          if (picked) {
            setSelectedTopicId(picked.id);
            setCustomTitle(picked.suggested_heading || picked.topic);
            if (picked.category) setCategory(picked.category);
            if (picked.target_audience) setTargetAudience(picked.target_audience);
            if (picked.relevant_service_slug) setServiceSlug(picked.relevant_service_slug);
            return;
          }
        }
        if (data.topics.length > 0 && selectedTopicId === "custom" && !customTitle) {
          setSelectedTopicId(data.topics[0].id);
          setCustomTitle(data.topics[0].suggested_heading || data.topics[0].topic);
          if (data.topics[0].relevant_service_slug) {
            setServiceSlug(data.topics[0].relevant_service_slug);
          }
        }
      }
    } catch (err) {
      console.error("Failed to load marketing topics:", err);
    }
  };

  // Load trending topics from Module 2 marketing_topics table
  useEffect(() => {
    loadTopics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showTopicNotice = (msg: string) => {
    setTopicNotice(msg);
    window.setTimeout(() => {
      setTopicNotice((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const handleOpenAddTopicModal = () => {
    setEditingTopicId(null);
    setTmTopic("");
    setTmHeading("");
    setTmCategory("agentic_ai");
    setTmAudience("CTOs, Technical Directors & Enterprise Business Leaders");
    setTmServiceSlug(serviceSlug || "agentic-ai");
    setTmWhyItMatters("");
    setTopicModalOpen(true);
  };

  const handleOpenEditTopicModal = () => {
    if (selectedTopicId === "custom") return;
    const found = topics.find((t) => t.id === selectedTopicId);
    if (!found) return;
    setEditingTopicId(found.id);
    setTmTopic(found.topic || "");
    setTmHeading(found.suggested_heading || found.topic || "");
    setTmCategory(found.category || "agentic_ai");
    setTmAudience(found.target_audience || "Enterprise Technology Leaders");
    setTmServiceSlug(found.relevant_service_slug || "agentic-ai");
    setTmWhyItMatters(found.why_it_matters || "");
    setTopicModalOpen(true);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tmTopic.trim()) return;
    setSavingTopic(true);
    try {
      const method = editingTopicId ? "PUT" : "POST";
      const res = await fetch("/api/marketing/topics", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingTopicId,
          topic: tmTopic.trim(),
          suggested_heading: (tmHeading || tmTopic).trim(),
          category: tmCategory,
          target_audience: tmAudience.trim(),
          relevant_service_slug: tmServiceSlug || null,
          why_it_matters: tmWhyItMatters.trim() || "Enterprise modernization and scalable engineering.",
          status: "approved",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTopicModalOpen(false);
        const targetId = editingTopicId || data.id;
        await loadTopics(targetId);
        showTopicNotice(editingTopicId ? "Topic updated successfully." : "New topic added to Topic Source.");
      } else {
        alert(data.error || "Failed to save topic.");
      }
    } finally {
      setSavingTopic(false);
    }
  };

  const handleDeleteSelectedTopic = async () => {
    if (selectedTopicId === "custom") return;
    const found = topics.find((t) => t.id === selectedTopicId);
    if (!found) return;
    if (!confirm(`Delete topic "${found.topic}"?`)) return;

    try {
      const res = await fetch(`/api/marketing/topics?id=${found.id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        const remaining = topics.filter((t) => t.id !== found.id);
        setTopics(remaining);
        if (remaining.length > 0) {
          setSelectedTopicId(remaining[0].id);
          setCustomTitle(remaining[0].suggested_heading || remaining[0].topic);
        } else {
          setSelectedTopicId("custom");
          setCustomTitle("");
        }
        showTopicNotice("Topic deleted.");
      } else {
        alert(data.error || "Failed to delete topic.");
      }
    } catch (err: any) {
      alert(err?.message || "Delete failed.");
    }
  };

  const handleSeedMoreTopics = async () => {
    setSeedingTopics(true);
    try {
      const res = await fetch("/api/marketing/topics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "seed_more" }),
      });
      const data = await res.json();
      if (data.success) {
        await loadTopics();
        showTopicNotice(data.message || "Loaded more trending topics.");
      }
    } finally {
      setSeedingTopics(false);
    }
  };

  const handleTopicChange = (val: string) => {
    if (val === "custom") {
      setSelectedTopicId("custom");
      setCustomTitle("");
    } else {
      const tid = Number(val);
      setSelectedTopicId(tid);
      const found = topics.find((t) => t.id === tid);
      if (found) {
        setCustomTitle(found.suggested_heading || found.topic);
        if (found.category) setCategory(found.category);
        if (found.target_audience) setTargetAudience(found.target_audience);
        if (found.relevant_service_slug) setServiceSlug(found.relevant_service_slug);
      }
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim()) {
      alert("Please provide or select a technical article topic.");
      return;
    }

    setIsGenerating(true);
    setGeneratedArticle(null);

    try {
      const res = await fetch("/api/insights/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicId: selectedTopicId === "custom" ? null : selectedTopicId,
          customTopicTitle: customTitle.trim(),
          category,
          targetAudience,
          industryFocus,
          targetServiceSlug: serviceSlug,
          saveDraft: true, // Automatically queues to review queue
        }),
      });

      const data = await res.json();
      if (data.success && data.generated) {
        setGeneratedArticle(data.generated);
        setCreatedArticleId(data.articleId);
        setActiveTab("preview");
      } else {
        alert(data.error || "Generation failed. Please try again.");
      }
    } catch (err) {
      console.error("Generation error:", err);
      alert("Error contacting article generator service.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-black tracking-tight">AI Technical Article Generator</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Topic-to-Article Wizard transforming verified trending topics into Google E-E-A-T compliant technical articles.
          </p>
        </div>

        {/* Tab Toggle */}
        {generatedArticle && (
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab("configure")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "configure" ? "bg-indigo-600 text-black" : "text-slate-400 hover:text-black"
              }`}
            >
              Configure Generator
            </button>
            <button
              onClick={() => setActiveTab("preview")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === "preview" ? "bg-indigo-600 text-black" : "text-slate-400 hover:text-black"
              }`}
            >
              Article Preview & Queue
            </button>
          </div>
        )}
      </div>

      {activeTab === "configure" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handleGenerate} className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-5">
              {/* Topic Source */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    1. Topic Source (Module 2 Trending Topics or Custom) ({topics.length})
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleSeedMoreTopics}
                      disabled={seedingTopics}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      title="Load additional curated trending topics"
                    >
                      <RefreshCw className={`w-3 h-3 ${seedingTopics ? "animate-spin" : ""}`} />
                      <span>+ Load More</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenAddTopicModal}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                    {selectedTopicId !== "custom" && (
                      <>
                        <button
                          type="button"
                          onClick={handleOpenEditTopicModal}
                          className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-[11px] font-semibold text-blue-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteSelectedTopic}
                          className="px-2.5 py-1 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/30 text-[11px] font-semibold text-rose-300 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {topicNotice && (
                  <div className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-[11px] text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{topicNotice}</span>
                  </div>
                )}

                <select
                  value={selectedTopicId}
                  onChange={(e) => handleTopicChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="custom">✏️ Custom Topic / Custom Technical Title</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      🔥 #{t.id} — {t.topic} ({t.category || "General"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Title & Slug */}
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  2. Technical Article Title & Angle
                </label>
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Architecting Autonomous Multi-Agent Swarms with Cyclic LangGraph State Machines"
                  className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              {/* Category & Audience Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    3. Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="Agentic AI & Swarms">Agentic AI & Swarms</option>
                    <option value="Enterprise AI & RAG">Enterprise AI & RAG</option>
                    <option value="Cloud Pharmacy ERP">Cloud Pharmacy ERP</option>
                    <option value="Enterprise ERP & Logistics">Enterprise ERP & Logistics</option>
                    <option value="AI & Document Automation">AI & Document Automation</option>
                    <option value="Web Engineering & Next.js">Web Engineering & Next.js</option>
                    <option value="Dedicated Engineering">Dedicated Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    4. Target Audience
                  </label>
                  <input
                    type="text"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    placeholder="e.g. CTOs, VP Engineering, Pharmacy Founders"
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Industry Focus & Target Service Landing Page */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    5. Real-World Industry Focus
                  </label>
                  <select
                    value={industryFocus}
                    onChange={(e) => setIndustryFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="general">General Enterprise Software</option>
                    <option value="healthcare_pharmacy">Healthcare & Pharmacy Retailing</option>
                    <option value="manufacturing">Discrete & Process Manufacturing</option>
                    <option value="retail">Omnichannel Retail & E-Commerce</option>
                    <option value="finance">Banking, FinTech & Accounting</option>
                    <option value="logistics">Supply Chain & 3PL Logistics</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                    6. Target SEO Service Landing Page
                  </label>
                  <select
                    value={serviceSlug}
                    onChange={(e) => setServiceSlug(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                  >
                    {SEO_SERVICES.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.title} (/services/{s.slug})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Strict Human Review Guardrails Card */}
              <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300 space-y-1">
                  <strong className="text-black block font-semibold">Strict Editorial & E-E-A-T Guardrails Enforced:</strong>
                  <p className="text-slate-400">
                    Generated articles are automatically queued in <strong>Pending Review</strong> status and attributed to verified technical reviewer <strong>Devsinh Vaghela, Founder & Project Lead</strong>. Articles will never auto-publish to live public routes without explicit human editorial sign-off.
                  </p>
                </div>
              </div>

              {/* Action Button */}
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full py-3.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-black shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-black" />
                    <span>Synthesizing Deep Technical Architecture & Code Snippets...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Technical Article & Queue for Review</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Information & Standards Panel */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-black uppercase tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Technical Article Standards
              </h3>
              <ul className="text-xs text-slate-400 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>1500+ Words Equivalent:</strong> Deep architecture breakdowns tailored for CTOs.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Clean Code Snippets:</strong> Real Python LangGraph, TypeScript, or SQL schemas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Zero Hallucinations:</strong> Strict anti-spam rules preventing fabricated metrics.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>FAQ Schema Ready:</strong> 3-4 authoritative Q&As generating valid JSON-LD schema.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Contextual Internal Links:</strong> Automatically routes to relevant service landing pages.</span>
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-black uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-400" />
                Editorial Cadence
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Configured to support <strong>3 to 4 high-depth technical articles per week</strong>, feeding the public <code>/insights</code> route with fresh, authoritative organic content.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Preview Tab */
        <div className="space-y-6">
          {createdArticleId && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Article successfully created as Draft #{createdArticleId} and queued in Editorial Review Queue!
              </div>
              <button
                onClick={() => onSuccess(createdArticleId)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-black flex items-center gap-1.5 transition-all cursor-pointer"
              >
                Go to Review Queue <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {generatedArticle && (
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
              {/* Metadata Banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {generatedArticle.category}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      {generatedArticle.read_time}
                    </span>
                  </div>
                  <h1 className="text-xl font-bold text-black">{generatedArticle.title}</h1>
                  <p className="text-xs text-slate-400">
                    Slug: <code className="text-indigo-400 font-mono">/insights/{generatedArticle.slug}</code>
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Technical Reviewer</div>
                  <div className="font-bold text-black mt-0.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                    {generatedArticle.reviewed_by}
                  </div>
                  <div className="text-[10px] text-indigo-400">{generatedArticle.reviewer_role}</div>
                </div>
              </div>

              {/* Summary / TLDR */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-1 flex items-center gap-1">
                  <FileText className="w-3 h-3" /> Executive Summary / TL;DR
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{generatedArticle.summary}</p>
              </div>

              {/* Markdown Content Preview */}
              <div className="p-6 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 space-y-4 font-mono leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                {generatedArticle.content}
              </div>

              {/* FAQs & Internal Links Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* FAQs */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5" /> Structured FAQs ({generatedArticle.faqs?.length || 0})
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {generatedArticle.faqs?.map((faq, i) => (
                      <div key={i} className="text-xs border-b border-slate-900 pb-2">
                        <div className="font-semibold text-slate-200">Q: {faq.question}</div>
                        <div className="text-slate-400 mt-0.5 text-[11px]">A: {faq.answer}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Internal Links */}
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1">
                    <LinkIcon className="w-3.5 h-3.5" /> Contextual Internal Links ({generatedArticle.internal_links?.length || 0})
                  </div>
                  <div className="space-y-2">
                    {generatedArticle.internal_links?.map((link, i) => (
                      <div key={i} className="flex items-center justify-between text-xs p-2 rounded bg-slate-900/60 border border-slate-800">
                        <span className="font-semibold text-slate-200">{link.anchor_text}</span>
                        <code className="text-indigo-400 text-[10px]">{link.target_url}</code>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Topic Source Add / Edit Modal */}
      {topicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-black">
                {editingTopicId ? `Edit Trending Topic #${editingTopicId}` : "Add New Topic to Topic Source"}
              </h3>
              <button
                type="button"
                onClick={() => setTopicModalOpen(false)}
                className="text-slate-400 hover:text-black p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTopic} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Topic Title *</label>
                <input
                  type="text"
                  required
                  value={tmTopic}
                  onChange={(e) => setTmTopic(e.target.value)}
                  placeholder="e.g., Autonomous Multi-Agent CRM Workflows"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Suggested Article Heading</label>
                <input
                  type="text"
                  value={tmHeading}
                  onChange={(e) => setTmHeading(e.target.value)}
                  placeholder="Auto-fills from topic title if blank"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Topic Category</label>
                  <select
                    value={tmCategory}
                    onChange={(e) => setTmCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  >
                    <option value="agentic_ai">agentic_ai</option>
                    <option value="artificial_intelligence">artificial_intelligence</option>
                    <option value="ai_business_automation">ai_business_automation</option>
                    <option value="custom_software_development">custom_software_development</option>
                    <option value="erp_software">erp_software</option>
                    <option value="pharmacy_erp">pharmacy_erp</option>
                    <option value="web_application_development">web_application_development</option>
                    <option value="cloud_and_devops">cloud_and_devops</option>
                    <option value="business_technology">business_technology</option>
                    <option value="software_industry_trends">software_industry_trends</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Linked Service Page</label>
                  <select
                    value={tmServiceSlug}
                    onChange={(e) => setTmServiceSlug(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                  >
                    {SEO_SERVICES.map((s) => (
                      <option key={s.slug} value={s.slug}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Target Audience</label>
                <input
                  type="text"
                  value={tmAudience}
                  onChange={(e) => setTmAudience(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Why It Matters / Angle Notes</label>
                <textarea
                  rows={2}
                  value={tmWhyItMatters}
                  onChange={(e) => setTmWhyItMatters(e.target.value)}
                  placeholder="Optional technical value angle..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setTopicModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTopic}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-black font-bold"
                >
                  {savingTopic ? "Saving..." : editingTopicId ? "Update Topic" : "Save Topic"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
