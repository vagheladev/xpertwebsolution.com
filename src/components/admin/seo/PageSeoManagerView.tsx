"use client";

import React, { useState, useEffect } from "react";
import {
  Globe2,
  Search,
  CheckCircle2,
  AlertCircle,
  Save,
  RefreshCw,
  Eye,
  Smartphone,
  Monitor,
  Share2,
  Tag,
  Link2,
  Shield,
  FileCode,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { SeoPageRecord } from "@/types/seo";

const AVAILABLE_PAGES = [
  { key: "home", label: "Home Page (/)", path: "/" },
  { key: "services", label: "Services Overview (/services)", path: "/services" },
  { key: "ai_solutions", label: "AI Solutions (/ai-solutions)", path: "/ai-solutions" },
  { key: "products", label: "Products Catalog (/products)", path: "/products" },
  { key: "projects", label: "Case Studies & Projects (/projects)", path: "/projects" },
  { key: "insights", label: "Tech Insights & Blog (/insights)", path: "/insights" },
  { key: "about", label: "About Us (/about)", path: "/about" },
  { key: "contact", label: "Contact Us (/contact)", path: "/contact" },
  // Dedicated Service Landing Pages
  { key: "service_agentic_ai", label: "Service: Agentic AI Development", path: "/services/agentic-ai" },
  { key: "service_ai_automation", label: "Service: AI Automation Services", path: "/services/ai-automation" },
  { key: "service_custom_software", label: "Service: Custom Software Development", path: "/services/custom-software" },
  { key: "service_pharmacy_erp", label: "Service: Pharmacy ERP Software", path: "/services/pharmacy-erp" },
  { key: "service_erp_development", label: "Service: ERP Software Development", path: "/services/erp-development" },
  { key: "service_ai_chatbots", label: "Service: AI Chatbot Development", path: "/services/ai-chatbots" },
  { key: "service_dedicated_developers", label: "Service: Dedicated Developers", path: "/services/dedicated-developers" },
  { key: "service_web_development", label: "Service: Web Application Development", path: "/services/web-development" },
];

const LOCALES = [
  { code: "en", label: "English (Default)", flag: "🇺🇸" },
  { code: "hi", label: "Hindi (हिन्दी)", flag: "🇮🇳" },
  { code: "gu", label: "Gujarati (ગુજરાતી)", flag: "🇮🇳" },
];

interface PageSeoManagerViewProps {
  actorName?: string;
  actorId?: number;
}

export function PageSeoManagerView({ actorName, actorId }: PageSeoManagerViewProps) {
  const [selectedPageKey, setSelectedPageKey] = useState("home");
  const [selectedLocale, setSelectedLocale] = useState("en");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [previewMode, setPreviewMode] = useState<"google" | "social">("google");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<SeoPageRecord>>({
    page_key: "home",
    locale: "en",
    path: "/",
    meta_title: "",
    meta_description: "",
    focus_keyword: "",
    secondary_keywords: [],
    canonical_url: "https://www.xpertwebsolution.com/",
    og_title: "",
    og_description: "",
    og_image: "/og-image.png",
    twitter_card: "summary_large_image",
    robots_index: true,
    robots_follow: true,
    schema_type: "Organization",
    is_published: true,
  });

  const [secondaryKeywordsInput, setSecondaryKeywordsInput] = useState("");

  // Fetch page SEO metadata when pageKey or locale changes
  useEffect(() => {
    async function loadPageSeo() {
      setLoading(true);
      try {
        const res = await fetch(`/api/seo/metadata?pageKey=${selectedPageKey}&locale=${selectedLocale}`);
        const data = await res.json();
        const currentPageDef = AVAILABLE_PAGES.find((p) => p.key === selectedPageKey);

        if (data.success && data.page) {
          const page = data.page;
          setFormData({
            ...page,
            robots_index: page.robots_index !== 0 && page.robots_index !== false,
            robots_follow: page.robots_follow !== 0 && page.robots_follow !== false,
            is_published: page.is_published !== 0 && page.is_published !== false,
          });
          setSecondaryKeywordsInput(
            Array.isArray(page.secondary_keywords)
              ? page.secondary_keywords.join(", ")
              : ""
          );
        } else {
          // Initialize fresh defaults
          const basePath = currentPageDef?.path || "/";
          const localizedPath = selectedLocale === "en" ? basePath : `/${selectedLocale}${basePath === "/" ? "" : basePath}`;
          setFormData({
            page_key: selectedPageKey,
            locale: selectedLocale,
            path: localizedPath,
            meta_title: `${currentPageDef?.label.split(" (")[0]} | XPERT WEB SOLUTION`,
            meta_description: "Enterprise AI solutions, custom software engineering, and business automation.",
            focus_keyword: "",
            secondary_keywords: [],
            canonical_url: `https://www.xpertwebsolution.com${localizedPath}`,
            og_title: "",
            og_description: "",
            og_image: "/og-image.png",
            twitter_card: "summary_large_image",
            robots_index: true,
            robots_follow: true,
            schema_type: selectedPageKey === "home" ? "Organization" : "WebPage",
            is_published: true,
          });
          setSecondaryKeywordsInput("");
        }
      } catch (err) {
        console.error("Error loading page SEO metadata:", err);
      } finally {
        setLoading(false);
      }
    }

    loadPageSeo();
  }, [selectedPageKey, selectedLocale]);

  // Handle Form Submission
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToastMessage(null);

    try {
      const secKeywords = secondaryKeywordsInput
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);

      const payload = {
        ...formData,
        page_key: selectedPageKey,
        locale: selectedLocale,
        secondary_keywords: secKeywords,
        adminUserId: actorId,
        adminUserName: actorName || "SEO Admin",
      };

      const res = await fetch("/api/seo/metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      if (result.success) {
        setToastMessage("SEO metadata successfully saved and live!");
        setTimeout(() => setToastMessage(null), 4000);
      } else {
        alert("Failed to save: " + (result.error || JSON.stringify(result.errors)));
      }
    } catch (err: any) {
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  }

  // Character Count Analysis
  const titleLen = formData.meta_title?.length || 0;
  const descLen = formData.meta_description?.length || 0;
  const isTitleIdeal = titleLen >= 50 && titleLen <= 60;
  const isDescIdeal = descLen >= 140 && descLen <= 160;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Bar: Selector Controls */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Target Public Page
            </label>
            <select
              value={selectedPageKey}
              onChange={(e) => setSelectedPageKey(e.target.value)}
              className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm font-medium focus:border-blue-500 focus:outline-none min-w-[280px]"
            >
              <optgroup label="Core Website Pages">
                {AVAILABLE_PAGES.slice(0, 8).map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Dedicated Service Landing Pages">
                {AVAILABLE_PAGES.slice(8).map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Language Version
            </label>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setSelectedLocale(loc.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                    selectedLocale === loc.code
                      ? "bg-blue-600 text-black shadow-md shadow-blue-500/20"
                      : "text-slate-400 hover:text-black"
                  }`}
                >
                  <span>{loc.flag}</span>
                  <span>{loc.label.split(" ")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Status Badge & Path Indicator */}
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-400">Target Path</div>
            <div className="text-sm font-mono text-cyan-400">{formData.path || "/"}</div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              formData.robots_index
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                : "bg-rose-500/10 text-rose-400 border-rose-500/30"
            }`}
          >
            {formData.robots_index ? "Indexable" : "NoIndex"}
          </div>
        </div>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Grid: Live SERP Preview (Left/Top) & Form Editor (Right/Bottom) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Previews & Real-time SERP Inspector */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-black flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <span>Live SERP & Social Preview</span>
              </h3>
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewMode("google")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    previewMode === "google" ? "bg-blue-600 text-black" : "text-slate-400"
                  }`}
                >
                  Google SERP
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("social")}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    previewMode === "social" ? "bg-blue-600 text-black" : "text-slate-400"
                  }`}
                >
                  Social Share
                </button>
              </div>
            </div>

            {/* Google SERP Snippet Preview */}
            {previewMode === "google" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Google Search Snippet</span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("desktop")}
                      className={`flex items-center gap-1 ${
                        previewDevice === "desktop" ? "text-cyan-400 font-semibold" : "text-slate-500"
                      }`}
                    >
                      <Monitor className="w-3.5 h-3.5" />
                      <span>Desktop</span>
                    </button>
                    <span>|</span>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice("mobile")}
                      className={`flex items-center gap-1 ${
                        previewDevice === "mobile" ? "text-cyan-400 font-semibold" : "text-slate-500"
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Mobile</span>
                    </button>
                  </div>
                </div>

                {/* Google Card Simulator (Light Google styling inside dark frame for accurate preview) */}
                <div
                  className={`p-4 rounded-xl bg-white text-slate-900 border border-slate-300 shadow-sm transition-all ${
                    previewDevice === "mobile" ? "max-w-[360px] mx-auto text-sm" : "w-full"
                  }`}
                >
                  {/* Google Header / Favicon */}
                  <div className="flex items-center gap-2 mb-1.5 text-xs text-slate-700">
                    <div className="w-4 h-4 rounded-full bg-blue-600 flex items-center justify-center text-[9px] text-black font-bold">
                      X
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 leading-none">XPERT WEB SOLUTION</div>
                      <div className="text-[11px] text-slate-500 truncate max-w-[280px]">
                        https://xpertwebsolution.com{formData.path === "/" ? "" : formData.path}
                      </div>
                    </div>
                  </div>

                  {/* Title */}
                  <h4 className="text-blue-800 hover:underline font-medium text-base sm:text-lg line-clamp-1 leading-snug cursor-pointer mb-1">
                    {formData.meta_title || "XPERT WEB SOLUTION — AI Development"}
                  </h4>

                  {/* Description */}
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {formData.meta_description || "Add meta description to preview how your page appears in search results."}
                  </p>
                </div>

                {/* Google SERP Guidance Indicators */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Title Length:</span>
                    <span className={isTitleIdeal ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
                      {titleLen}/60 chars {isTitleIdeal ? "✓ Ideal" : titleLen > 60 ? "⚠️ Over 60" : "⚠️ Too short"}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isTitleIdeal ? "bg-emerald-500" : titleLen > 60 ? "bg-rose-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${Math.min(100, (titleLen / 60) * 100)}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2">
                    <span className="text-slate-400">Description Length:</span>
                    <span className={isDescIdeal ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
                      {descLen}/160 chars {isDescIdeal ? "✓ Ideal" : descLen > 160 ? "⚠️ Over 160" : "⚠️ Too short"}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        isDescIdeal ? "bg-emerald-500" : descLen > 160 ? "bg-rose-500" : "bg-amber-500"
                      }`}
                      style={{ width: `${Math.min(100, (descLen / 160) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Social Sharing (Open Graph) Preview */}
            {previewMode === "social" && (
              <div className="space-y-4">
                <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
                  <div className="h-40 bg-slate-800 relative flex items-center justify-center text-slate-500 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData.og_image || "/og-image.png"}
                      alt="OG Preview"
                      className="w-full h-full object-cover"
                      onError={(e: any) => {
                        e.target.style.display = "none";
                      }}
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      XPERTWEBSOLUTION.COM
                    </div>
                    <div className="text-sm font-bold text-black line-clamp-1">
                      {formData.og_title || formData.meta_title || "Social Title"}
                    </div>
                    <div className="text-xs text-slate-400 line-clamp-2">
                      {formData.og_description || formData.meta_description || "Social Description"}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Complete Form Editor */}
        <div className="lg:col-span-7">
          <form onSubmit={handleSave} className="p-7 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-black">Metadata & SEO Configuration</h3>
                <p className="text-xs text-slate-400">
                  Configuring {AVAILABLE_PAGES.find((p) => p.key === selectedPageKey)?.label} ({selectedLocale.toUpperCase()})
                </p>
              </div>

              <button
                type="submit"
                disabled={saving || loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black text-sm font-semibold shadow-lg shadow-blue-500/20 disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Page SEO</span>
                  </>
                )}
              </button>
            </div>

            {/* Meta Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Meta Title <span className="text-rose-400">*</span>
                </label>
                <span className="text-xs text-slate-400">{titleLen} / 60</span>
              </div>
              <input
                type="text"
                value={formData.meta_title || ""}
                onChange={(e) => setFormData({ ...formData, meta_title: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                placeholder="Enterprise AI Development & Software Solutions | XPERT WEB SOLUTION"
              />
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">
                  Meta Description <span className="text-rose-400">*</span>
                </label>
                <span className="text-xs text-slate-400">{descLen} / 160</span>
              </div>
              <textarea
                rows={3}
                value={formData.meta_description || ""}
                onChange={(e) => setFormData({ ...formData, meta_description: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none leading-relaxed"
                placeholder="We build enterprise-grade autonomous AI swarms, custom software platforms, and cloud automation suites."
              />
            </div>

            {/* Focus & Secondary Keywords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Focus Keyword</span>
                </label>
                <input
                  type="text"
                  value={formData.focus_keyword || ""}
                  onChange={(e) => setFormData({ ...formData, focus_keyword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                  placeholder="AI Development Company"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Secondary Keywords (Comma Separated)</span>
                </label>
                <input
                  type="text"
                  value={secondaryKeywordsInput}
                  onChange={(e) => setSecondaryKeywordsInput(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                  placeholder="Agentic AI, Custom Software, ERP System"
                />
              </div>
            </div>

            {/* Canonical URL & Path */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Canonical URL</span>
                </label>
                <input
                  type="url"
                  value={formData.canonical_url || ""}
                  onChange={(e) => setFormData({ ...formData, canonical_url: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <FileCode className="w-3.5 h-3.5 text-purple-400" />
                  <span>Schema Type</span>
                </label>
                <select
                  value={formData.schema_type || "WebPage"}
                  onChange={(e) => setFormData({ ...formData, schema_type: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-black text-sm focus:border-blue-500 focus:outline-none"
                >
                  <option value="WebPage">WebPage (General)</option>
                  <option value="Organization">Organization (Brand / Corporate)</option>
                  <option value="Service">Service (Service Landing Page)</option>
                  <option value="SoftwareApplication">SoftwareApplication (SaaS / Products)</option>
                  <option value="Article">Article (Tech Insights)</option>
                </select>
              </div>
            </div>

            {/* Open Graph Overrides */}
            <div className="pt-2 border-t border-slate-800/80 space-y-4">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Open Graph & Social Sharing Customization</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Social Card Image URL</label>
                  <input
                    type="text"
                    value={formData.og_image || ""}
                    onChange={(e) => setFormData({ ...formData, og_image: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-black text-xs font-mono"
                    placeholder="/og-image.png"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Twitter/X Card Format</label>
                  <select
                    value={formData.twitter_card || "summary_large_image"}
                    onChange={(e) => setFormData({ ...formData, twitter_card: e.target.value })}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-black text-xs"
                  >
                    <option value="summary_large_image">Large Image Card (Recommended)</option>
                    <option value="summary">Standard Summary Card</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Robots Crawling Directives */}
            <div className="pt-2 border-t border-slate-800/80 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>Robots Crawling & Indexing Directives</span>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={!!formData.robots_index}
                    onChange={(e) => setFormData({ ...formData, robots_index: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-slate-950 border-slate-700"
                  />
                  <span>Allow Google Indexing (`index`)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={!!formData.robots_follow}
                    onChange={(e) => setFormData({ ...formData, robots_follow: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-slate-950 border-slate-700"
                  />
                  <span>Follow Links on this Page (`follow`)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-300">
                  <input
                    type="checkbox"
                    checked={!!formData.is_published}
                    onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-0 bg-slate-950 border-slate-700"
                  />
                  <span>Published & Eligible for Sitemap</span>
                </label>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
