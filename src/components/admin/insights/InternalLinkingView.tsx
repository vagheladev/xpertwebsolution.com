"use client";

import React, { useState } from "react";
import {
  Link as LinkIcon,
  Layers,
  ArrowRight,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Sliders,
  FileCheck,
} from "lucide-react";
import { SEO_SERVICES } from "@/data/seo-services";

export function InternalLinkingView() {
  const [selectedService, setSelectedService] = useState(SEO_SERVICES[0]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <LinkIcon className="w-4 h-4" />
            </div>
            <h2 className="text-xl font-bold text-black tracking-tight">Smart Internal Linking & Conversion CTAs</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Engineered anchor text mapping routing organic readership into high-intent service inquiries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: 8 SEO Service Landing Pages */}
        <div className="lg:col-span-2 space-y-3">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider px-1">
            Core Service Landing Pages (8 Targets)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SEO_SERVICES.map((srv) => (
              <div
                key={srv.slug}
                onClick={() => setSelectedService(srv)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  selectedService.slug === srv.slug
                    ? "bg-indigo-600/20 border-indigo-500 shadow-lg"
                    : "bg-slate-900/70 hover:bg-slate-800/80 border-slate-800 text-slate-300"
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="font-bold text-indigo-400">{srv.heroBadge}</span>
                  <a
                    href={`/services/${srv.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-slate-400 hover:text-black"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
                <h4 className="text-sm font-bold text-black mb-1">{srv.title}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2">{srv.metaDescription}</p>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1">
                  {srv.secondaryKeywords?.slice(0, 2).map((kw, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: CTA Banner Live Inspector */}
        <div className="space-y-4">
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider px-1">
            Article Conversion CTA Preview
          </div>

          {/* Configurable Banner Card */}
          <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/40 shadow-2xl space-y-4">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-wider inline-flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Technical Architecture Consultation
            </span>

            <h3 className="text-base font-bold text-black leading-snug">
              Ready to Engineer Your Enterprise {selectedService.title.replace(" Services", "")}?
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              Consult directly with our project leads and AI engineers to design fault-tolerant, scalable software architectures tailored to your business goals.
            </p>

            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-black shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <span>{selectedService.ctaText || "Schedule Architecture Consultation"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Linking Rules & Logic */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-black uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              Internal Linking Rules
            </h4>
            <ul className="text-xs text-slate-400 space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Primary anchor link connects to corresponding <code>/services/[slug]</code> page.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Secondary anchor points to relevant <code>/portfolio</code> enterprise case studies.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>Final CTA banner injects direct booking flow into <code>/contact</code> or <code>/enquiry</code>.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
