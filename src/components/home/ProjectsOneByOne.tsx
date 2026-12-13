"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Layers,
  Activity,
  ShieldCheck,
  Cpu,
  Play,
  Pause,
} from "lucide-react";
import { PROJECTS } from "@/data/projects";
import { Project } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function ProjectsOneByOne() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const total = PROJECTS.length;
  const project = PROJECTS[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  return (
    <section className="py-16 md:py-24 border-t border-slate-800 relative w-full overflow-hidden">
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/70 border border-blue-800/60 text-blue-400 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5" />
              <span>DETAILED ARCHITECTURAL BREAKDOWN — ONE BY ONE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              Explore All 12 Projects In Detail
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Step through our real-world client platforms, ERP suites, and AI engines one by one to inspect their architecture, challenges solved, and production telemetry.
            </p>
          </div>

          {/* Stepper Controls */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 p-1.5 rounded-2xl shadow-xl shrink-0 self-start md:self-auto">
            <button
              onClick={handlePrev}
              className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Previous Project"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="px-3 py-1 text-xs font-mono font-bold text-white bg-slate-800 rounded-lg">
              {currentIndex + 1} / {total}
            </span>

            <button
              onClick={handleNext}
              className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
              aria-label="Next Project"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Project Quick Jump Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {PROJECTS.map((p, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={p.id}
                onClick={() => setCurrentIndex(idx)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono transition-all whitespace-nowrap min-h-[40px] border ${
                  isActive
                    ? "bg-blue-600 text-white font-bold border-blue-400 shadow-glow"
                    : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border-slate-800"
                }`}
              >
                <span>0{idx + 1}</span>
                <span className="truncate max-w-[140px]">{p.title.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Detailed Single Project Showcase Card */}
        <div className="rounded-3xl bg-[#090E1D]/95 border border-slate-700/80 p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          {/* Top ambient highlight */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Visual Showcase & Real-Time Telemetry (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="relative w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl group">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090E1D] via-black/40 to-transparent" />

                {/* Status Badges */}
                <div className="absolute top-4 inset-x-4 flex items-center justify-between">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-200 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700">
                    {project.clientIndustry}
                  </span>
                  <div className="flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">LIVE SYSTEM</span>
                  </div>
                </div>

                {/* Bottom Overlay Title */}
                <div className="absolute bottom-4 inset-x-4">
                  <span className="text-[11px] font-mono text-blue-400 font-bold uppercase">
                    PROJECT REF {currentIndex + 1} OF {total}
                  </span>
                  <h4 className="text-lg font-bold text-white truncate drop-shadow">
                    {project.title}
                  </h4>
                </div>
              </div>

              {/* Quantified Metrics Box */}
              <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-inner">
                {project.metrics.map((m, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 truncate">
                      {m.label}
                    </div>
                    <div className="text-base sm:text-xl font-mono font-extrabold text-emerald-400">
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Direct Live Project Link */}
              {project.projectUrl && (
                <a
                  href={project.projectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition-all shadow-sm"
                >
                  <span>Visit Live Project Reference ({project.title.split(" ")[0]})</span>
                  <ExternalLink className="w-4 h-4 text-blue-400" />
                </a>
              )}
            </div>

            {/* Right Column: Architectural Breakdown & Features (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant="blue">{project.category}</Badge>
                  <span className="text-xs font-mono text-slate-400">
                    Delivery Phase: 100% Complete
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  {project.title}
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed pt-1">
                  {project.fullOverview}
                </p>
              </div>

              {/* Challenge & Solution Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-red-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-red-400" />
                    <span>The Client Challenge</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {project.challenge}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>Engineered Solution</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {project.solution}
                  </p>
                </div>
              </div>

              {/* Key Features List */}
              <div className="space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-semibold">
                  Core Architectural Deliverables:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {project.keyFeatures.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Stack Chips */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-[11px] font-mono text-slate-400 uppercase">
                  Production Tech Stack:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-md bg-slate-900 text-slate-200 text-xs font-mono border border-slate-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-3">
                <Button
                  href={`/contact?project=${encodeURIComponent(project.id)}`}
                  size="md"
                  variant="primary"
                  className="w-full sm:w-auto"
                >
                  <span>Build Architecture Like This</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={handlePrev}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    ← Previous (0{currentIndex === 0 ? total : currentIndex})
                  </button>
                  <button
                    onClick={handleNext}
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                  >
                    Next (0{currentIndex + 2 > total ? 1 : currentIndex + 2}) →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
