"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bot,
  Cpu,
  Database,
  FileText,
  Network,
  Sparkles,
  Workflow,
  MessageCircle,
  ArrowRight,
  ShieldCheck,
  Zap,
  Activity,
  TrendingUp,
  ExternalLink,
} from "lucide-react";
import { AI_SOLUTIONS_PAGES } from "@/data/ai-solutions";

const PILLAR_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Bot,
  Network,
  Sparkles,
  MessageCircle,
  Database,
  FileText,
  Workflow,
  Cpu,
};

export function AiSolutionsClient() {
  const [activeSlug, setActiveSlug] = useState<string>(AI_SOLUTIONS_PAGES[0].slug);

  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const hash = window.location.hash.replace("#", "").toLowerCase();
      const matched = AI_SOLUTIONS_PAGES.find(
        (p) => p.slug === hash || p.slug.includes(hash)
      );
      if (matched) {
        setActiveSlug(matched.slug);
      }
    }
  }, []);

  const currentPillar =
    AI_SOLUTIONS_PAGES.find((p) => p.slug === activeSlug) || AI_SOLUTIONS_PAGES[0];
  const CurrentIcon = PILLAR_ICON_MAP[currentPillar.icon] || Bot;

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 overflow-x-hidden pt-28 pb-20">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section of AI Solutions */}
        <div className="max-w-4xl mx-auto text-center space-y-6 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md shadow-lg shadow-blue-500/10">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Enterprise AI & Agentic Architectures</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Autonomous Agentic AI &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-500">
              Cognitive Enterprise Systems
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 leading-relaxed font-normal max-w-3xl mx-auto">
            We move beyond shallow wrappers and generic prompts. XPERT WEB SOLUTION engineers resilient, deterministic multi-agent systems, hybrid enterprise RAG, and private model pipelines built for mission-critical operations.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="#pillars"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold text-base shadow-xl shadow-blue-600/30 hover:scale-105 transition-all"
            >
              <span>Explore All 8 AI Solutions</span>
              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              href="/contact?subject=AI%20Engineering%20Scoping"
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white font-semibold text-base transition-all"
            >
              <Sparkles className="w-5 h-5 text-violet-400" />
              <span>Book Architecture Consultation</span>
            </Link>
          </div>
        </div>

        {/* Dedicated Pages Directory Grid (All 8 Submenu Pages) */}
        <div className="mb-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-violet-400">
                Specialized Practice Areas
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Dedicated AI Solution Architectures
              </h2>
            </div>
            <p className="text-xs text-slate-400 max-w-md">
              Select any specialized practice below to open its full technical blueprint, ROI benchmarks, SEO keywords, and country-wise deployment guide.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {AI_SOLUTIONS_PAGES.map((pillar) => {
              const Icon = PILLAR_ICON_MAP[pillar.icon] || Bot;
              return (
                <Link
                  key={pillar.slug}
                  href={`/ai-solutions/${pillar.slug}`}
                  className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-violet-500/50 hover:bg-slate-900 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${pillar.gradient} text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <ExternalLink className="w-4 h-4 text-slate-500 group-hover:text-violet-400 transition-colors" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white group-hover:text-violet-300 transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {pillar.metaDescription}
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-sky-400">
                    <span className="truncate">{pillar.focusKeyword}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 4-Layer Architecture Blueprint */}
        <div className="mb-24 p-8 sm:p-12 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-xl shadow-2xl">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-md border border-cyan-500/20">
              System Blueprint
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Enterprise AI Architecture Stack
            </h2>
            <p className="text-sm text-slate-400">
              How our autonomous agents securely interact with your data, models, and third-party APIs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider mb-2">Layer 01</div>
                <h3 className="text-lg font-bold text-white mb-2">Perception & Input</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Multi-modal ingestion of PDFs, images, real-time WebSockets, Webhooks, and IoT streaming telemetry.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                OCR • Audio • JSON • Webhooks
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono text-blue-400 uppercase tracking-wider mb-2">Layer 02</div>
                <h3 className="text-lg font-bold text-white mb-2">Cognitive Reasoning</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Multi-agent orchestration graphs, cyclic reflection loops, prompt sanitization, and structured JSON parsing.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                LangGraph • Tool Selection • Reasoning
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono text-violet-400 uppercase tracking-wider mb-2">Layer 03</div>
                <h3 className="text-lg font-bold text-white mb-2">Grounding & RAG</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Hybrid pgvector dense search + BM25 keyword matching with cross-encoder re-ranking for verifiable truth.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                pgvector • Embeddings • BM25
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
              <div>
                <div className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider mb-2">Layer 04</div>
                <h3 className="text-lg font-bold text-white mb-2">Action & Security</h3>
                <p className="text-xs text-slate-400 leading-relaxed mb-4">
                  Deterministic tool calling to ERP APIs, database mutations, role-based data masking, and audit logging.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
                RBAC • Sandboxed Execution • APIs
              </div>
            </div>
          </div>
        </div>

        {/* In-Depth Pillars Explorer */}
        <div id="pillars" className="scroll-mt-24 space-y-8 mb-24">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-10">
            <span className="text-xs font-mono uppercase tracking-wider text-blue-400 bg-blue-500/10 px-3 py-1 rounded-md border border-blue-500/20">
              Interactive Explorer
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Compare Our 8 Applied AI Pillars
            </h2>
          </div>

          {/* Tab Selector (All 8 Pillars) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
            {AI_SOLUTIONS_PAGES.map((pillar) => {
              const Icon = PILLAR_ICON_MAP[pillar.icon] || Bot;
              const isActive = pillar.slug === activeSlug;
              return (
                <button
                  key={pillar.slug}
                  type="button"
                  onClick={() => setActiveSlug(pillar.slug)}
                  className={`p-3.5 rounded-2xl flex flex-col items-center text-center gap-2 transition-all border cursor-pointer ${
                    isActive
                      ? "bg-slate-900 border-violet-500 shadow-lg shadow-violet-500/20 scale-[1.03]"
                      : "bg-slate-950/70 border-slate-800 hover:bg-slate-900/60 text-slate-400 hover:text-white"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      isActive ? `bg-gradient-to-br ${pillar.gradient} text-white` : "bg-slate-900"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[11px] font-semibold leading-tight ${isActive ? "text-white" : ""}`}>
                    {pillar.shortTitle}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Pillar Card */}
          <div className="p-8 sm:p-12 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3">
                  <div className={`p-3.5 rounded-2xl bg-gradient-to-br ${currentPillar.gradient} text-white shadow-xl`}>
                    <CurrentIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-md border border-cyan-500/20">
                      {currentPillar.badge}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white mt-1">
                      {currentPillar.title}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {currentPillar.overview}
                </p>

                <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Real-World Production Deployment</span>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {currentPillar.businessUseCase}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center gap-3 text-xs sm:text-sm text-emerald-300 font-semibold">
                  <TrendingUp className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>Verified ROI: {currentPillar.roi}</span>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono text-slate-400">
                  <span>Architecture Specifications</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                </div>

                <div className="space-y-3">
                  {currentPillar.architecture.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                      <Zap className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-slate-800 space-y-2.5">
                  <Link
                    href={`/ai-solutions/${currentPillar.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white font-semibold text-xs transition-all shadow-lg"
                  >
                    <span>Open Full {currentPillar.shortTitle} Page</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/contact?subject=Scoping%20for%20${encodeURIComponent(currentPillar.title)}`}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-xs transition-all"
                  >
                    <span>Request Technical Scoping</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Footer */}
        <div className="p-10 rounded-3xl bg-gradient-to-br from-blue-950/60 to-slate-900 border border-slate-800 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Ready to Architect an Autonomous AI Solution?
          </h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            Discuss your technical requirements with our senior AI engineers. We provide architecture roadmaps, feasibility reviews, and cost estimates.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-xl"
            >
              <span>Schedule Architecture Review</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
