"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Layers,
  Cpu,
  Building2,
  Globe,
  TrendingUp,
  X,
  Code2,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { Project } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

export function FeaturedProjects() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = [
    { id: "all", label: `All Systems (${PROJECTS.length})` },
    { id: "AI & Automation", label: "AI & Automation" },
    { id: "Enterprise SaaS", label: "Enterprise ERP" },
    { id: "Healthcare", label: "Healthcare & Pharma" },
    { id: "EdTech", label: "Education Systems" },
    { id: "Web Application", label: "Web Applications" },
  ];

  const filteredProjects =
    activeCategory === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeCategory);

  return (
    <section id="portfolio" className="relative py-20 lg:py-28 bg-[#050814]/40 text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-[650px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[350px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.products.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {t.products.title}
            </h2>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {t.products.subtitle}
            </p>
          </div>

          <Link
            href="/projects"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white font-semibold text-sm transition-all duration-300 hover:scale-105 group shrink-0"
          >
            <span>View All {PROJECTS.length} Systems</span>
            <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap min-h-[42px] border ${
                activeCategory === cat.id
                  ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30"
                  : "bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((proj) => (
            <div
              key={proj.id}
              className="group rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 p-6 flex flex-col justify-between transition-all duration-300 backdrop-blur-md hover:-translate-y-1.5 shadow-xl hover:shadow-blue-500/10"
            >
              <div>
                {/* Visual / Image Banner */}
                <div className="relative w-full h-52 rounded-2xl overflow-hidden bg-slate-950 mb-5 border border-slate-800">
                  {proj.image ? (
                    <Image
                      src={proj.image}
                      alt={proj.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-950/60 to-slate-900 text-slate-500">
                      <Code2 className="w-12 h-12 text-blue-500/50" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                  {/* Industry tag on top left */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 bg-slate-950/90 backdrop-blur-md px-2.5 py-1 rounded-md border border-cyan-500/30 shadow-md">
                      {proj.clientIndustry}
                    </span>
                  </div>

                  {/* Live status on top right */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-slate-950/90 backdrop-blur-md px-2.5 py-1 rounded-md border border-emerald-500/30 shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{proj.liveStatus || "Production"}</span>
                  </div>
                </div>

                {/* Project Title & Description */}
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors line-clamp-1">
                  {proj.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 mb-4 line-clamp-2 leading-relaxed">
                  {proj.shortDescription}
                </p>

                {/* Tech Stack Badges */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {proj.techStack.slice(0, 4).map((tech, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-mono text-slate-300 bg-slate-950 px-2 py-0.5 rounded border border-slate-800"
                    >
                      {tech}
                    </span>
                  ))}
                  {proj.techStack.length > 4 && (
                    <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                      +{proj.techStack.length - 4}
                    </span>
                  )}
                </div>

                {/* Key Features Bullet points */}
                <div className="space-y-1.5 mb-5">
                  {proj.keyFeatures.slice(0, 2).map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedProject(proj)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-cyan-400 transition-colors"
                >
                  <span>{t.products.viewDemo}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {proj.projectUrl && (
                  <a
                    href={proj.projectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                  >
                    <span>{t.products.liveUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Project Details Showcase */}
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
            <div className="relative w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-800 p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
              <button
                onClick={() => setSelectedProject(null)}
                className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="space-y-6">
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/20">
                    {selectedProject.clientIndustry}
                  </span>
                  <h3 className="text-2xl font-bold text-white mt-2">
                    {selectedProject.title}
                  </h3>
                </div>

                <p className="text-slate-300 text-sm leading-relaxed">
                  {selectedProject.fullOverview || selectedProject.shortDescription}
                </p>

                {/* Challenge & Solution */}
                {selectedProject.challenge && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                      <div className="text-xs font-bold text-red-400 uppercase tracking-wider">The Challenge</div>
                      <p className="text-xs text-slate-300">{selectedProject.challenge}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                      <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Our Solution</div>
                      <p className="text-xs text-slate-300">{selectedProject.solution}</p>
                    </div>
                  </div>
                )}

                {/* Key Features */}
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Key Features</div>
                  <div className="space-y-1.5">
                    {selectedProject.keyFeatures.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack */}
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">Technologies</div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProject.techStack.map((tech, idx) => (
                      <span
                        key={idx}
                        className="text-xs font-mono text-slate-300 bg-slate-950 px-3 py-1 rounded-lg border border-slate-800"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTAs */}
                <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                  <Link
                    href={`/contact?subject=Inquiry%20about%20${encodeURIComponent(selectedProject.title)}`}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg transition-all"
                  >
                    <span>Request Similar System Scoping</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {selectedProject.projectUrl && (
                    <a
                      href={selectedProject.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      <span>Visit Live Demo</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
