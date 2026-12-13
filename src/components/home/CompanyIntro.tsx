"use client";

import React from "react";
import Link from "next/link";
import {
  Code2,
  Cpu,
  Globe2,
  Headphones,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Award,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function CompanyIntro() {
  const { t } = useLanguage();

  const highlights = [
    {
      icon: Code2,
      color: "from-blue-500 to-cyan-500",
      title: t.intro.point1,
      description:
        "Full-cycle architecture from modern frontend engineering to resilient microservices and low-latency database clustering.",
    },
    {
      icon: Layers,
      color: "from-indigo-500 to-blue-500",
      title: t.intro.point2,
      description:
        "Tailored ERP, CRM, and inventory management ecosystems engineered precisely around your proprietary business workflows.",
    },
    {
      icon: Cpu,
      color: "from-violet-500 to-purple-500",
      title: t.intro.point3,
      description:
        "Agentic multi-agent systems, contextual enterprise RAG pipelines, and automated tool invocation that turn raw data into decisions.",
    },
    {
      icon: ShieldCheck,
      color: "from-emerald-500 to-teal-500",
      title: t.intro.point4,
      description:
        "High-compliance, fault-tolerant infrastructure built to withstand peak traffic with zero downtime and strict role-based security.",
    },
    {
      icon: Globe2,
      color: "from-cyan-500 to-blue-600",
      title: t.intro.point5,
      description:
        "Proven software engineering delivered for clients across India, UAE, UK, USA, and worldwide markets.",
    },
    {
      icon: Headphones,
      color: "from-amber-500 to-orange-500",
      title: t.intro.point6,
      description:
        "SLA-backed 24/7 server monitoring, proactive security updates, database backups, and dedicated developer availability.",
    },
  ];

  return (
    <section className="relative py-20 lg:py-28 bg-[#070c1e] text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient light */}
      <div className="absolute top-0 right-1/3 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[500px] h-[350px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.intro.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t.intro.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t.intro.subtitle}
          </p>
        </div>

        {/* Narrative & Highlights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
          
          {/* Narrative Card */}
          <div className="lg:col-span-5 p-8 sm:p-10 rounded-3xl bg-slate-900/80 border border-slate-800 backdrop-blur-md space-y-6">
            <div className="inline-flex p-3 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30">
              <Award className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-bold text-white tracking-tight">
              Engineering Digital Dominance for Growing Enterprises
            </h3>

            <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
              {t.intro.desc1}
            </p>

            <p className="text-slate-400 leading-relaxed text-sm sm:text-base">
              {t.intro.desc2}
            </p>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-400 uppercase tracking-wider">Engineering Delivery</div>
                <div className="text-lg font-bold text-white">100% In-House Code</div>
              </div>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-blue-400 hover:text-cyan-400 transition-colors"
              >
                <span>Discover Our Story</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 6 Core Highlight Cards */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-blue-500/40 backdrop-blur-md transition-all duration-300 group hover:-translate-y-1 shadow-lg"
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} p-2.5 text-white shadow-md mb-4 flex items-center justify-center transition-transform group-hover:scale-110`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>

                  <h4 className="text-lg font-bold text-white tracking-tight mb-2 group-hover:text-blue-400 transition-colors">
                    {item.title}
                  </h4>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
