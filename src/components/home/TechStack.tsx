"use client";

import React, { useState } from "react";
import { TECH_STACK, TechItem } from "@/data/tech-stack";
import { Cpu, Layers, Server, Database, Cloud, Sparkles, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const CATEGORIES: Array<{
  id: TechItem["category"];
  label: string;
  icon: React.ElementType;
}> = [
  { id: "AI & Machine Learning", label: "AI & Machine Learning", icon: Cpu },
  { id: "Frontend Architecture", label: "Frontend & UI", icon: Layers },
  { id: "Backend & Microservices", label: "Backend & APIs", icon: Server },
  { id: "Databases & Storage", label: "Databases & Storage", icon: Database },
  { id: "Cloud & DevOps", label: "Cloud & DevOps", icon: Cloud },
];

export function TechStack() {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState<TechItem["category"]>("AI & Machine Learning");

  const filteredItems = TECH_STACK.filter((item) => item.category === activeCategory);

  return (
    <section id="tech-stack" className="relative py-20 lg:py-28 bg-[#050814]/40 text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 right-1/4 w-[650px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-[600px] h-[350px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.techStack.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t.techStack.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t.techStack.subtitle}
          </p>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex items-center justify-start md:justify-center gap-2.5 overflow-x-auto pb-4 mb-12 no-scrollbar">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap min-h-[46px] border ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tech Stack Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 backdrop-blur-md transition-all duration-300 group hover:-translate-y-1 shadow-xl hover:shadow-blue-500/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                    {item.name}
                  </h3>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                    {item.level}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="font-mono text-[11px] text-slate-400">Enterprise Verified</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
