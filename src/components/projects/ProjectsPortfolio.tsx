"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Project } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ArrowRight, X, CheckCircle2, ExternalLink, Sparkles, Filter } from "lucide-react";
import { ProjectSlider } from "./ProjectSlider";

interface ProjectsPortfolioProps {
  projects: Project[];
}

export function ProjectsPortfolio({ projects }: ProjectsPortfolioProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  const categories = [
    "All",
    "Web Application",
    "AI & Automation",
    "Enterprise SaaS",
    "Healthcare",
    "EdTech",
    "E-Commerce",
    "Logistics",
    "FinTech",
  ];

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <div className="space-y-16">
      {/* Interactive Project Slider at the top */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <h2 className="text-lg sm:text-xl font-bold text-white">
              Featured Interactive Showcase
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">Swipe or click thumbnails</span>
        </div>
        <ProjectSlider
          projects={projects}
          onSelectCaseStudy={(proj) => setSelectedProject(proj)}
        />
      </div>

      {/* Grid Header & Filters */}
      <div className="space-y-6 pt-4 border-t border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Complete Project Catalog ({filteredProjects.length})
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Each module and system engineered with distinct architectures and custom tooling.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 self-start sm:self-auto">
            <Filter className="w-3.5 h-3.5 text-blue-400" />
            <span>Filter By Domain</span>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center justify-start gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap min-h-[44px] ${
                activeCategory === cat
                  ? "bg-blue-600 text-white shadow-glow border border-blue-400/40"
                  : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid with Real Dedicated Images */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="group rounded-2xl bg-[#0B1120]/90 border border-slate-800 hover:border-blue-500/50 p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_15px_35px_rgba(0,0,0,0.6),0_0_25px_rgba(37,99,235,0.2)] hover:-translate-y-1.5 relative overflow-hidden"
          >
            <div>
              {/* Dedicated High-Quality Image Thumbnail */}
              <div className="relative w-full h-48 rounded-xl overflow-hidden mb-5 border border-slate-800/80 group-hover:border-blue-500/40 transition-colors">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-black/40 to-transparent" />

                {/* Top status overlay */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-200 uppercase tracking-widest bg-black/70 backdrop-blur-md px-2.5 py-1 rounded border border-slate-700/60">
                    {project.clientIndustry}
                  </span>
                  <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded border border-slate-700/60">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-mono text-emerald-400 font-semibold">LIVE</span>
                  </div>
                </div>

                {/* Metrics overlay at bottom of thumbnail */}
                <div className="absolute bottom-2.5 inset-x-3 grid grid-cols-3 gap-1 bg-black/80 backdrop-blur-md p-1.5 rounded-lg border border-slate-800">
                  {project.metrics.map((m, idx) => (
                    <div key={idx} className="text-center">
                      <div className="text-[8px] uppercase font-mono tracking-wider text-slate-400 truncate">
                        {m.label}
                      </div>
                      <div className="text-xs font-mono font-bold text-emerald-400">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Category & Title */}
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="blue" className="text-[11px] py-0.5">
                  {project.category}
                </Badge>
              </div>

              <h3 className="text-xl font-bold text-white mb-2.5 group-hover:text-blue-400 transition-colors">
                {project.title}
              </h3>

              <p className="text-sm text-slate-300 leading-relaxed mb-5 line-clamp-3">
                {project.shortDescription}
              </p>

              {/* Tech Stack Tags */}
              <div className="flex flex-wrap gap-1.5 mb-6">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 text-[11px] font-mono border border-slate-800"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedProject(project)}
                className="text-xs font-semibold text-blue-400 hover:text-white transition-colors inline-flex items-center gap-1.5 py-1 px-2 rounded hover:bg-slate-800"
              >
                <span>Case Study</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-slate-400 hover:text-white inline-flex items-center gap-1 py-1 px-2 rounded hover:bg-slate-800 transition-colors"
                >
                  <span>Visit URL</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Case Study Deep Dive Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0B1120] border border-slate-700/80 p-6 sm:p-8 md:p-10 shadow-2xl text-slate-200"
            role="dialog"
            aria-modal="true"
          >
            {/* Close button */}
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-6 right-6 p-2 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Close case study modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Image Banner */}
            <div className="relative w-full h-52 sm:h-64 rounded-2xl overflow-hidden mb-6 border border-slate-800">
              <Image
                src={selectedProject.image}
                alt={selectedProject.title}
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1120] via-black/30 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <Badge variant="blue">{selectedProject.category}</Badge>
                <span className="text-xs font-mono text-slate-300 bg-slate-900/90 px-3 py-1 rounded-full border border-slate-700">
                  {selectedProject.clientIndustry}
                </span>
              </div>
            </div>

            {/* Modal Header */}
            <div className="space-y-2 mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {selectedProject.title}
              </h2>
            </div>

            {/* Metrics highlight strip */}
            <div className="grid grid-cols-3 gap-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800 mb-8">
              {selectedProject.metrics.map((m, idx) => (
                <div key={idx} className="text-center">
                  <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">{m.label}</div>
                  <div className="text-base sm:text-lg font-mono font-bold text-emerald-400">{m.value}</div>
                </div>
              ))}
            </div>

            {/* Deep Dive Breakdown */}
            <div className="space-y-6 text-sm leading-relaxed text-slate-300 mb-8">
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-blue-400 font-semibold mb-1">
                  Architecture Overview
                </h4>
                <p>{selectedProject.fullOverview}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-red-400 font-semibold mb-2">
                    The Challenge
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {selectedProject.challenge}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold mb-2">
                    Our Engineered Solution
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {selectedProject.solution}
                  </p>
                </div>
              </div>

              {/* Key Features */}
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-semibold mb-3">
                  Key Technical Capabilities
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedProject.keyFeatures.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack */}
              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold mb-2">
                  Technology Stack
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded bg-slate-900 text-slate-200 text-xs font-mono border border-slate-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              {selectedProject.projectUrl ? (
                <a
                  href={selectedProject.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-400 hover:text-white inline-flex items-center gap-1.5"
                >
                  <span>Visit Project Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ) : <div />}

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  href={`/contact?project=${encodeURIComponent(selectedProject.id)}`}
                  variant="primary"
                  size="md"
                  className="w-full sm:w-auto"
                  onClick={() => setSelectedProject(null)}
                >
                  <span>Discuss Requirements</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
