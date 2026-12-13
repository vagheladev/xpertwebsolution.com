"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Sparkles,
  Send,
  Image as ImageIcon,
  ShieldCheck,
  Calendar,
  Share2,
  Clock,
  Layers,
  TrendingUp,
  Building2,
  Sliders,
} from "lucide-react";

import { MarketingDashboardView } from "./MarketingDashboardView";
import { TopicResearchView } from "./TopicResearchView";
import { ContentGeneratorView } from "./ContentGeneratorView";
import { ImageGeneratorView } from "./ImageGeneratorView";
import { ContentEditorView } from "./ContentEditorView";
import { BrandSettingsView } from "./BrandSettingsView";
import { AutomationSettingsView } from "./AutomationSettingsView";
import SocialAccountsView from "./SocialAccountsView";
import ScheduledPostsView from "./ScheduledPostsView";
import MarketingCalendarView from "./MarketingCalendarView";
import PublishingHistoryView from "./PublishingHistoryView";
import MarketingAnalyticsView from "./MarketingAnalyticsView";

export type MarketingSubTab =
  | "dashboard"
  | "topics"
  | "content_generator"
  | "image_generator"
  | "editor"
  | "calendar"
  | "accounts"
  | "scheduled"
  | "history"
  | "analytics"
  | "brand_settings"
  | "automation_settings";

const MARKETING_SUB_TABS = [
  { id: "dashboard", label: "1. Dashboard", icon: LayoutDashboard },
  { id: "topics", label: "2. Topics", icon: Sparkles },
  { id: "content_generator", label: "3. Content AI", icon: Send },
  { id: "image_generator", label: "4. Image AI", icon: ImageIcon },
  { id: "editor", label: "5. Editor", icon: ShieldCheck },
  { id: "calendar", label: "6. Calendar", icon: Calendar },
  { id: "accounts", label: "7. Accounts", icon: Share2 },
  { id: "scheduled", label: "8. Scheduled", icon: Clock },
  { id: "history", label: "9. History", icon: Layers },
  { id: "analytics", label: "10. Analytics", icon: TrendingUp },
  { id: "brand_settings", label: "11. Brand", icon: Building2 },
  { id: "automation_settings", label: "12. Automation", icon: Sliders },
];

interface MarketingCommandCenterProps {
  actorName?: string;
  actorId?: number;
}

export function MarketingCommandCenter({ actorName, actorId }: MarketingCommandCenterProps) {
  const [activeSubTab, setActiveSubTab] = useState<MarketingSubTab>("dashboard");

  return (
    <div className="space-y-6">
      {/* Sub-Tabs Top Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-800 scrollbar-none">
        {MARKETING_SUB_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as MarketingSubTab)}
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

      {/* View Router */}
      <div className="transition-all">
        {activeSubTab === "dashboard" && (
          <MarketingDashboardView onSelectTab={(tabId) => setActiveSubTab(tabId as MarketingSubTab)} />
        )}
        {activeSubTab === "topics" && (
          <TopicResearchView
            actorName={actorName}
            onSelectTopicForContent={(_topic) => setActiveSubTab("content_generator")}
          />
        )}
        {activeSubTab === "content_generator" && (
          <ContentGeneratorView
            actorName={actorName}
            onNavigateToImages={(_id) => setActiveSubTab("image_generator")}
          />
        )}
        {activeSubTab === "image_generator" && (
          <ImageGeneratorView
            actorName={actorName}
            onSelectImageForScheduling={(_image) => setActiveSubTab("scheduled")}
          />
        )}
        {activeSubTab === "editor" && (
          <ContentEditorView
            actorName={actorName}
            onNavigateToCalendar={() => setActiveSubTab("calendar")}
          />
        )}
        {activeSubTab === "calendar" && <MarketingCalendarView actorName={actorName} />}
        {activeSubTab === "accounts" && <SocialAccountsView actorName={actorName} />}
        {activeSubTab === "scheduled" && <ScheduledPostsView actorName={actorName} />}
        {activeSubTab === "history" && <PublishingHistoryView />}
        {activeSubTab === "analytics" && <MarketingAnalyticsView />}
        {activeSubTab === "brand_settings" && <BrandSettingsView actorName={actorName} />}
        {activeSubTab === "automation_settings" && <AutomationSettingsView actorName={actorName} />}
      </div>
    </div>
  );
}
