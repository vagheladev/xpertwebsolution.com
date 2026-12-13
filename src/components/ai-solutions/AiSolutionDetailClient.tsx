"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Network,
  Sparkles,
  MessageCircle,
  Database,
  FileText,
  Workflow,
  Cpu,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ChevronRight,
  ChevronDown,
  TrendingUp,
  Activity,
  Globe,
  Share2,
  Copy,
  Check,
  Linkedin,
  Twitter,
  Facebook,
  Code2,
  Users,
  Layers,
  BarChart,
  Layout,
  MessageSquare,
  Target,
  Search,
  FileCheck,
  Lock,
  Receipt,
  Calculator,
  Upload,
  CreditCard,
  Mail,
  GitBranch,
  Calendar,
  Server,
  Shield,
  ExternalLink,
} from "lucide-react";
import { AI_SOLUTIONS_PAGES, type AiSolutionPillar } from "@/data/ai-solutions";
import { trackConversion } from "@/lib/seo-conversion-tracker";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Bot,
  Network,
  Sparkles,
  MessageCircle,
  Database,
  FileText,
  Workflow,
  Cpu,
  Code2,
  Users,
  Layers,
  BarChart,
  Layout,
  MessageSquare,
  Target,
  Search,
  FileCheck,
  Lock,
  Receipt,
  Calculator,
  Upload,
  CreditCard,
  Mail,
  GitBranch,
  Calendar,
  Server,
  ShieldCheck,
  CheckCircle2,
  Activity,
  Globe,
  Zap,
};

interface AiSolutionDetailClientProps {
  pillar: AiSolutionPillar;
}

