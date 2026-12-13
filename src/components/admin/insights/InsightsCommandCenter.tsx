"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Sparkles,
  ShieldCheck,
  Link as LinkIcon,
  Sliders,
  BookOpen,
} from "lucide-react";
import { EditorialDashboardView } from "./EditorialDashboardView";
import { ArticleGeneratorView } from "./ArticleGeneratorView";
import { EditorialReviewQueueView } from "./EditorialReviewQueueView";
import { InternalLinkingView } from "./InternalLinkingView";
import { BlogSettingsView } from "./BlogSettingsView";

export type InsightsSubTab =
  | "dashboard"
  | "generator"
  | "review_queue"
  | "linking_cta"
  | "settings";

const INSIGHTS_SUB_TABS = [
  { id: "dashboard", label: "1. Editorial Dashboard", icon: LayoutDashboard },
  { id: "generator", label: "2. AI Article Generator", icon: Sparkles },
  { id: "review_queue", label: "3. Review Queue (E-E-A-T)", icon: ShieldCheck },
  { id: "linking_cta", label: "4. Smart Linking & CTAs", icon: LinkIcon },
  { id: "settings", label: "5. Blog Settings", icon: Sliders },
];

interface InsightsCommandCenterProps {
  actorName?: string;
  actorId?: number;
}

export function InsightsCommandCenter({ actorName, actorId }: InsightsCommandCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<InsightsSubTab>("dashboard");
  const [targetArticleId, setTargetArticleId] = useState<number | undefined>(undefined);

  const handleNavigateToReview = (articleId?: number) => {
    setTargetArticleId(articleId);
    setActiveSubTab("review_queue");
  };

  const handleNavigateToGenerator = () => {
    setActiveSubTab("generator");
  };

  const handleGeneratorSuccess = (articleId?: number) => {
    setTargetArticleId(articleId);
    setActiveSubTab("review_queue");
  };

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Top Navigation */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        {INSIGHTS_SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as InsightsSubTab)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-indigo-600 text-black shadow-lg shadow-indigo-500/25"
                  : "bg-slate-900/60 hover:bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-800/80"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-black" : "text-slate-400"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Views */}
      <div>
        {activeSubTab === "dashboard" && (
          <EditorialDashboardView
            onNavigateToGenerator={handleNavigateToGenerator}
            onNavigateToReview={handleNavigateToReview}
          />
        )}

        {activeSubTab === "generator" && (
          <ArticleGeneratorView onSuccess={handleGeneratorSuccess} />
        )}

        {activeSubTab === "review_queue" && (
          <EditorialReviewQueueView
            initialArticleId={targetArticleId}
            onRefreshStats={() => {}}
          />
        )}

        {activeSubTab === "linking_cta" && <InternalLinkingView />}

        {activeSubTab === "settings" && <BlogSettingsView />}
      </div>
    </div>
  );
}
