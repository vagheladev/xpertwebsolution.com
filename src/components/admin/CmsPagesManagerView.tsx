"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  FileCode2,
  Plus,
  Search,
  Sparkles,
  Edit3,
  Eye,
  Copy,
  Trash2,
  CheckCircle2,
  Globe,
  RefreshCw,
  ArrowLeft,
  Save,
  Wand2,
  HelpCircle,
  X,
  ExternalLink,
} from "lucide-react";

interface CmsSubcategory {
  id: string;
  label: string;
  url: string;
  slug: string;
  mainCategory: "ai-solutions" | "products";
}

interface CmsSection {
  id: string;
  type: "heading_paragraph" | "features" | "benefits" | "cta" | "faq" | "image_media";
  heading: string;
  headingLevel: "h1" | "h2" | "h3";
  body: string;
  items: string[];
  imageUrl?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

interface CmsFaq {
  question: string;
  answer: string;
}

export function CmsPagesManagerView({
  actorName = "Admin",
  onNotify,
}: {
  actorName?: string;
  onNotify: (msg: string) => void;
}) {
  const [viewMode, setViewMode] = useState<"list" | "editor" | "preview">("list");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [pages, setPages] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [pageNum, setPageNum] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [categories, setCategories] = useState<Array<{ id: "ai-solutions" | "products"; label: string }>>([
    { id: "ai-solutions", label: "AI Solutions" },
    { id: "products", label: "Products" },
  ]);
  const [subcategories, setSubcategories] = useState<CmsSubcategory[]>([]);

  // Filters
  const [activeCatTab, setActiveCatTab] = useState<"all" | "ai-solutions" | "products">("all");
  const [filterSubcat, setFilterSubcat] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [search, setSearch] = useState("");

  // Editor State
  const [editId, setEditId] = useState<number | null>(null);
  const [mainCategory, setMainCategory] = useState<"ai-solutions" | "products">("ai-solutions");
  const [subcategoryId, setSubcategoryId] = useState("");
  const [subcategoryLabel, setSubcategoryLabel] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [slug, setSlug] = useState("");
  const [heroBadge, setHeroBadge] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [richContent, setRichContent] = useState("");
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [faqs, setFaqs] = useState<CmsFaq[]>([]);
  const [ctaTitle, setCtaTitle] = useState("");
  const [ctaDescription, setCtaDescription] = useState("");
  const [ctaButtonLabel, setCtaButtonLabel] = useState("Get an AI Estimate");
  const [ctaButtonUrl, setCtaButtonUrl] = useState("/get-a-quote");

  // SEO State
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  // Publishing State
  const [status, setStatus] = useState<"draft" | "published" | "unpublished" | "scheduled">("draft");
  const [scheduledAt, setScheduledAt] = useState("");

  // AI Generator State
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiKeywords, setAiKeywords] = useState("");
  const [aiAudience, setAiAudience] = useState("Enterprise & SME Business Leaders");
  const [aiTone, setAiTone] = useState("Professional & Authoritative");
  const [aiLength, setAiLength] = useState("Detailed (800-1200 words)");
  const [aiInstructions, setAiInstructions] = useState("");

