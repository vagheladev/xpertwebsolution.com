"use client";

import React from "react";
import {
  ShieldCheck,
  Cpu,
  Code2,
  Users2,
  Lock,
  Gauge,
  Sparkles,
  Workflow,
  MessageSquare,
  LifeBuoy,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ReasonItem {
  title: string;
  tag: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
}

const REASONS: ReasonItem[] = [
  {
    title: "Organized Development Practices",
    tag: "Structured Lifecycle",
    description:
      "Strict Agile sprint cadences, branch protection rules, automated CI/CD pipelines, and milestone deliverables verified through staging reviews.",
    icon: Workflow,
    gradient: "from-blue-600 to-cyan-500",
  },
  {
    title: "Clean and Maintainable Code",
    tag: "Zero Technical Debt",
    description:
      "Strict static TypeScript typing, modular domain architecture, comprehensive inline documentation, and zero messy spaghetti code.",
    icon: Code2,
    gradient: "from-indigo-600 to-blue-500",
  },
  {
    title: "Experienced Development Team",
    tag: "Senior Engineering",
    description:
      "Work directly with senior full-stack architects and AI engineers who understand high-load enterprise systems and low-latency databases.",
    icon: Users2,
    gradient: "from-violet-600 to-purple-600",
  },
  {
    title: "Custom Business Solutions",
    tag: "No Generic Templates",
    description:
      "Every software architecture is custom-engineered from the ground up to match your exact business workflows, rules, and operational requirements.",
    icon: Layers,
    gradient: "from-cyan-600 to-teal-500",
  },
  {
    title: "Transparent Communication",
    tag: "Direct Access",
    description:
      "Direct communication via dedicated engineering channels, transparent sprint boards, weekly video syncs, and clear milestone reporting.",
    icon: MessageSquare,
    gradient: "from-emerald-600 to-teal-500",
  },
  {
    title: "Security and Performance",
    tag: "Hardened & Fast",
    description:
      "Sub-second page speeds, OWASP Top-10 compliance audits, end-to-end data encryption, and robust role-based access control (RBAC).",
    icon: ShieldCheck,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    title: "Long-Term Technical Support",
    tag: "24/7 SLA Guarantee",
    description:
      "Post-launch warranty, automated server health monitoring, proactive security updates, database backups, and on-demand developer support.",
    icon: LifeBuoy,
    gradient: "from-rose-600 to-pink-600",
  },
];

export function WhyChooseUs() {
  const { t } = useLanguage();

  return (
    <section className="relative py-20 lg:py-28 bg-[#070c1e] text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/3 w-[650px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[350px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.whyChoose.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t.whyChoose.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t.whyChoose.subtitle}
          </p>
        </div>

        {/* 7 Enterprise Reasons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {REASONS.map((reason, idx) => {
            const Icon = reason.icon;
            return (
              <div
                key={reason.title}
                className={`p-7 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 backdrop-blur-md transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5 shadow-xl hover:shadow-blue-500/10 ${
                  idx === 6 ? "md:col-span-2 lg:col-span-3 xl:col-span-1" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${reason.gradient} p-2.5 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                      {reason.tag}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2.5 group-hover:text-blue-400 transition-colors">
                    {reason.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {reason.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-mono text-[11px] text-slate-400">Enterprise Standard</span>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
