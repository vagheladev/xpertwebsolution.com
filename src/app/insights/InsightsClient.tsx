"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Eye,
  Layers,
} from "lucide-react";
import { INSIGHTS } from "@/data/insights";

interface InsightsClientProps {
  initialArticles?: any[];
}

export function InsightsClient({ initialArticles = [] }: InsightsClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Normalize articles from DB or fallback
  const articles = initialArticles.length > 0
    ? initialArticles.map((a) => ({
        id: String(a.id),
        slug: a.slug,
        title: a.title,
        summary: a.summary,
        category: a.category,
        readTime: a.read_time || "6 min read",
        date: a.published_at
          ? new Date(a.published_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : new Date(a.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        author: a.author_name || "Xpert Web Solution Research Team",
        authorRole: a.author_role || "Senior Technical Architect",
        reviewedBy: a.reviewed_by || "Devsinh Vaghela",
        reviewerRole: a.reviewer_role || "Founder & Project Lead",
        coverImage: a.cover_image || "/img/insights/agentic-ai.svg",
        viewsCount: a.views_count || 0,
      }))
    : INSIGHTS.map((a) => ({
        id: a.id,
        slug: a.slug,
        title: a.title,
        summary: a.summary,
        category: a.category,
        readTime: a.readTime,
        date: a.date,
        author: a.author,
        authorRole: a.authorRole,
        reviewedBy: "Devsinh Vaghela",
        reviewerRole: "Founder & Project Lead",
        coverImage: `/img/insights/${a.id}.svg`,
        viewsCount: 0,
      }));

  // Unique categories
  const categories = ["All", ...Array.from(new Set(articles.map((a) => a.category)))];

  const filteredArticles =
    selectedCategory === "All"
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 overflow-x-hidden pt-28 pb-20">
      {/* Background ambient glow */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-indigo-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-blue-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-4xl mx-auto text-center space-y-6 mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-cyan-400 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>AI Architecture & Technical Research</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
            Technology Insights &{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-indigo-500">
              Technical Research
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
            Practical architectural blueprints, benchmarks, and production case studies written directly by our senior software engineers and verified by our project leads.
          </p>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/30"
                    : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border-slate-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Articles Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
          {filteredArticles.map((article) => (
            <article
              key={article.id}
              className="group rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 backdrop-blur-xl transition-all duration-300 shadow-xl overflow-hidden flex flex-col justify-between"
            >
              {/* Cover Image */}
              <Link href={`/insights/${article.slug}`} className="block relative aspect-[1200/630] overflow-hidden bg-slate-950 border-b border-slate-800">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold bg-slate-950/80 text-cyan-400 border border-indigo-500/40 backdrop-blur-md uppercase tracking-wider">
                  {article.category}
                </span>
              </Link>

              <div className="p-6 sm:p-8 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Meta Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                      {article.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-indigo-400" />
                      {article.readTime}
                    </span>
                    {article.viewsCount > 0 && (
                      <span className="flex items-center gap-1 text-blue-400">
                        <Eye className="w-3.5 h-3.5" />
                        {article.viewsCount}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug group-hover:text-indigo-400 transition-colors">
                    <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                  </h2>

                  {/* Summary */}
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                    {article.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-3">
                  {/* E-E-A-T Reviewer Attribution Badge */}
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="text-[11px]">
                      Reviewed by <strong className="text-slate-200">{article.reviewedBy}</strong> ({article.reviewerRole})
                    </span>
                  </div>

                  {/* Read Article Button */}
                  <Link
                    href={`/insights/${article.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-bold text-indigo-400 group-hover:text-cyan-300 transition-colors pt-1"
                  >
                    <span>Read Architecture Blueprint</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* CTA Footer */}
        <div className="max-w-4xl mx-auto p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 text-center space-y-6 shadow-2xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Have a Specific Engineering Challenge?
          </h2>
          <p className="text-slate-300 text-sm max-w-lg mx-auto">
            Our senior architects are available for technical feasibility evaluations, architecture reviews, and enterprise solution scoping.
          </p>
          <div className="flex justify-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <span>Schedule Architecture Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