  // Confirm dialogs
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);

  const loadPages = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        category: activeCatTab,
        subcategory: filterSubcat,
        status: filterStatus,
        search,
        page: String(pageNum),
        limit: "15",
      });
      const res = await fetch(`/api/admin/cms-pages?${qs.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setPages(data.pages || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.subcategories)) setSubcategories(data.subcategories);
      }
    } finally {
      setLoading(false);
    }
  }, [activeCatTab, filterSubcat, filterStatus, search, pageNum]);

  useEffect(() => {
    loadPages();
  }, [loadPages]);

  const dependentSubcategories = subcategories.filter((s) => s.mainCategory === mainCategory);

  const resetEditorForNew = () => {
    const defaultCat: "ai-solutions" | "products" =
      activeCatTab === "products" ? "products" : "ai-solutions";
    const firstSub = subcategories.find((s) => s.mainCategory === defaultCat);
    setEditId(null);
    setMainCategory(defaultCat);
    setSubcategoryId(firstSub?.id || "");
    setSubcategoryLabel(firstSub?.label || "");
    setTitle(firstSub?.label || "");
    setSubtitle("");
    setSlug(firstSub?.slug || "");
    setHeroBadge(defaultCat === "products" ? "Enterprise Software" : "AI Solution");
    setShortDescription("");
    setFeaturedImage("");
    setRichContent("");
    setSections([]);
    setFaqs([]);
    setCtaTitle("");
    setCtaDescription("");
    setCtaButtonLabel("Get an AI Estimate");
    setCtaButtonUrl("/get-a-quote");
    setMetaTitle("");
    setMetaDescription("");
    setFocusKeyword("");
    setSeoKeywords("");
    setCanonicalUrl("");
    setOgTitle("");
    setOgDescription("");
    setOgImage("");
    setStatus("draft");
    setScheduledAt("");
    setAiTopic(firstSub?.label || "");
    setViewMode("editor");
  };

  const openEditorForPage = (p: any) => {
    setEditId(p.id);
    setMainCategory(p.main_category === "products" ? "products" : "ai-solutions");
    setSubcategoryId(p.subcategory_id || "");
    setSubcategoryLabel(p.subcategory_label || "");
    setTitle(p.title || "");
    setSubtitle(p.subtitle || "");
    setSlug(p.slug || "");
    setHeroBadge(p.hero_badge || "");
    setShortDescription(p.short_description || "");
    setFeaturedImage(p.featured_image || "");
    setRichContent(p.rich_content || "");
    setSections(Array.isArray(p.sections) ? p.sections : []);
    setFaqs(Array.isArray(p.faqs) ? p.faqs : []);
    setCtaTitle(p.cta_title || "");
    setCtaDescription(p.cta_description || "");
    setCtaButtonLabel(p.cta_button_label || "Get an AI Estimate");
    setCtaButtonUrl(p.cta_button_url || "/get-a-quote");
    setMetaTitle(p.meta_title || "");
    setMetaDescription(p.meta_description || "");
    setFocusKeyword(p.focus_keyword || "");
    setSeoKeywords(p.seo_keywords || "");
    setCanonicalUrl(p.canonical_url || "");
    setOgTitle(p.og_title || "");
    setOgDescription(p.og_description || "");
    setOgImage(p.og_image || "");
    setStatus(p.status || "draft");
    setScheduledAt(p.scheduled_at ? String(p.scheduled_at).slice(0, 16) : "");
    setAiTopic(p.title || p.subcategory_label || "");
    setViewMode("editor");
  };

  const handleSavePage = async (targetStatus?: "draft" | "published" | "unpublished" | "scheduled") => {
    const finalStatus = targetStatus || status;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms-pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editId ? "update" : "create",
          id: editId,
          actorName,
          main_category: mainCategory,
          subcategory_id: subcategoryId,
          subcategory_label: subcategoryLabel,
          title,
          subtitle,
          slug,
          hero_badge: heroBadge,
          short_description: shortDescription,
          featured_image: featuredImage,
          rich_content: richContent,
          sections,
          faqs,
          cta_title: ctaTitle,
          cta_description: ctaDescription,
          cta_button_label: ctaButtonLabel,
          cta_button_url: ctaButtonUrl,
          meta_title: metaTitle,
          meta_description: metaDescription,
          focus_keyword: focusKeyword,
          seo_keywords: seoKeywords,
          canonical_url: canonicalUrl,
          og_title: ogTitle,
          og_description: ogDescription,
          og_image: ogImage,
          status: finalStatus,
          scheduled_at: scheduledAt,
        }),
      });
      const data = await res.json();
      if (data.success) {
        onNotify(data.message);
        if (!editId && data.id) setEditId(data.id);
        setStatus(finalStatus);
        setConfirmPublishOpen(false);
        await loadPages();
      } else {
        onNotify(data.message || "Could not save CMS page.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAiGenerate = async (
    mode: "full_page" | "rewrite" | "improve_grammar" | "regenerate_section",
    sectionIndex?: number
  ) => {
    setAiGenerating(true);
    try {
      const catLabel = mainCategory === "products" ? "Products" : "AI Solutions";
      const targetSec = typeof sectionIndex === "number" ? sections[sectionIndex] : null;
      const res = await fetch("/api/admin/cms-pages/ai-generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          mainCategory: catLabel,
          subcategory: subcategoryLabel || title,
          topic: aiTopic || title || subcategoryLabel,
          targetKeywords: aiKeywords || focusKeyword || seoKeywords,
          targetAudience: aiAudience,
          tone: aiTone,
          length: aiLength,
          additionalInstructions: aiInstructions,
          existingContent: richContent,
          sectionHeading: targetSec?.heading || "",
        }),
      });
      const data = await res.json();
      if (!data.success) {
        onNotify(data.message || "AI generation failed.");
        return;
      }
      const g = data.generated;
      if (mode === "full_page") {
        if (g.title) setTitle(g.title);
        if (g.subtitle) setSubtitle(g.subtitle);
        if (g.hero_badge) setHeroBadge(g.hero_badge);
        if (g.short_description) setShortDescription(g.short_description);
        if (g.rich_content) setRichContent(g.rich_content);
        if (Array.isArray(g.sections)) setSections(g.sections);
        if (Array.isArray(g.faqs)) setFaqs(g.faqs);
        if (g.cta_title) setCtaTitle(g.cta_title);
        if (g.cta_description) setCtaDescription(g.cta_description);
        if (g.cta_button_label) setCtaButtonLabel(g.cta_button_label);
        if (g.cta_button_url) setCtaButtonUrl(g.cta_button_url);
        if (g.meta_title) setMetaTitle(g.meta_title);
        if (g.meta_description) setMetaDescription(g.meta_description);
        if (g.focus_keyword) setFocusKeyword(g.focus_keyword);
        if (g.seo_keywords) setSeoKeywords(g.seo_keywords);
        setAiModalOpen(false);
        onNotify("AI generated complete page content! Review & edit before saving.");
      } else if (mode === "rewrite" || mode === "improve_grammar") {
        if (g.rich_content) setRichContent(g.rich_content);
        if (g.short_description) setShortDescription(g.short_description);
        onNotify(mode === "rewrite" ? "Content rewritten with AI!" : "Grammar & readability improved!");
      } else if (mode === "regenerate_section" && typeof sectionIndex === "number") {
        setSections((prev) =>
          prev.map((s, idx) =>
            idx === sectionIndex
              ? {
                  ...s,
                  heading: g.heading || s.heading,
                  headingLevel: g.headingLevel || s.headingLevel,
                  body: g.body || s.body,
                  items: Array.isArray(g.items) ? g.items : s.items,
                }
              : s
          )
        );
        onNotify("Section regenerated with AI!");
      }
    } finally {
      setAiGenerating(false);
    }
  };

  const handleDuplicate = async (id: number) => {
    const res = await fetch("/api/admin/cms-pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "duplicate", id, actorName }),
    });
    const d = await res.json();
    onNotify(d.message || "Duplicated.");
    if (d.success) loadPages();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const res = await fetch("/api/admin/cms-pages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id: deleteTarget.id, actorName }),
    });
    const d = await res.json();
    onNotify(d.message || "Deleted.");
    setDeleteTarget(null);
    if (d.success) loadPages();
  };

  const addSection = () => {
    setSections((prev) => [
      ...prev,
      {
        id: `sec-${Date.now()}`,
        type: "heading_paragraph",
        heading: "New Section Heading",
        headingLevel: "h2",
        body: "",
        items: [],
      },
    ]);
  };

  if (viewMode === "preview") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200">
          <button
            onClick={() => setViewMode("editor")}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Editor</span>
          </button>
          <span className="text-xs font-bold text-blue-700 uppercase">Live Preview ({status})</span>
        </div>
        <div className="rounded-3xl bg-[#070c1e] text-slate-100 p-8 space-y-6 border border-slate-800">
          {heroBadge && (
            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold">
              {heroBadge}
            </span>
          )}
          <h1 className="text-3xl font-black text-white">{title || "Untitled Page"}</h1>
          {subtitle && <p className="text-base text-slate-300">{subtitle}</p>}
          {shortDescription && <p className="text-sm text-slate-400">{shortDescription}</p>}
          {richContent && (
            <div className="prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: richContent }} />
          )}
          {sections.map((s, idx) => (
            <div key={s.id || idx} className="p-5 rounded-2xl bg-[#0B1120] border border-slate-800 space-y-2">
              <h2 className="text-lg font-bold text-white">{s.heading}</h2>
              {s.body && <p className="text-xs text-slate-300">{s.body}</p>}
              {s.items?.length > 0 && (
                <ul className="list-disc pl-5 text-xs text-slate-300 space-y-1">
                  {s.items.map((it, i) => (
                    <li key={i}>{it}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {faqs.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white">FAQs</h3>
              {faqs.map((f, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="text-xs font-bold text-white">{f.question}</div>
                  <div className="text-xs text-slate-300 mt-1">{f.answer}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (viewMode === "editor") {
    return (
      <div className="space-y-6">
        {/* Top Editor Bar */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewMode("list")}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All CMS Pages</span>
            </button>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {editId ? `Edit CMS Page #${editId}` : "Create New CMS Page"}
              </h2>
              <p className="text-xs text-slate-500">
                /{mainCategory}/{slug || "slug"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Content with AI</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("preview")}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
            >
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSavePage("draft")}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Draft"}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => setConfirmPublishOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Publish</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Content Column */}
          <div className="lg:col-span-8 space-y-6">
            {/* Basic Information */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                1. Basic Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Main Category *</label>
                  <select
                    value={mainCategory}
                    onChange={(e) => {
                      const cat = e.target.value as "ai-solutions" | "products";
                      setMainCategory(cat);
                      const firstSub = subcategories.find((s) => s.mainCategory === cat);
                      setSubcategoryId(firstSub?.id || "");
                      setSubcategoryLabel(firstSub?.label || "");
                      if (!editId && firstSub) {
                        setTitle(firstSub.label);
                        setSlug(firstSub.slug);
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subcategory (From Database Menu) *
                  </label>
                  <select
                    value={subcategoryId}
                    onChange={(e) => {
                      const sid = e.target.value;
                      setSubcategoryId(sid);
                      const found = dependentSubcategories.find((s) => s.id === sid);
                      if (found) {
                        setSubcategoryLabel(found.label);
                        if (!editId) {
                          setTitle(found.label);
                          setSlug(found.slug);
                          setAiTopic(found.label);
                        }
                      }
                    }}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  >
                    <option value="">Select Subcategory...</option>
                    {dependentSubcategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Page Title *</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug *</label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Subtitle</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Featured Image URL</label>
                  <input
                    type="text"
                    value={featuredImage}
                    onChange={(e) => setFeaturedImage(e.target.value)}
                    placeholder="/images/..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Short Description</label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900"
                />
              </div>
            </div>

            {/* Rich Text Content */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                  2. Rich Text Content (HTML / Editorial)
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={aiGenerating || !richContent.trim()}
                    onClick={() => handleAiGenerate("rewrite")}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-bold disabled:opacity-50"
                  >
                    Rewrite with AI
                  </button>
                  <button
                    type="button"
                    disabled={aiGenerating || !richContent.trim()}
                    onClick={() => handleAiGenerate("improve_grammar")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[11px] font-bold disabled:opacity-50"
                  >
                    Improve Grammar
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                value={richContent}
                onChange={(e) => setRichContent(e.target.value)}
                placeholder="<h2>Overview</h2><p>Write or generate rich HTML content...</p>"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-900 font-mono"
              />
            </div>

            {/* Structured Content Sections */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                  3. Content Sections ({sections.length})
                </h3>
                <button
                  type="button"
                  onClick={addSection}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Section</span>
                </button>
              </div>

              {sections.map((sec, idx) => (
                <div key={sec.id || idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <select
                        value={sec.type}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, type: e.target.value as any } : s))
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold"
                      >
                        <option value="heading_paragraph">Heading &amp; Paragraph</option>
                        <option value="features">Features List</option>
                        <option value="benefits">Benefits List</option>
                        <option value="image_media">Image / Media</option>
                        <option value="cta">CTA Block</option>
                      </select>
                      <select
                        value={sec.headingLevel}
                        onChange={(e) =>
                          setSections((prev) =>
                            prev.map((s, i) => (i === idx ? { ...s, headingLevel: e.target.value as any } : s))
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono"
                      >
                        <option value="h1">H1</option>
                        <option value="h2">H2</option>
                        <option value="h3">H3</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={aiGenerating}
                        onClick={() => handleAiGenerate("regenerate_section", idx)}
                        className="px-2.5 py-1 rounded-lg bg-purple-100 hover:bg-purple-200 text-purple-800 text-[11px] font-bold flex items-center gap-1"
                      >
                        <Wand2 className="w-3 h-3" />
                        <span>Regenerate Section</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={sec.heading}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, heading: e.target.value } : s))
                      )
                    }
                    placeholder="Section Heading"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                  />
                  <textarea
                    rows={3}
                    value={sec.body}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s, i) => (i === idx ? { ...s, body: e.target.value } : s))
                      )
                    }
                    placeholder="Section paragraph..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                  <textarea
                    rows={2}
                    value={(sec.items || []).join("\n")}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s, i) =>
                          i === idx ? { ...s, items: e.target.value.split("\n") } : s
                        )
                      )
                    }
                    placeholder="Bullet points (one per line)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              ))}
            </div>

            {/* FAQs Section */}
            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  <span>4. FAQs ({faqs.length})</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                >
                  + Add FAQ
                </button>
              </div>
              {faqs.map((faq, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) => prev.map((f, idx) => (idx === i ? { ...f, question: e.target.value } : f)))
                      }
                      placeholder="Question"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, idx) => idx !== i))}
                      className="p-1.5 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqs((prev) => prev.map((f, idx) => (idx === i ? { ...f, answer: e.target.value } : f)))
                    }
                    placeholder="Answer"
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Right Sidebar: Publishing & SEO */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                Publishing Settings
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Page Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                >
                  <option value="draft">Draft (Hidden from public)</option>
                  <option value="published">Published (Live on website)</option>
                  <option value="unpublished">Unpublished (Hidden)</option>
                  <option value="scheduled">Schedule Publishing</option>
                </select>
              </div>
              {status === "scheduled" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Publish Date &amp; Time</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                  />
                </div>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSavePage()}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                CTA Section
              </h3>
              <input
                type="text"
                value={ctaTitle}
                onChange={(e) => setCtaTitle(e.target.value)}
                placeholder="CTA Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <textarea
                rows={2}
                value={ctaDescription}
                onChange={(e) => setCtaDescription(e.target.value)}
                placeholder="CTA Description"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={ctaButtonLabel}
                  onChange={(e) => setCtaButtonLabel(e.target.value)}
                  placeholder="Button Label"
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
                <input
                  type="text"
                  value={ctaButtonUrl}
                  onChange={(e) => setCtaButtonUrl(e.target.value)}
                  placeholder="/get-a-quote"
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                />
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                SEO &amp; Social Settings
              </h3>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                placeholder="Meta Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <textarea
                rows={2}
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                placeholder="Meta Description"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={focusKeyword}
                onChange={(e) => setFocusKeyword(e.target.value)}
                placeholder="Focus Keyword"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="SEO Keywords (comma-separated)"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={canonicalUrl}
                onChange={(e) => setCanonicalUrl(e.target.value)}
                placeholder="Canonical URL"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={ogTitle}
                onChange={(e) => setOgTitle(e.target.value)}
                placeholder="Open Graph Title"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <textarea
                rows={2}
                value={ogDescription}
                onChange={(e) => setOgDescription(e.target.value)}
                placeholder="Open Graph Description"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
              <input
                type="text"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                placeholder="Social Sharing Image URL"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              />
            </div>
          </div>
        </div>

        {/* AI Generator Modal */}
        {aiModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <span>AI Content Generator (Gemini)</span>
                </h3>
                <button onClick={() => setAiModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Main Category</label>
                  <input
                    disabled
                    value={mainCategory === "products" ? "Products" : "AI Solutions"}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Subcategory</label>
                  <input
                    disabled
                    value={subcategoryLabel || title}
                    className="w-full px-3 py-2 rounded-xl bg-slate-100 border border-slate-200"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Page Topic *</label>
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g. Autonomous AI Agents for Healthcare & Enterprise"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Keywords</label>
                  <input
                    type="text"
                    value={aiKeywords}
                    onChange={(e) => setAiKeywords(e.target.value)}
                    placeholder="AI agents, workflow automation"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Target Audience</label>
                  <input
                    type="text"
                    value={aiAudience}
                    onChange={(e) => setAiAudience(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Content Tone</label>
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option>Professional &amp; Authoritative</option>
                    <option>Consultative &amp; Enterprise</option>
                    <option>Clear &amp; Conversational</option>
                    <option>Technical &amp; Engineering-Focused</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Content Length</label>
                  <select
                    value={aiLength}
                    onChange={(e) => setAiLength(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option>Concise (400-600 words)</option>
                    <option>Detailed (800-1200 words)</option>
                    <option>Comprehensive (1500+ words)</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block font-bold text-slate-700 mb-1">Additional Instructions</label>
                  <textarea
                    rows={2}
                    value={aiInstructions}
                    onChange={(e) => setAiInstructions(e.target.value)}
                    placeholder="Mention GST/DPDP readiness, Vadodara engineering team, etc."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAiModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={aiGenerating}
                  onClick={() => handleAiGenerate("full_page")}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{aiGenerating ? "Generating with Gemini..." : "Generate Full Page Content"}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Publish Confirmation Dialog */}
        {confirmPublishOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 border border-slate-200 shadow-2xl">
              <h3 className="text-base font-extrabold text-slate-900">Confirm Publish CMS Page</h3>
              <p className="text-xs text-slate-600">
                Publish <strong>{title}</strong> to live URL{" "}
                <code className="text-blue-700">/{mainCategory}/{slug}</code>?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setConfirmPublishOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleSavePage("published")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Confirm &amp; Publish
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold uppercase mb-2">
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Settings → CMS Pages &amp; AI Content Studio</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">CMS Pages Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Automatically synced with AI Solutions ({subcategories.filter((s) => s.mainCategory === "ai-solutions").length}) and Products ({subcategories.filter((s) => s.mainCategory === "products").length}) menu subcategories.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadPages}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={resetEditorForNew}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Page</span>
          </button>
        </div>
      </div>

      {/* Category Tabs & Filters */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Pages" },
            { id: "ai-solutions", label: "AI Solutions Pages" },
            { id: "products", label: "Products Pages" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setActiveCatTab(t.id as any);
                setFilterSubcat("all");
                setPageNum(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeCatTab === t.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPageNum(1);
              }}
              placeholder="Search title, slug, subcategory..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <select
            value={filterSubcat}
            onChange={(e) => {
              setFilterSubcat(e.target.value);
              setPageNum(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
          >
            <option value="all">All Subcategories</option>
            {subcategories
              .filter((s) => activeCatTab === "all" || s.mainCategory === activeCatTab)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label} ({s.mainCategory})
                </option>
              ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPageNum(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="unpublished">Unpublished</option>
            <option value="scheduled">Scheduled</option>
          </select>
        </div>
      </div>

      {/* Listing Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <th className="py-3 px-4">Page ID</th>
              <th className="py-3 px-4">Page Title</th>
              <th className="py-3 px-4">Main Category</th>
              <th className="py-3 px-4">Subcategory</th>
              <th className="py-3 px-4">URL Slug</th>
              <th className="py-3 px-4">Last Updated</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pages.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-500">
                  {loading
                    ? "Loading CMS pages..."
                    : 'No CMS pages yet. Click "Add New Page" to create & generate AI content for any AI Solutions or Products subcategory.'}
                </td>
              </tr>
            ) : (
              pages.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-slate-500">#{p.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{p.title}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                      {p.main_category === "products" ? "Products" : "AI Solutions"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-700">{p.subcategory_label}</td>
                  <td className="py-3 px-4 font-mono text-slate-600">/{p.main_category}/{p.slug}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono">
                    {String(p.updated_at || "").slice(0, 10)}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        p.status === "published"
                          ? "bg-emerald-100 text-emerald-700"
                          : p.status === "draft"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      onClick={() => openEditorForPage(p)}
                      className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold inline-flex items-center gap-1"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    {p.status === "published" && (
                      <a
                        href={`/${p.main_category}/${p.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>View</span>
                      </a>
                    )}
                    <button
                      onClick={() => handleDuplicate(p.id)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Duplicate</span>
                    </button>
                    <button
                      onClick={() => setDeleteTarget(p)}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing page {pageNum} of {totalPages} ({total} total)
          </span>
          <div className="flex gap-2">
            <button
              disabled={pageNum <= 1}
              onClick={() => setPageNum((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              disabled={pageNum >= totalPages}
              onClick={() => setPageNum((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="max-w-md w-full rounded-2xl bg-white p-6 space-y-4 border border-slate-200 shadow-2xl">
            <h3 className="text-base font-extrabold text-rose-700">Confirm Delete CMS Page</h3>
            <p className="text-xs text-slate-600">
              Permanently delete <strong>{deleteTarget.title}</strong> (/{deleteTarget.main_category}/{deleteTarget.slug})?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
