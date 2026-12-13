import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Code2, Layers, HeartHandshake, CheckCircle2, Sparkles, Globe2, Award, Users2 } from "lucide-react";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { COMPANY_INFO, CORE_VALUES } from "@/data/company";
import { TeamSection } from "@/components/team/TeamSection";
import { ClientReviews } from "@/components/home/ClientReviews";
import { generateWebPageSchema, JsonLd } from "@/lib/seo-schema";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "about",
    locale: "en",
    path: "/about",
    fallbackTitle: "About Xpert Web Solution | AI & Software Architects",
    fallbackDescription:
      "About Xpert Web Solution: Meet our 12+ year senior software architects, AI engineers, and technology leaders delivering enterprise systems globally.",
    keywords: ["About Xpert Web Solution", "Senior Software Architects", "Software Company Leadership"],
  });
}

export default function AboutPage() {
  const pageSchema = generateWebPageSchema({
    name: "About Us & Engineering Leadership | XPERT WEB SOLUTION",
    description:
      "Meet the 10+ year veteran architects, AI engineers, and technology leaders behind XPERT WEB SOLUTION.",
    url: "/about",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "About Us", url: "/about" },
    ],
  });

  return (
    <div className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-transparent text-slate-100 overflow-hidden">
      <JsonLd data={pageSchema} />
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Hero */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>About Xpert Web Solution</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Engineering High-Performance Software for Scalable Organizations
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            We are a technical software development and AI engineering firm dedicated to building robust digital infrastructure, autonomous applications, and modern web platforms.
          </p>
        </div>

        {/* Company Introduction Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-20 md:mb-28">
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Bridging Modern Artificial Intelligence and Enterprise Engineering
            </h2>
            <div className="space-y-4 text-base text-slate-300 leading-relaxed">
              <p>
                Founded on the belief that software should be engineered with architectural discipline rather than rushed shortcuts, <strong className="text-white">XPERT WEB SOLUTION</strong> partners with enterprises, growth-stage companies, educational institutes, and organizations to solve mission-critical operational challenges.
              </p>
              <p>
                We do not treat artificial intelligence as a superficial marketing feature. Instead, we architect purpose-built AI integrations—from custom retrieval-augmented generation (RAG) vector engines to autonomous workflow agents—that integrate directly into your database pipelines and business operations.
              </p>
              <p>
                Our work ranges from large-scale web applications engineered with Next.js App Router and React to specialized healthcare platforms, logistics routing systems, and resilient API architectures.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>100% Transparent Git History</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                <span>Zero Proprietary Lock-In</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-violet-400" />
                <span>Senior Architect Led</span>
              </div>
            </div>
          </div>

          {/* Architectural Pillars Card */}
          <div className="p-8 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl relative overflow-hidden backdrop-blur-md">
            <div className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider mb-2">
              Foundational Standards
            </div>
            <h3 className="text-2xl font-bold text-white mb-6">
              Our Development Philosophy
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0">
                  <Code2 className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">
                    Maintainable, Organized Codebases
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    Code is read far more often than it is written. We enforce strict typing with TypeScript, modular component boundaries, and clear separation of business logic from presentation layers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5 text-violet-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">
                    First-Principles Architecture
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    We select databases, state systems, and cloud providers based on the real read/write loads and security profiles of your application, avoiding bloat and recurring architectural rewrites.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white mb-1">
                    Commitment to Long-Term Support
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    We provide post-launch monitoring, warranty periods, zero-downtime CI/CD deployments, and comprehensive technical handovers for internal teams.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Company Video Introduction Section */}
        <div className="mb-20 rounded-3xl overflow-hidden bg-slate-900/70 border border-slate-800 p-6 sm:p-10 shadow-xl relative backdrop-blur-md">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-mono uppercase tracking-wider text-blue-400 font-bold bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
              Official Company Introduction
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
              Watch Our Story & Delivery Framework
            </h2>
            <p className="text-sm text-slate-400 mt-2">
              Learn how Xpert Web Solution solves complex enterprise requirements with transparent Git workflows, agile sprints, and senior engineering leadership.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden aspect-video bg-black border-2 border-slate-700 shadow-2xl max-w-4xl mx-auto">
            <video
              src="/xpertwebsolution-introduction.mp4"
              controls
              playsInline
              preload="metadata"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Company Values */}
        <div className="mb-20">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-violet-400" />
              <span>Guiding Principles</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-white">
              The Values That Drive Our Engineering
            </h2>
            <p className="text-base text-slate-400">
              Clear technical accountability and rigorous engineering discipline.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CORE_VALUES.map((val) => (
              <div
                key={val.title}
                className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 hover:shadow-xl transition-all flex flex-col justify-between group backdrop-blur-md"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-4 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* OUR TEAM MODULE */}
      <TeamSection />

      {/* WHAT OUR CLIENTS SAY */}
      <ClientReviews />
    </div>
  );
}
