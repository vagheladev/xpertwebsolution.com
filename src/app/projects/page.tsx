import React from "react";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { PROJECTS } from "@/data/projects";
import { ProjectsPortfolio } from "@/components/projects/ProjectsPortfolio";
import { CtaBanner } from "@/components/home/CtaBanner";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "projects",
    locale: "en",
    path: "/projects",
    fallbackTitle: "Software Development Portfolio | Xpert Web Solution",
    fallbackDescription:
      "Explore our Software Development Portfolio: enterprise ERP platforms, autonomous Agentic AI systems, and scalable Next.js apps built by XWS.",
    keywords: ["Software Development Portfolio", "AI Case Studies", "Enterprise Web Apps"],
  });
}

export default function ProjectsPage() {
  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 pt-28 pb-20 md:pt-32 md:pb-28 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Featured Deliveries</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Demonstrated Software & AI Systems
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Real enterprise platforms and production systems built for high-throughput reliability, data security, and demonstrable operational returns.
          </p>
        </div>

        {/* Filterable Portfolio */}
        <ProjectsPortfolio projects={PROJECTS} />
      </div>

      <div className="mt-20">
        <CtaBanner />
      </div>
    </div>
  );
}
