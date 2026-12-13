"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Clock, Sparkles, BookOpen, ChevronRight } from "lucide-react";
import { INSIGHTS } from "@/data/insights";
import { useLanguage } from "@/context/LanguageContext";

export function TechInsightsSection() {
  const { t } = useLanguage();

  return (
    <section id="insights" className="relative py-20 lg:py-28 bg-[#050814]/40 text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient light */}
      <div className="absolute top-1/4 right-1/4 w-[650px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 left-1/4 w-[600px] h-[350px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.insights.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {t.insights.title}
            </h2>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {t.insights.subtitle}
            </p>
          </div>

          <Link
            href="/insights"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white font-semibold text-sm transition-all duration-300 hover:scale-105 group shrink-0"
          >
            <span>View All Engineering Articles</span>
            <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 3 In-Depth Article Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {INSIGHTS.map((article) => (
            <article
              key={article.id}
              className="group rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 p-6 flex flex-col justify-between transition-all duration-300 backdrop-blur-md hover:-translate-y-1.5 shadow-xl hover:shadow-blue-500/10"
            >
              <div>
                {/* Visual Banner */}
                <div className="relative w-full h-48 rounded-2xl overflow-hidden bg-slate-950 mb-5 border border-slate-800">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 via-slate-900 to-violet-950/40 flex items-center justify-center">
                    <BookOpen className="w-12 h-12 text-blue-400/50 group-hover:scale-110 transition-transform duration-500" />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                  {/* Category Pill */}
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-300 bg-slate-950/90 backdrop-blur-md px-2.5 py-1 rounded-md border border-cyan-500/30">
                      {article.category}
                    </span>
                  </div>

                  {/* Read Time */}
                  <div className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-mono text-slate-300 bg-slate-950/90 backdrop-blur-md px-2 py-1 rounded-md border border-slate-800">
                    <Clock className="w-3 h-3 text-blue-400" />
                    <span>{article.readTime}</span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mb-3">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{article.date}</span>
                  <span>•</span>
                  <span>{article.author}</span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-blue-400 transition-colors line-clamp-2 leading-snug">
                  <Link href={`/insights#${article.slug}`}>
                    {article.title}
                  </Link>
                </h3>

                {/* Summary */}
                <p className="text-xs sm:text-sm text-slate-400 mb-6 line-clamp-3 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              {/* Read More Link */}
              <div className="pt-4 border-t border-slate-800/80">
                <Link
                  href={`/insights#${article.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-cyan-400 transition-colors group/link"
                >
                  <span>{t.insights.readMore}</span>
                  <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}
