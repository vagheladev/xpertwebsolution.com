"use client";

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  Search,
  ShieldCheck,
  FileCode2,
  Bot,
  TrendingUp,
  Layers,
  Globe,
  Activity,
  BarChart3,
  Settings,
  Sparkles,
} from "lucide-react";

import { SeoOverviewView } from "./SeoOverviewView";
import { PageSeoManagerView } from "./PageSeoManagerView";
import { KeywordManagerView } from "./KeywordManagerView";
import { TechnicalAuditView } from "./TechnicalAuditView";
import { SitemapManagerView } from "./SitemapManagerView";
import { RobotsTxtManagerView } from "./RobotsTxtManagerView";
import { RedirectManagerView } from "./RedirectManagerView";
import { SchemaManagerView } from "./SchemaManagerView";
import { GoogleSearchConsoleView } from "./GoogleSearchConsoleView";
import { GoogleAnalyticsView } from "./GoogleAnalyticsView";
import { SeoReportsView } from "./SeoReportsView";
import { SeoSettingsView } from "./SeoSettingsView";

export type SeoSubTab =
  | "overview"
  | "page_seo"
  | "keywords"
  | "audit"
  | "sitemap"
  | "robots"
  | "redirects"
  | "schema"
  | "gsc"
  | "ga4"
  | "reports"
  | "settings";

const SUB_TABS = [
  { id: "overview", label: "1. Overview", icon: LayoutDashboard },
  { id: "page_seo", label: "2. Page SEO", icon: FileText },
  { id: "keywords", label: "3. Keywords", icon: Search },
  { id: "audit", label: "4. Technical Audit", icon: ShieldCheck },
  { id: "sitemap", label: "5. Sitemap", icon: FileCode2 },
  { id: "robots", label: "6. Robots.txt", icon: Bot },
  { id: "redirects", label: "7. Redirects", icon: TrendingUp },
  { id: "schema", label: "8. Schema.org", icon: Layers },
  { id: "gsc", label: "9. Search Console", icon: Globe },
  { id: "ga4", label: "10. Analytics", icon: Activity },
  { id: "reports", label: "11. Reports", icon: BarChart3 },
  { id: "settings", label: "12. Settings", icon: Settings },
];

interface SeoGrowthCommandCenterProps {
  actorName?: string;
  actorId?: number;
}

export function SeoGrowthCommandCenter({ actorName, actorId }: SeoGrowthCommandCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<SeoSubTab>("overview");

  useEffect(() => {
    try {
      const sub = new URLSearchParams(window.location.search).get("sub") as SeoSubTab | null;
      if (sub && SUB_TABS.some((t) => t.id === sub)) {
        setActiveSubTab(sub);
      }
    } catch {
      // Ignore invalid query string
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Top Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        {SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as SeoSubTab)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                isActive
                  ? "bg-blue-600 text-black shadow-lg shadow-blue-500/25"
                  : "bg-slate-900/60 hover:bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-800/80"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-black" : "text-slate-400"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* View Content */}
      <div className="transition-all">
        {activeSubTab === "overview" && (
          <SeoOverviewView onSelectTab={(tabId) => setActiveSubTab(tabId as SeoSubTab)} />
        )}
        {activeSubTab === "page_seo" && (
          <PageSeoManagerView actorName={actorName} actorId={actorId} />
        )}
        {activeSubTab === "keywords" && <KeywordManagerView />}
        {activeSubTab === "audit" && <TechnicalAuditView />}
        {activeSubTab === "sitemap" && <SitemapManagerView />}
        {activeSubTab === "robots" && <RobotsTxtManagerView />}
        {activeSubTab === "redirects" && (
          <RedirectManagerView actorName={actorName} actorId={actorId} />
        )}
        {activeSubTab === "schema" && <SchemaManagerView />}
        {activeSubTab === "gsc" && <GoogleSearchConsoleView />}
        {activeSubTab === "ga4" && <GoogleAnalyticsView />}
        {activeSubTab === "reports" && <SeoReportsView />}
        {activeSubTab === "settings" && <SeoSettingsView />}
      </div>
    </div>
  );
}
