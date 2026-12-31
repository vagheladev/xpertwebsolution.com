"use client";

import React from "react";
import {
  Phone,
  Mail,
  MessageSquare,
  MapPin,
  Clock,
  ExternalLink,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function ContactDirectory() {
  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6 shadow-xl backdrop-blur-md">
      <div className="space-y-1">
        <span className="text-[11px] font-mono uppercase tracking-widest text-cyan-400 font-bold">
          Direct Contact
        </span>
        <h3 className="text-lg font-extrabold text-white">
          Connect With Our Engineering Team
        </h3>
        <p className="text-xs text-slate-400">
          One dedicated channel for project scoping, AI estimates, and technical support.
        </p>
      </div>

      {/* Primary Call & WhatsApp */}
      <div className="grid grid-cols-1 gap-3">
        <a
          href={`tel:${SITE_CONFIG.phoneRaw}`}
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/50 transition-all group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-slate-400">
                Call Us Directly
              </div>
              <div className="text-sm font-extrabold text-white group-hover:text-emerald-300 font-mono">
                {SITE_CONFIG.phone}
              </div>
            </div>
          </div>
          <span className="text-[11px] font-semibold text-emerald-400 shrink-0">
            Call
          </span>
        </a>

        <a
          href={SITE_CONFIG.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-emerald-500/50 transition-all group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="p-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono uppercase text-slate-400">
                WhatsApp Support
              </div>
              <div className="text-sm font-extrabold text-white group-hover:text-emerald-300 font-mono">
                {SITE_CONFIG.phone}
              </div>
            </div>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-300 shrink-0" />
        </a>

        <a
          href={`mailto:${SITE_CONFIG.email}`}
          className="flex items-center gap-3.5 p-4 rounded-2xl bg-slate-950/75 border border-slate-800 hover:border-cyan-500/50 transition-all group"
        >
          <div className="p-2.5 rounded-xl bg-cyan-600/20 border border-cyan-500/30 text-cyan-400 shrink-0">
            <Mail className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Official Email
            </div>
            <div className="text-sm font-bold text-white group-hover:text-cyan-300 truncate">
              {SITE_CONFIG.email}
            </div>
          </div>
        </a>
      </div>

      {/* HQ Address & Working Hours */}
      <div className="pt-4 border-t border-slate-800 space-y-3 text-xs">
        <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-start gap-2.5 text-slate-300">
          <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400">
              Headquarters Address
            </div>
            <div className="text-xs text-slate-200 leading-relaxed mt-0.5">
              {SITE_CONFIG.address}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-slate-400 px-1">
          <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>{SITE_CONFIG.workingHours}</span>
        </div>
      </div>
    </div>
  );
}
