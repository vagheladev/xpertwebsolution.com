"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Phone, Mail, Sparkles, MessageSquare, ShieldCheck, Zap } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function CtaBanner() {
  const { t } = useLanguage();

  return (
    <section className="relative py-20 lg:py-28 bg-[#050814]/45 text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-blue-600/15 via-indigo-600/15 to-violet-600/15 rounded-full blur-[160px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Futuristic Glass Container */}
        <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-[#0B132B]/90 border border-slate-800 p-8 sm:p-12 md:p-16 shadow-2xl overflow-hidden backdrop-blur-xl">
          
          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(rgba(0, 102, 255, 0.4) 1px, transparent 1px)`,
              backgroundSize: "32px 32px",
            }}
          />

          <div className="max-w-3xl mx-auto text-center space-y-6 relative z-10">
            
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Let&apos;s Build Together</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {t.cta.heading}
            </h2>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto font-normal">
              {t.cta.description}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-base shadow-xl shadow-blue-600/30 transition-all duration-300 hover:scale-105 active:scale-95 group"
              >
                <span>{t.cta.startProject}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-base border border-slate-700 transition-all duration-300 hover:scale-105 active:scale-95"
              >
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <span>{t.cta.contactTeam}</span>
              </Link>
            </div>

            {/* Direct Verified Contact Details */}
            <div className="pt-8 border-t border-slate-800 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-slate-400 font-medium">
              <a
                href="tel:+918488899089"
                className="hover:text-blue-400 transition-colors flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-blue-400" />
                <span>+91 84888 99089</span>
              </a>

              <a
                href="mailto:dev@xpertwebsolution.com"
                className="hover:text-cyan-400 transition-colors flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-cyan-400" />
                <span>dev@xpertwebsolution.com</span>
              </a>

              <a
                href="https://wa.me/918488899089?text=Hello%20Xpert%20Web%20Solution"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-emerald-400 transition-colors flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>WhatsApp Instant Scoping</span>
              </a>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
