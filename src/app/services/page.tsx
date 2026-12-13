import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { SERVICES } from "@/data/services";
import { ServicesList } from "@/components/services/ServicesList";
import { CtaBanner } from "@/components/home/CtaBanner";
import { Sparkles, BrainCircuit, Cpu, Server, ArrowRight } from "lucide-react";
import { generateServiceSchema, generateBreadcrumbSchema, JsonLd } from "@/lib/seo-schema";
import { SEO_SERVICES } from "@/data/seo-services";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "services",
    locale: "en",
    path: "/services",
    fallbackTitle: "Enterprise AI & Custom Software Engineering Services | XPERT WEB SOLUTION",
    fallbackDescription:
      "Comprehensive IT and AI engineering services by XPERT WEB SOLUTION: Autonomous Agentic Workflows, Enterprise RAG, Custom LLM Fine-Tuning, Full-Stack Next.js 15 Web Platforms, Cloud ERPs, and High-Performance Cloud Hosting.",
    keywords: ["Custom Software Engineering", "Agentic AI", "Web Development", "Cloud ERP"],
  });
}

export default function ServicesPage() {
  const serviceSchema = generateServiceSchema({
    name: "Enterprise AI & Custom Software Engineering Services",
    description:
      "Comprehensive IT and AI engineering services: Autonomous Agentic Workflows, Enterprise RAG, Custom Software Engineering, and Business Automation.",
    url: "/services",
  });
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Services", url: "/services" },
  ]);

  return (
    <div className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-transparent text-slate-100 overflow-hidden">
      <JsonLd data={[serviceSchema, breadcrumbSchema]} />
      {/* Background ambient glow */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-4xl mx-auto text-center space-y-4 mb-14 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Next-Gen IT Company Services & AI Integration</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Advanced AI Engineering & Enterprise Software
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl mx-auto">
            From autonomous agentic workflows and private RAG vector engines to high-concurrency cloud software, Next.js 15 edge platforms, and secure web hosting.
          </p>
        </div>

        {/* 3 AI Pillars Showcase Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-7xl mx-auto">
          <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-blue-500/50 transition-all space-y-3 backdrop-blur-md">
            <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Agentic Autonomous AI</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Multi-agent delegation, autonomous tool calling, and human-in-the-loop review gates that automate operational workflows without fatigue.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-violet-500/50 transition-all space-y-3 backdrop-blur-md">
            <div className="w-12 h-12 rounded-2xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400">
              <Cpu className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Zero-Hallucination RAG</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Proprietary knowledge vectorization with hybrid dense-sparse search, contextual citation guardrails, and private VPC deployment.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl hover:border-cyan-500/50 transition-all space-y-3 backdrop-blur-md">
            <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Server className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Cloud Hosting & SRE</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              NVMe SSD cloud hosting, unmetered bandwidth, automated SSL, and 24/7 dedicated engineering support starting from ₹12,999/yr.
            </p>
          </div>
        </div>

        {/* Dedicated Practice Areas (Direct Landing Page Hub) */}
        <div className="max-w-7xl mx-auto mb-20 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Specialized Engineering Practices
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Explore Our Dedicated Service Centers
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              In-depth technical architecture, deliverables, and engagement roadmaps for specialized technology domains.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SEO_SERVICES.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900 transition-all space-y-2.5 group backdrop-blur-sm"
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-blue-400 font-mono">
                  {s.heroBadge}
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {s.title.replace(" Services", "").replace(" Development", "")}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {s.metaDescription}
                </p>
                <div className="pt-2 flex items-center text-xs font-semibold text-blue-400 group-hover:text-cyan-300 gap-1.5 transition-colors">
                  <span>Explore Practice</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Services List with Client Filter */}
        <div className="max-w-7xl mx-auto">
          <ServicesList services={SERVICES} />
        </div>
      </div>

      <div className="mt-20">
        <CtaBanner />
      </div>
    </div>
  );
}
