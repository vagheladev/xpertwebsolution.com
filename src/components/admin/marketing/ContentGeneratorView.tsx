"use client";

import React, { useState, useEffect } from "react";
import {
  Send,
  Sparkles,
  Layers,
  Copy,
  Check,
  Save,
  Share2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Linkedin,
  Facebook,
  Instagram,
  Globe,
  Tag,
  Link2,
  FileText,
  Clock,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { MarketingContent, MarketingTopic, ContentType } from "@/types/marketing";

interface ContentGeneratorViewProps {
  actorName?: string;
  initialTopic?: MarketingTopic | null;
  onNavigateToImages?: (contentId: number) => void;
}

const CONTENT_TYPES: { id: ContentType; label: string }[] = [
  { id: "educational", label: "Educational & Architecture Guides" },
  { id: "promotional", label: "Promotional & Service Offerings" },
  { id: "technical_tips", label: "Technical Tips & Best Practices" },
  { id: "project_showcase", label: "Project Showcase & Live Systems" },
  { id: "case_study", label: "Enterprise Case Study" },
  { id: "industry_insights", label: "Industry Trends & Analysis" },
  { id: "product_promotion", label: "Product Spotlight (ERP/CRM)" },
  { id: "technology_news", label: "Verified Technology News" },
];

export function ContentGeneratorView({
  actorName,
  initialTopic,
  onNavigateToImages,
}: ContentGeneratorViewProps) {
  const [topics, setTopics] = useState<MarketingTopic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(initialTopic ? String(initialTopic.id) : "");
  const [customTopicTitle, setCustomTopicTitle] = useState<string>("");
  const [selectedContentType, setSelectedContentType] = useState<ContentType>("educational");

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedTab, setCopiedTab] = useState<string | null>(null);

  // Active Draft Content
  const [draft, setDraft] = useState<Partial<MarketingContent> | null>(null);
  const [activePlatformTab, setActivePlatformTab] = useState<"overview" | "linkedin" | "facebook" | "instagram" | "gmb">("overview");

  // Recent Drafts
  const [recentDrafts, setRecentDrafts] = useState<MarketingContent[]>([]);
  const [loadingDrafts, setLoadingDrafts] = useState(false);

  useEffect(() => {
    fetchApprovedTopics();
    fetchRecentDrafts();
  }, []);

  const fetchApprovedTopics = async () => {
    try {
      const res = await fetch("/api/marketing/topics?limit=50");
      const data = await res.json();
      if (data.success && data.topics) {
        setTopics(data.topics);
      }
    } catch (err) {
      console.error("Failed to load topics:", err);
    }
  };

  const fetchRecentDrafts = async () => {
    setLoadingDrafts(true);
    try {
      const res = await fetch("/api/marketing/content?limit=10");
      const data = await res.json();
      if (data.success && data.content) {
        setRecentDrafts(data.content);
        if (!draft && data.content.length > 0) {
          setDraft(data.content[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load recent drafts:", err);
    } finally {
      setLoadingDrafts(false);
    }
  };

  const handleGenerateCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setSaveSuccess(false);

    try {
      const selectedTopicObj = topics.find((t) => String(t.id) === selectedTopicId);
      const res = await fetch("/api/marketing/content/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({
          topic: selectedTopicObj,
          customTopicTitle: selectedTopicObj ? undefined : customTopicTitle,
          contentType: selectedContentType,
        }),
      });

      const data = await res.json();
      if (data.success && data.content) {
        setDraft(data.content);
        setActivePlatformTab("linkedin");
        await fetchRecentDrafts();
      }
    } catch (err) {
      console.error("Generation error:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async (status: string) => {
    if (!draft || !draft.id) return;
    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch("/api/marketing/content", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({
          ...draft,
          status,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setDraft(data.content);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await fetchRecentDrafts();
      }
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, tab: string) => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text);
    setCopiedTab(tab);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <Send className="w-5 h-5 text-indigo-400" />
            <span>AI Multi-Platform Content Generator</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Produce original, non-repetitive copy for LinkedIn, Facebook, Instagram, and Google Business with verified brand UTMs.
          </p>
        </div>

        {draft && (
          <div className="flex items-center gap-3">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" />
                <span>Saved Successfully</span>
              </span>
            )}
            <button
              onClick={() => handleSaveDraft("draft")}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
            >
              Save Draft
            </button>
            <button
              onClick={() => handleSaveDraft("approved")}
              disabled={saving}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Approve Copy</span>
            </button>
          </div>
        )}
      </div>

      {/* Generator Prompt Box */}
      <form onSubmit={handleGenerateCopy} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>Select Source Topic & Format</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Approved Research Topic
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => {
                setSelectedTopicId(e.target.value);
                if (e.target.value) setCustomTopicTitle("");
              }}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 truncate"
            >
              <option value="">-- Choose from Researched Topics (or enter custom title below) --</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  [{t.category.toUpperCase()}] {t.suggested_heading}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Content Style / Type</label>
            <select
              value={selectedContentType}
              onChange={(e) => setSelectedContentType(e.target.value as ContentType)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
            >
              {CONTENT_TYPES.map((ct) => (
                <option key={ct.id} value={ct.id}>
                  {ct.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!selectedTopicId && (
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Custom Content Subject / Title</label>
            <input
              type="text"
              value={customTopicTitle}
              onChange={(e) => setCustomTopicTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
              placeholder="e.g. Architecting Scalable Cloud Microservices with Next.js 15 & Docker"
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-mono">
            Model: Builtin Enterprise Synthesizer (Zero-Distortion)
          </span>

          <button
            type="submit"
            disabled={generating || (!selectedTopicId && !customTopicTitle)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-black font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Generate Multi-Platform Copy</span>
          </button>
        </div>
      </form>

      {/* Editor & Multi-Platform Workstation */}
      {draft ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Editing Panel */}
          <div className="lg:col-span-3 space-y-4">
            {/* Platform Sub-Tabs */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
              <button
                onClick={() => setActivePlatformTab("overview")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activePlatformTab === "overview"
                    ? "bg-slate-800 text-black border border-slate-700"
                    : "text-slate-400 hover:text-black"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Master Copy</span>
              </button>

              <button
                onClick={() => setActivePlatformTab("linkedin")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activePlatformTab === "linkedin"
                    ? "bg-blue-600 text-black shadow-md shadow-blue-500/20"
                    : "text-slate-400 hover:text-black"
                }`}
              >
                <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                <span>LinkedIn Version</span>
              </button>

              <button
                onClick={() => setActivePlatformTab("facebook")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activePlatformTab === "facebook"
                    ? "bg-blue-500 text-black shadow-md shadow-blue-500/20"
                    : "text-slate-400 hover:text-black"
                }`}
              >
                <Facebook className="w-3.5 h-3.5 text-blue-400" />
                <span>Facebook Version</span>
              </button>

              <button
                onClick={() => setActivePlatformTab("instagram")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activePlatformTab === "instagram"
                    ? "bg-pink-600 text-black shadow-md shadow-pink-500/20"
                    : "text-slate-400 hover:text-black"
                }`}
              >
                <Instagram className="w-3.5 h-3.5 text-pink-400" />
                <span>Instagram Version</span>
              </button>

              <button
                onClick={() => setActivePlatformTab("gmb")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  activePlatformTab === "gmb"
                    ? "bg-emerald-600 text-black shadow-md shadow-emerald-500/20"
                    : "text-slate-400 hover:text-black"
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-400" />
                <span>Google Business</span>
              </button>
            </div>

            {/* Tab 1: Overview & Meta Fields */}
            {activePlatformTab === "overview" && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Main Headline</label>
                  <input
                    type="text"
                    value={draft.main_heading || ""}
                    onChange={(e) => setDraft({ ...draft, main_heading: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Secondary Headline</label>
                  <input
                    type="text"
                    value={draft.secondary_heading || ""}
                    onChange={(e) => setDraft({ ...draft, secondary_heading: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Short Preview Description</label>
                  <textarea
                    rows={2}
                    value={draft.short_description || ""}
                    onChange={(e) => setDraft({ ...draft, short_description: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Call-to-Action (CTA)</label>
                    <input
                      type="text"
                      value={draft.call_to_action || ""}
                      onChange={(e) => setDraft({ ...draft, call_to_action: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">Destination URL (with UTM)</label>
                    <input
                      type="text"
                      value={draft.target_url || ""}
                      onChange={(e) => setDraft({ ...draft, target_url: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-mono text-[11px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: LinkedIn Version */}
            {activePlatformTab === "linkedin" && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sky-400 flex items-center gap-1.5">
                    <Linkedin className="w-4 h-4" />
                    <span>Formatted LinkedIn Copy ({draft.caption_linkedin?.length || 0} chars)</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(draft.caption_linkedin || "", "linkedin")}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-black transition-colors"
                  >
                    {copiedTab === "linkedin" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTab === "linkedin" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <textarea
                  rows={14}
                  value={draft.caption_linkedin || ""}
                  onChange={(e) => setDraft({ ...draft, caption_linkedin: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-blue-500 font-mono leading-relaxed"
                />
              </div>
            )}

            {/* Tab 3: Facebook Version */}
            {activePlatformTab === "facebook" && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                    <Facebook className="w-4 h-4" />
                    <span>Facebook Feed Caption ({draft.caption_facebook?.length || 0} chars)</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(draft.caption_facebook || "", "facebook")}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-black transition-colors"
                  >
                    {copiedTab === "facebook" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTab === "facebook" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <textarea
                  rows={12}
                  value={draft.caption_facebook || ""}
                  onChange={(e) => setDraft({ ...draft, caption_facebook: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-blue-500 font-sans leading-relaxed"
                />
              </div>
            )}

            {/* Tab 4: Instagram Version */}
            {activePlatformTab === "instagram" && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-pink-400 flex items-center gap-1.5">
                    <Instagram className="w-4 h-4" />
                    <span>Instagram Caption & Hashtag Block ({draft.caption_instagram?.length || 0} chars)</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(draft.caption_instagram || "", "instagram")}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-black transition-colors"
                  >
                    {copiedTab === "instagram" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTab === "instagram" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <textarea
                  rows={14}
                  value={draft.caption_instagram || ""}
                  onChange={(e) => setDraft({ ...draft, caption_instagram: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-pink-500 font-sans leading-relaxed"
                />
              </div>
            )}

            {/* Tab 5: Google Business Version */}
            {activePlatformTab === "gmb" && (
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <Globe className="w-4 h-4" />
                    <span>Google Business Profile Local Post ({draft.caption_gmb?.length || 0} chars)</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(draft.caption_gmb || "", "gmb")}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-black transition-colors"
                  >
                    {copiedTab === "gmb" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTab === "gmb" ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <textarea
                  rows={8}
                  value={draft.caption_gmb || ""}
                  onChange={(e) => setDraft({ ...draft, caption_gmb: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-emerald-500 font-sans leading-relaxed"
                />
              </div>
            )}
          </div>

          {/* Right Column: Content Metadata & History */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Content Metadata</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase">
                    {draft.status || "ai_generated"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Content Type:</span>
                  <span className="text-slate-200 capitalize">{draft.content_type?.replace(/_/g, " ")}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Created By:</span>
                  <span className="text-slate-200">{draft.created_by || "AI Synthesizer"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Hashtags:</span>
                  <span className="text-sky-400 font-mono text-[11px]">{draft.hashtags?.length || 0} tags</span>
                </div>
              </div>
            </div>

            {/* Recent Drafts List */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Recent Generated Copy</h4>
              {loadingDrafts ? (
                <div className="text-center py-4 text-xs text-slate-500">Loading drafts...</div>
              ) : recentDrafts.length === 0 ? (
                <div className="text-center py-4 text-xs text-slate-500">No previous drafts.</div>
              ) : (
                <div className="space-y-2">
                  {recentDrafts.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setDraft(d)}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                        draft.id === d.id
                          ? "bg-indigo-600/10 border-indigo-500/30 text-black"
                          : "bg-slate-950/40 border-slate-800/80 text-slate-300 hover:bg-slate-800/60"
                      }`}
                    >
                      <p className="font-bold truncate">{d.main_heading}</p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                        <span className="capitalize">{d.content_type.replace(/_/g, " ")}</span>
                        <span className="font-mono text-indigo-400">{d.status}</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-12 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-black">No Content Draft Selected</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Select an approved topic above and click "Generate Multi-Platform Copy" to synthesize ready-to-publish posts.
          </p>
        </div>
      )}
    </div>
  );
}
