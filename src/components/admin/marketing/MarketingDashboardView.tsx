"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  Send,
  TrendingUp,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Building2,
  Image as ImageIcon,
  Sliders,
  Share2,
} from "lucide-react";

interface MarketingDashboardViewProps {
  onSelectTab: (tabId: string) => void;
}

export function MarketingDashboardView({ onSelectTab }: MarketingDashboardViewProps) {
  const [stats, setStats] = useState({
    activeSettings: true,
    morningSlot: "09:00 AM",
    eveningSlot: "09:00 PM",
    timezone: "Asia/Kolkata",
    totalScheduled: 0,
    totalPublished: 0,
    requireApproval: true,
  });

  useEffect(() => {
    fetch("/api/marketing/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          const s = data.settings;
          setStats((prev) => ({
            ...prev,
            morningSlot: `${s.morning_slot_time} IST`,
            eveningSlot: `${s.evening_slot_time} IST`,
            timezone: s.timezone,
            requireApproval: Boolean(s.require_approval),
          }));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-sky-950/70 border border-indigo-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Phase 3 — Module 2 Active</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-black tracking-tight">
              Daily AI Marketing Automation Command Center
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              Autonomous content research, high-DPI branded image creation, multi-platform copy generation (LinkedIn, Facebook, Instagram, Google Business), and dual-slot publishing in <span className="text-sky-400 font-mono font-semibold">Asia/Kolkata</span> time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => onSelectTab("brand_settings")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-black font-bold text-xs border border-slate-700/80 transition-all cursor-pointer shadow-md"
            >
              <Building2 className="w-4 h-4 text-sky-400" />
              <span>Brand Identity</span>
            </button>
            <button
              onClick={() => onSelectTab("automation_settings")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Automation Rules</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Quick Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Morning Slot (Slot 1)</span>
            <Clock className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl font-bold font-mono text-black">{stats.morningSlot}</div>
          <p className="text-[10px] text-slate-500">Focus: AI, Thought Leadership & Insights</p>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Evening Slot (Slot 2)</span>
            <Clock className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-xl font-bold font-mono text-black">{stats.eveningSlot}</div>
          <p className="text-[10px] text-slate-500">Focus: Product Showcases & ERP Solutions</p>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Approval Standard</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400">
            {stats.requireApproval ? "Mandatory Gate" : "Auto-Publish"}
          </div>
          <p className="text-[10px] text-slate-500">Unapproved drafts will never publish</p>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Timezone Standard</span>
            <CheckCircle2 className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold font-mono text-purple-300 truncate">{stats.timezone}</div>
          <p className="text-[10px] text-slate-500">IST UTC+5:30 Server Synchronization</p>
        </div>
      </div>

      {/* 12 Sub-module Fast Launch Grid */}
      <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Layers className="w-4 h-4 text-sky-400" />
          <span>Marketing Automation Workstations</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            {
              id: "topics",
              title: "2. Topic Research",
              desc: "10 tech categories with search intent & verification",
              icon: Sparkles,
              color: "text-sky-400",
            },
            {
              id: "content_generator",
              title: "3. AI Content Generator",
              desc: "Multi-platform captions with UTMs & hashtags",
              icon: Send,
              color: "text-indigo-400",
            },
            {
              id: "image_generator",
              title: "4. AI Image Generator",
              desc: "High-DPI graphics with official logo watermark",
              icon: ImageIcon,
              color: "text-purple-400",
            },
            {
              id: "editor",
              title: "5. Content Editor",
              desc: "9-state workflow review & approval workstation",
              icon: ShieldCheck,
              color: "text-emerald-400",
            },
            {
              id: "calendar",
              title: "6. Content Calendar",
              desc: "Daily, Weekly, and Monthly 9 AM / 9 PM planner",
              icon: Calendar,
              color: "text-amber-400",
            },
            {
              id: "accounts",
              title: "7. Social Accounts",
              desc: "LinkedIn, Facebook, Instagram & Google Business",
              icon: Share2,
              color: "text-blue-400",
            },
            {
              id: "scheduled",
              title: "8. Scheduled Posts",
              desc: "Automated queue with retry count & logs",
              icon: Clock,
              color: "text-rose-400",
            },
            {
              id: "history",
              title: "9. Publishing History",
              desc: "Permanent audit log with platform post IDs",
              icon: Layers,
              color: "text-teal-400",
            },
            {
              id: "analytics",
              title: "10. Marketing Analytics",
              desc: "Reach, impressions, engagement & GA4 attribution",
              icon: TrendingUp,
              color: "text-yellow-400",
            },
            {
              id: "brand_settings",
              title: "11. Brand Settings",
              desc: "Logo, phone, colors, typography & watermark overlay",
              icon: Building2,
              color: "text-sky-400",
            },
            {
              id: "automation_settings",
              title: "12. Automation Settings",
              desc: "Slot times, approval gates, AI models & safety quotas",
              icon: Sliders,
              color: "text-indigo-400",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-800/60 border border-slate-800/80 hover:border-slate-700 text-left transition-all group cursor-pointer"
              >
                <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 shrink-0 ${item.color} group-hover:scale-105 transition-transform`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-black group-hover:text-sky-400 transition-colors">
                      {item.title}
                    </p>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