export function AiSolutionDetailClient({ pillar }: AiSolutionDetailClientProps) {
  const [selectedCountry, setSelectedCountry] = useState<string>(
    pillar.countryInsights[0]?.countryCode || "US"
  );
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Proposal form state
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [projectBrief, setProjectBrief] = useState("");

  const MainIcon = ICON_MAP[pillar.icon] || Bot;
  const pageUrl = `https://www.xpertwebsolution.com/ai-solutions/${pillar.slug}`;
  const shareText = encodeURIComponent(
    `${pillar.title} — ${pillar.metaDescription} | XPERT WEB SOLUTION`
  );
  const encodedUrl = encodeURIComponent(pageUrl);

  const whatsappMessage = encodeURIComponent(
    `Hello Xpert Web Solution team, I am exploring ${pillar.title} (${pillar.focusKeyword}). Can we discuss architecture and timeline?`
  );
  const whatsappUrl = `https://wa.me/918488899089?text=${whatsappMessage}`;

  const activeCountryInsight =
    pillar.countryInsights.find((c) => c.countryCode === selectedCountry) ||
    pillar.countryInsights[0];

  const siblingPillars = AI_SOLUTIONS_PAGES.filter((p) => p.slug !== pillar.slug);

  const handleCopyShareUrl = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(pageUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleDirectInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone) {
      alert("Please fill in your name, email, and phone number.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: clientName,
          email: clientEmail,
          phone: clientPhone,
          projectType: `AI Solution: ${pillar.title}`,
          message:
            projectBrief ||
            `Architecture scoping request from dedicated AI page: ${pillar.title}`,
        }),
      }).then((r) => r.json());

      if (res.success) {
        setFormSubmitted(true);
        trackConversion("request_quote", {
          service: pillar.slug,
          serviceTitle: pillar.title,
        });
      } else {
        alert(res.message || "Failed to submit inquiry. Please try again.");
      }
    } catch {
      alert("Network error. Please try again or reach out on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 overflow-x-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-0 right-1/4 w-[700px] h-[420px] bg-violet-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/5 w-[600px] h-[380px] bg-blue-600/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Breadcrumb + Submenu Quick Switcher */}
      <div className="relative z-10 border-b border-slate-800/70 bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-slate-400"
          >
            <Link href="/" className="hover:text-sky-400 transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <Link
              href="/ai-solutions"
              className="hover:text-violet-400 transition-colors"
            >
              AI Solutions
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            <span className="text-violet-300 font-semibold truncate">
              {pillar.title}
            </span>
          </nav>

          {/* SMO Quick Share Links */}
          <div className="flex items-center gap-2 text-xs">
            <span className="hidden sm:inline text-[11px] font-mono text-slate-400 mr-1 flex items-center gap-1">
              <Share2 className="w-3 h-3 text-violet-400" />
              SMO Share:
            </span>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-sky-400 hover:border-sky-500/40 transition-colors"
              title="Share on LinkedIn"
              aria-label="Share on LinkedIn"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-sky-400 hover:border-sky-500/40 transition-colors"
              title="Share on X / Twitter"
              aria-label="Share on X"
            >
              <Twitter className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-blue-400 hover:border-blue-500/40 transition-colors"
              title="Share on Facebook"
              aria-label="Share on Facebook"
            >
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
              title="Share on WhatsApp"
              aria-label="Share on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleCopyShareUrl}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-violet-500/40 text-[11px] font-mono transition-colors cursor-pointer"
              title="Copy Canonical SEO URL"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-12 pb-16 lg:pb-20 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r ${pillar.gradient} text-white text-xs font-bold shadow-lg`}
                >
                  <MainIcon className="w-3.5 h-3.5" />
                  <span>{pillar.badge}</span>
                </span>
                <span className="px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-mono">
                  {pillar.focusKeyword}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
                {pillar.headline}
              </h1>

              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
                {pillar.subheadline}
              </p>

              {/* Action CTAs */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <a
                  href="#ai-inquiry-form"
                  onClick={() =>
                    trackConversion("contact_intent", {
                      service: pillar.slug,
                      action: "ai_hero_cta",
                    })
                  }
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-sm shadow-xl shadow-violet-600/25 transition-all flex items-center gap-2"
                >
                  <span>{pillar.ctaText}</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() =>
                    trackConversion("whatsapp_click", {
                      service: pillar.slug,
                      channel: "whatsapp_direct",
                    })
                  }
                  className="px-5 py-3.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-semibold text-sm transition-all flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp AI Architect</span>
                </a>

                <Link
                  href="/get-a-quote"
                  className="px-5 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-sky-500 text-slate-200 hover:text-white font-semibold text-sm transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>AI Scope Estimator</span>
                </Link>
              </div>

              {/* SEO Keywords Strip */}
              <div className="pt-3 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-semibold text-slate-400">
                  Target SEO Keywords:
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 border border-sky-500/30 text-sky-300 font-mono">
                  {pillar.focusKeyword}
                </span>
                {pillar.secondaryKeywords.map((kw, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300 font-mono"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: Performance Metrics Card */}
            <div className="lg:col-span-4 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
                  Production Benchmarks
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {pillar.performanceMetrics.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800"
                  >
                    <div className="text-xl sm:text-2xl font-extrabold text-white">
                      {m.value}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300 leading-relaxed">
                <span className="font-bold text-emerald-200">Verified ROI:</span>{" "}
                {pillar.roi}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Strategic Overview, Real-World Use Case & Architecture */}
      <section className="relative z-10 py-16 bg-slate-950/60 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-violet-400">
                Top Content & Engineering Blueprint
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                How We Engineer {pillar.title} for Enterprise Scale
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {pillar.overview}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2.5">
              <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-2 font-bold">
                <Activity className="w-4 h-4" />
                <span>Real-World Production Deployment</span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {pillar.businessUseCase}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
                Architecture Specifications
              </span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="space-y-3">
              {pillar.architecture.map((spec, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300"
                >
                  <Zap className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800">
              <div className="text-[11px] font-mono text-slate-400 mb-2">
                Core Tech Stack:
              </div>
              <div className="flex flex-wrap gap-2">
                {pillar.techStack.map((tech, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-sky-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Technical Capabilities Grid */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <span className="text-xs font-mono uppercase tracking-wider text-cyan-400">
            Production Capabilities
          </span>
          <h2 className="text-3xl font-extrabold text-white">
            What You Get With {pillar.title}
          </h2>
          <p className="text-sm text-slate-400">
            Engineered with automated evaluation benchmarks, RBAC security, and full source-code ownership.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillar.capabilities.map((cap, idx) => {
            const CapIcon = ICON_MAP[cap.icon] || Cpu;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-violet-500/40 transition-all space-y-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <CapIcon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-violet-300 transition-colors">
                  {cap.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Country-Wise SEO Strategy & Compliance Comparison */}
      <section className="relative z-10 py-16 bg-slate-950/80 border-y border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                <span>Global & Country-Wise SEO Deployment</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {pillar.title} Across Target Markets
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
                Compare regional compliance standards, localized SEO keywords, and market readiness across the US, UK, Canada, Australia, and India.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {pillar.countryInsights.map((c) => (
                <button
                  key={c.countryCode}
                  type="button"
                  onClick={() => setSelectedCountry(c.countryCode)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    selectedCountry === c.countryCode
                      ? "bg-violet-600 text-white border-violet-400 shadow-lg shadow-violet-600/25"
                      : "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <span>{c.flag}</span>
                  <span>{c.countryCode}</span>
                </button>
              ))}
            </div>
          </div>

          {activeCountryInsight && (
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="space-y-2">
                <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
                  {activeCountryInsight.flag} {activeCountryInsight.countryName} Focus Keyword
                </div>
                <div className="text-lg font-extrabold text-white">
                  {activeCountryInsight.primaryKeyword}
                </div>
                <Link
                  href={activeCountryInsight.landingPath}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-white transition-colors"
                >
                  <span>View {activeCountryInsight.countryName} Solutions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-mono text-emerald-400 uppercase tracking-wider">
                  Regional Compliance Readiness
                </div>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {activeCountryInsight.complianceStandard}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  Market Use-Case Fit
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeCountryInsight.marketHighlight}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Internal SEO Links: Explore Other AI Solutions & Related Services */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                Explore All 8 Specialized AI Solution Pages
              </h2>
              <Link
                href="/ai-solutions"
                className="text-xs font-semibold text-violet-400 hover:text-white flex items-center gap-1"
              >
                <span>AI Solutions Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {siblingPillars.map((item) => {
                const SibIcon = ICON_MAP[item.icon] || Bot;
                return (
                  <Link
                    key={item.slug}
                    href={`/ai-solutions/${item.slug}`}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-violet-500/40 hover:bg-slate-900 transition-all flex items-start gap-3 group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 border border-violet-500/25 text-violet-400 flex items-center justify-center shrink-0">
                      <SibIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white group-hover:text-violet-300 transition-colors truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400 truncate">
                        {item.navDesc}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">
              Related Engineering & SEO Links
            </h3>
            <div className="space-y-2.5">
              {pillar.relatedServices.map((rel, idx) => (
                <Link
                  key={idx}
                  href={rel.href}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/40 text-xs font-semibold text-slate-200 hover:text-sky-300 transition-all"
                >
                  <span>{rel.label}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ))}
              <Link
                href="/insights"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/40 text-xs font-semibold text-slate-200 hover:text-sky-300 transition-all"
              >
                <span>Technology Insights & AI Research</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/projects"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 hover:border-sky-500/40 text-xs font-semibold text-slate-200 hover:text-sky-300 transition-all"
              >
                <span>Delivered AI & ERP Portfolio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="relative z-10 py-14 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-violet-400">
            Technical FAQs
          </span>
          <h2 className="text-3xl font-extrabold text-white">
            Frequently Asked Questions on {pillar.title}
          </h2>
        </div>

        <div className="space-y-3">
          {pillar.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm font-bold text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                      isOpen ? "rotate-180 text-violet-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Technical Scoping Inquiry Form */}
      <section
        id="ai-inquiry-form"
        className="relative z-10 py-16 bg-slate-950 border-t border-slate-800"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Direct AI Engineering Consultation
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                Request Scoping for {pillar.title}
              </h3>
              <p className="text-xs text-slate-400">
                Speak directly with our senior AI architects. We respond within 24 hours with a feasibility blueprint and milestone estimate.
              </p>
            </div>

            {formSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-lg font-bold text-white">
                  Architecture Request Received
                </h4>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Thank you! Our AI engineering team will review your requirements and reach out shortly.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat Immediately on WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleDirectInquiry} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Work Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Phone / WhatsApp <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Use Case & Integration Objectives
                  </label>
                  <textarea
                    rows={4}
                    value={projectBrief}
                    onChange={(e) => setProjectBrief(e.target.value)}
                    placeholder={`Describe your data sources, ERP/CRM integrations, and goals for ${pillar.title}...`}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mutual NDA available prior to technical discovery.</span>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-xs shadow-xl transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>
                      {submitting ? "Submitting..." : "Request Technical Scoping"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
