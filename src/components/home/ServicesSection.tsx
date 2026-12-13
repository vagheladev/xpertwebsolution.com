"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  Zap,
  Code2,
  Globe,
  Smartphone,
  Layers,
  Cloud,
  Network,
  Wrench,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface ServiceItem {
  id: string;
  title: string;
  category: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  borderGlow: string;
  badge: string;
  href: string;
}

const CORE_SERVICES: ServiceItem[] = [
  {
    id: "agentic-ai",
    title: "Agentic AI Development",
    category: "Autonomous Systems",
    description:
      "Autonomous goal-driven AI agents capable of reasoning, calling enterprise APIs, executing multi-step workflows, and collaborating in swarms with zero human intervention.",
    icon: Bot,
    gradient: "from-blue-600 to-cyan-500",
    borderGlow: "hover:border-blue-500/50 hover:shadow-blue-500/20",
    badge: "Next-Gen AI",
    href: "/ai-solutions#agentic-ai",
  },
  {
    id: "ai-solutions",
    title: "Artificial Intelligence Solutions",
    category: "Applied Machine Learning",
    description:
      "Enterprise Retrieval-Augmented Generation (RAG), domain fine-tuned LLMs, predictive intelligence models, and contextual cognitive architectures for business operations.",
    icon: Brain,
    gradient: "from-violet-600 to-indigo-500",
    borderGlow: "hover:border-violet-500/50 hover:shadow-violet-500/20",
    badge: "Enterprise RAG",
    href: "/ai-solutions#rag",
  },
  {
    id: "ai-automation",
    title: "AI Business Automation",
    category: "Intelligent Workflows",
    description:
      "Eliminate repetitive manual bottlenecks with intelligent document parsing, automated financial reconciliation, smart routing, and trigger-based decision engines.",
    icon: Zap,
    gradient: "from-amber-500 to-orange-500",
    borderGlow: "hover:border-amber-500/50 hover:shadow-amber-500/20",
    badge: "Automation",
    href: "/ai-solutions#workflow-automation",
  },
  {
    id: "custom-software",
    title: "Custom Software Development",
    category: "Core Engineering",
    description:
      "Bespoke enterprise software engineered from scratch to match your unique operational logic, internal compliance requirements, and high-concurrency demands.",
    icon: Code2,
    gradient: "from-blue-500 to-indigo-600",
    borderGlow: "hover:border-blue-500/50 hover:shadow-blue-500/20",
    badge: "Architecture",
    href: "/services#custom-software",
  },
  {
    id: "web-apps",
    title: "Web Application Development",
    category: "Modern Web",
    description:
      "High-speed, SEO-optimized web applications built with Next.js App Router, React, TypeScript, and edge rendering for sub-second interactions and high conversion.",
    icon: Globe,
    gradient: "from-cyan-500 to-teal-500",
    borderGlow: "hover:border-cyan-500/50 hover:shadow-cyan-500/20",
    badge: "Edge Next.js",
    href: "/services#web-development",
  },
  {
    id: "mobile-apps",
    title: "Mobile Application Development",
    category: "Cross-Platform & Native",
    description:
      "Native and hybrid iOS/Android applications with offline-first local synchronization, biometric security, and fluid native animation performance.",
    icon: Smartphone,
    gradient: "from-emerald-500 to-teal-600",
    borderGlow: "hover:border-emerald-500/50 hover:shadow-emerald-500/20",
    badge: "iOS / Android",
    href: "/services#mobile-development",
  },
  {
    id: "erp-crm",
    title: "ERP & CRM Development",
    category: "Business Platforms",
    description:
      "Integrated enterprise resource planning, omnichannel customer relationship managers, inventory ledgers, and automated multi-branch billing platforms.",
    icon: Layers,
    gradient: "from-purple-600 to-pink-600",
    borderGlow: "hover:border-purple-500/50 hover:shadow-purple-500/20",
    badge: "Enterprise",
    href: "/services#erp-crm",
  },
  {
    id: "cloud-devops",
    title: "Cloud & DevOps Services",
    category: "Infrastructure",
    description:
      "Automated CI/CD pipelines, Docker container orchestration, high-availability PostgreSQL clusters, and NVMe cloud infrastructure with 99.95% uptime guarantees.",
    icon: Cloud,
    gradient: "from-sky-500 to-blue-600",
    borderGlow: "hover:border-sky-500/50 hover:shadow-sky-500/20",
    badge: "Cloud & CI/CD",
    href: "/services#cloud-devops",
  },
  {
    id: "api-integration",
    title: "API Integration",
    category: "Ecosystems",
    description:
      "Seamless bidirectional synchronization between third-party payment gateways, logistics aggregators, legacy databases, SMS/WhatsApp engines, and government portals.",
    icon: Network,
    gradient: "from-rose-500 to-red-600",
    borderGlow: "hover:border-rose-500/50 hover:shadow-rose-500/20",
    badge: "Integration",
    href: "/services#api-integration",
  },
  {
    id: "maintenance-support",
    title: "Website Maintenance & Support",
    category: "Reliability & SLAs",
    description:
      "24/7 server monitoring, proactive security hardening, continuous automated database backups, vulnerability patching, and SLA-backed engineering support.",
    icon: Wrench,
    gradient: "from-teal-500 to-emerald-600",
    borderGlow: "hover:border-teal-500/50 hover:shadow-teal-500/20",
    badge: "24/7 SLA",
    href: "/services#maintenance-support",
  },
];

export function ServicesSection() {
  const { t } = useLanguage();

  return (
    <section id="services" className="relative py-20 lg:py-28 bg-[#050814]/45 text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient lighting */}
      <div className="absolute top-1/3 left-10 w-[600px] h-[400px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[550px] h-[350px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{t.services.badge}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              {t.services.title}
            </h2>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              {t.services.subtitle}
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white font-semibold text-sm transition-all duration-300 hover:scale-105 group shrink-0"
          >
            <span>{t.services.viewAll}</span>
            <ArrowRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* 10 Core Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {CORE_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.id}
                className={`group rounded-2xl bg-slate-900/70 border border-slate-800 p-6 flex flex-col justify-between transition-all duration-300 backdrop-blur-md hover:-translate-y-1.5 shadow-xl ${service.borderGlow}`}
              >
                <div>
                  {/* Top Bar with Icon & Badge */}
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${service.gradient} p-2.5 text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-110`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-950/80 px-2 py-1 rounded-md border border-slate-800">
                      {service.badge}
                    </span>
                  </div>

                  {/* Title & Category */}
                  <div className="text-[11px] font-mono text-cyan-400/80 uppercase tracking-wider mb-1">
                    {service.category}
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3 group-hover:text-blue-400 transition-colors">
                    {service.title}
                  </h3>

                  {/* Description */}
                  <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Footer Link */}
                <div className="pt-4 border-t border-slate-800/80">
                  <Link
                    href={service.href}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-cyan-400 transition-colors group/link"
                  >
                    <span>{t.services.learnMore}</span>
                    <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
