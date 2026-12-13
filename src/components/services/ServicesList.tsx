"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronRight, Sparkles, Cpu } from "lucide-react";
import { Service } from "@/types";
import { DynamicIcon } from "@/components/ui/DynamicIcon";
import { Button } from "@/components/ui/Button";

interface ServicesListProps {
  services: Service[];
}

export function ServicesList({ services }: ServicesListProps) {
  const [filter, setFilter] = useState<string>("all");

  const filteredServices =
    filter === "all"
      ? services
      : services.filter((s) => s.category === filter);

  return (
    <div className="space-y-12">
      {/* Category Filter Pills */}
      <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        {[
          { id: "all", label: "All Offerings" },
          { id: "ai", label: "AI & Autonomous Agents" },
          { id: "software", label: "Custom Software & Systems" },
          { id: "web", label: "Next.js Web Apps" },
          { id: "enterprise", label: "Enterprise & Healthcare" },
          { id: "cloud", label: "Databases & Cloud SRE" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap min-h-[44px] border ${
              filter === tab.id
                ? "bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30"
                : "bg-slate-900/80 text-slate-300 hover:text-white hover:bg-slate-800 border-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Services List Cards with Dedicated Service Images */}
      <div className="space-y-10">
        {filteredServices.map((service) => (
          <div
            key={service.id}
            id={service.id}
            className="rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 shadow-2xl transition-all duration-300 overflow-hidden group scroll-mt-24 backdrop-blur-md"
          >
            {/* Top Banner Image with Overlay */}
            <div className="relative w-full h-56 sm:h-72 lg:h-80 overflow-hidden border-b border-slate-800 bg-slate-950">
              <Image
                src={service.image}
                alt={service.title}
                fill
                sizes="100vw"
                className="object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-80 group-hover:opacity-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />

              {/* Badges on Top of Service Image */}
              <div className="absolute top-4 inset-x-4 sm:inset-x-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700 flex items-center justify-center text-blue-400 shadow-md">
                    <DynamicIcon name={service.iconName} className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300 font-bold bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-500/30 shadow-sm">
                    {service.category} engineering
                  </span>
                </div>

                <span className="text-xs font-mono font-bold text-emerald-400 bg-slate-950/90 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30 shadow-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>PRODUCTION READY</span>
                </span>
              </div>

              {/* Service Title on Top Image */}
              <div className="absolute bottom-4 inset-x-4 sm:inset-x-8">
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight drop-shadow-md">
                  {service.title}
                </h3>
              </div>
            </div>

            {/* Content Details Grid */}
            <div className="p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-start justify-between gap-8">
              {/* Left Column: Capabilities & Tooling */}
              <div className="lg:w-7/12 space-y-6">
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                  {service.fullDescription}
                </p>

                {/* Capabilities Grid */}
                <div className="space-y-3 pt-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold flex items-center gap-1.5">
                    <Cpu className="w-4 h-4" />
                    <span>Technical Capabilities & Deliverables</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {service.capabilities.map((cap, cIdx) => (
                      <div key={cIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300">
                        <ChevronRight className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                        <span>{cap}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech Stack Chips */}
                <div className="pt-2">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 font-semibold">
                    Production Stack & Tooling:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {service.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 text-xs font-mono font-medium border border-slate-800"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Business Impact & Inquire Button */}
              <div className="lg:w-5/12 bg-slate-950/80 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-inner">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-mono uppercase tracking-wider text-white font-bold">
                      Quantified Business ROI
                    </span>
                  </div>

                  <ul className="space-y-3 mb-6">
                    {service.businessBenefits.map((benefit, bIdx) => (
                      <li key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action Button */}
                <div className="pt-4 border-t border-slate-800 space-y-2">
                  <Button
                    href={`/contact?service=${encodeURIComponent(service.id)}`}
                    size="md"
                    className="w-full text-center bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md shadow-blue-500/20"
                  >
                    <span>Request Architecture Proposal</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                  <p className="text-[11px] text-center text-slate-500">
                    Direct feasibility review with lead software architect.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
