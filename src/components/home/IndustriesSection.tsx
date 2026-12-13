"use client";

import React from "react";
import Link from "next/link";
import {
  HeartPulse,
  GraduationCap,
  ShoppingBag,
  Factory,
  TrendingUp,
  Truck,
  Briefcase,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface IndustryItem {
  name: string;
  badge: string;
  description: string;
  icon: React.ElementType;
  gradient: string;
  highlights: string[];
}

const INDUSTRIES: IndustryItem[] = [
  {
    name: "Healthcare & Pharmacy",
    badge: "HIPAA Compliant",
    description:
      "Integrated Hospital Management Systems (HMS), digital prescription pads, clinical lab integrations, and pharmacy inventory with batch and expiry tracking.",
    icon: HeartPulse,
    gradient: "from-rose-500 to-red-600",
    highlights: ["EHR & Patient Portals", "Pharmacy Batch & Expiry POS", "Telemedicine HD Consultations"],
  },
  {
    name: "Education & EdTech",
    badge: "Campus OS",
    description:
      "Comprehensive institute management suites, automated fee collection with online gateways, RFID biometric attendance, and student report card generation.",
    icon: GraduationCap,
    gradient: "from-blue-500 to-cyan-500",
    highlights: ["Automated Fee Gateways", "Parent & Student Mobile Apps", "Online Gradebooks & Portals"],
  },
  {
    name: "Retail & E-commerce",
    badge: "Sub-Second Checkout",
    description:
      "High-speed headless digital storefronts, multi-warehouse inventory reservation, optimistic UI shopping carts, and automated WhatsApp delivery tracking.",
    icon: ShoppingBag,
    gradient: "from-amber-500 to-orange-500",
    highlights: ["Omnichannel Multi-Branch POS", "Real-Time Stock Sync", "Automated Dispatch Alerts"],
  },
  {
    name: "Manufacturing",
    badge: "Industry 4.0",
    description:
      "Custom ERP for production planning, raw material bills of materials (BOM), shop floor machine tracking, and AI-powered edge optical defect detection.",
    icon: Factory,
    gradient: "from-indigo-500 to-violet-600",
    highlights: ["Production Bill of Materials", "Machine Telemetry & OEE", "Supply Chain Material Tracking"],
  },
  {
    name: "Finance & FinTech",
    badge: "Bank-Grade Security",
    description:
      "High-compliance ledger systems, daily multi-currency bank reconciliation, automated tax filing computations, and encrypted financial audit logs.",
    icon: TrendingUp,
    gradient: "from-emerald-500 to-teal-600",
    highlights: ["Double-Entry Bank Ledgers", "Automated Reconciliation", "End-to-End Encryption"],
  },
  {
    name: "Logistics & Supply Chain",
    badge: "Live Telemetry",
    description:
      "Real-time GPS vehicle tracking, intelligent route optimization, automated electronic bill of lading processing, and multi-hub warehouse dispatch.",
    icon: Truck,
    gradient: "from-cyan-500 to-blue-600",
    highlights: ["Live GPS Fleet Tracking", "Document OCR & Bill of Lading", "Hub-to-Hub Manifests"],
  },
  {
    name: "Professional Services",
    badge: "Workflow Efficiency",
    description:
      "Time-tracking and billing engines for legal, architectural, and consulting practices with milestone approvals, client portals, and contract management.",
    icon: Briefcase,
    gradient: "from-purple-500 to-pink-600",
    highlights: ["Client Collaboration Portals", "Milestone Retainer Invoicing", "Role-Based Audit Logging"],
  },
];

export function IndustriesSection() {
  const { t } = useLanguage();

  return (
    <section id="industries" className="relative py-20 lg:py-28 bg-[#070c1e] text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Ambient background light */}
      <div className="absolute top-1/2 left-1/4 w-[700px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[600px] h-[350px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.industries.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t.industries.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t.industries.subtitle}
          </p>
        </div>

        {/* 7 Industries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {INDUSTRIES.map((ind, idx) => {
            const Icon = ind.icon;
            return (
              <div
                key={ind.name}
                className={`p-7 rounded-3xl bg-slate-900/70 border border-slate-800 hover:border-blue-500/50 backdrop-blur-md transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1.5 shadow-xl ${
                  idx === 6 ? "md:col-span-2 lg:col-span-3 xl:col-span-1" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${ind.gradient} p-2.5 text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-110`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
                      {ind.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-2.5 group-hover:text-blue-400 transition-colors">
                    {ind.name}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-6">
                    {ind.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-800/80 space-y-2">
                  {ind.highlights.map((item, hIdx) => (
                    <div key={hIdx} className="flex items-center gap-2 text-xs text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
