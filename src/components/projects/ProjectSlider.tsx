"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ArrowRight,
  Play,
  Pause,
  CheckCircle2,
  Sparkles,
  Layers,
  Activity,
  Maximize2,
} from "lucide-react";
import { Project } from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface ProjectSliderProps {
  projects: Project[];
  onSelectCaseStudy?: (project: Project) => void;
  className?: string;
  isFullScreenMode?: boolean;
}

export function ProjectSlider({
  projects,
  onSelectCaseStudy,
  className = "",
  isFullScreenMode = true,
}: ProjectSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const activeProject = projects[currentIndex];
  const totalSlides = projects.length;

  // Auto-slide effect
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 6000);
    return () => clearInterval(interval);
  }, [isPlaying, totalSlides]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [totalSlides]);

  // Touch swipe support
  const minSwipeDistance = 50;
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) handleNext();
    if (isRightSwipe) handlePrev();
  };

  return (
    <div
      className={`relative w-full rounded-2xl md:rounded-3xl bg-[#080D1A] border border-slate-800 shadow-2xl overflow-hidden ${
        isFullScreenMode
          ? "h-[750px] sm:h-[800px] lg:h-[84vh] lg:min-h-[660px] lg:max-h-[900px]"
          : "min-h-[520px]"
      } ${className}`}
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Background Image Layer with Cinematic Desktop Grading */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <Image
          src={activeProject.image}
          alt={activeProject.title}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-100 transition-transform duration-1000 ease-out"
        />

        {/* Cinematic Vignette Overlays for Maximum Contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050814] via-[#050814]/80 to-[#050814]/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814] via-[#050814]/75 to-transparent" />
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#050814] to-transparent" />
      </div>

      {/* Top Header Controls Strip */}
      <div className="absolute top-4 sm:top-8 inset-x-4 sm:inset-x-10 z-20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/85 backdrop-blur-md border border-slate-700/80 shadow-lg">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono uppercase tracking-wider text-slate-200 font-semibold">
              {activeProject.liveStatus || "Active Production"}
            </span>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-950/80 backdrop-blur-md border border-blue-800/60 text-xs font-mono text-blue-300">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>FULLSCREEN DESKTOP VIEWPORT</span>
          </span>
        </div>

        {/* Controls: Prev, Pause/Play, Next */}
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-full p-1 shadow-2xl">
          <button
            onClick={handlePrev}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Previous Project"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            aria-label={isPlaying ? "Pause Slideshow" : "Resume Slideshow"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>

          <button
            onClick={handleNext}
            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Next Project"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Slide Content Area */}
      <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 lg:p-16 pb-28 sm:pb-32 max-w-5xl">
        <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-300">
          {/* Tags */}
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue" className="text-xs sm:text-sm font-semibold py-1 px-3">
              {activeProject.category}
            </Badge>
            <span className="text-xs font-mono text-slate-300 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full border border-slate-700">
              {activeProject.clientIndustry}
            </span>
            <span className="text-xs font-mono text-blue-400 font-semibold bg-blue-950/70 px-3 py-1 rounded-full border border-blue-800/60">
              Project {currentIndex + 1} of {totalSlides}
            </span>
          </div>

          {/* Huge Desktop Headline */}
          <h3 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1] drop-shadow-lg">
            {activeProject.title}
          </h3>

          {/* Description */}
          <p className="text-sm sm:text-base md:text-lg text-slate-200 max-w-3xl leading-relaxed drop-shadow">
            {activeProject.shortDescription}
          </p>

          {/* Quantified Metrics Badges */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-xl py-2">
            {activeProject.metrics.map((metric, mIdx) => (
              <div
                key={mIdx}
                className="p-3 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-center shadow-lg"
              >
                <div className="text-[10px] sm:text-xs uppercase font-mono tracking-wider text-slate-400 truncate">
                  {metric.label}
                </div>
                <div className="text-sm sm:text-lg md:text-xl font-mono font-extrabold text-emerald-400">
                  {metric.value}
                </div>
              </div>
            ))}
          </div>

          {/* Tech Stack Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            {activeProject.techStack.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-lg bg-slate-900/90 text-slate-200 text-xs font-mono border border-slate-700 backdrop-blur-sm"
              >
                {tech}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-3">
            {onSelectCaseStudy ? (
              <Button
                onClick={() => onSelectCaseStudy(activeProject)}
                size="lg"
                variant="primary"
                className="group"
              >
                <span>View Full Architectural Case Study</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            ) : (
              <Button
                href="/projects"
                size="lg"
                variant="primary"
                className="group"
              >
                <span>Explore Full Portfolio</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            )}

            {activeProject.projectUrl && (
              <a
                href={activeProject.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg text-sm font-semibold text-slate-200 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 backdrop-blur-md transition-all min-h-[48px]"
              >
                <span>Visit Project Reference</span>
                <ExternalLink className="w-4 h-4 text-blue-400" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip Carousel / Thumbnail Selector */}
      <div className="absolute bottom-0 inset-x-0 z-20 bg-[#050814]/95 backdrop-blur-md p-3 sm:p-4 border-t border-slate-800">
        <div className="flex items-center justify-between mb-2 px-2 text-[11px] text-slate-400 font-mono">
          <span className="font-semibold text-slate-300">
            ALL {totalSlides} PRODUCTION SYSTEMS & MODULES
          </span>
          <span className="hidden sm:inline">Click thumbnail to inspect module</span>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {projects.map((proj, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={proj.id}
                onClick={() => setCurrentIndex(idx)}
                className={`relative shrink-0 rounded-xl overflow-hidden transition-all duration-300 text-left border ${
                  isSelected
                    ? "ring-2 ring-blue-500 border-blue-400 scale-[1.04] shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                    : "opacity-60 hover:opacity-100 border-slate-800 hover:border-slate-600"
                }`}
                style={{ width: "170px", height: "74px" }}
                aria-label={`Jump to slide ${idx + 1}: ${proj.title}`}
              >
                <Image
                  src={proj.image}
                  alt={proj.title}
                  fill
                  sizes="170px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent p-2 flex flex-col justify-end">
                  <span className="text-[9px] font-mono text-blue-400 font-bold truncate">
                    0{idx + 1} • {proj.category}
                  </span>
                  <span className="text-[11px] font-bold text-white truncate">
                    {proj.title}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
