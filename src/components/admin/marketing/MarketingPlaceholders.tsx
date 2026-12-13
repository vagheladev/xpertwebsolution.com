"use client";

import React from "react";
import {
  Sparkles,
  Send,
  Image as ImageIcon,
  ShieldCheck,
  Calendar,
  Share2,
  Clock,
  Layers,
  TrendingUp,
  ArrowRight,
} from "lucide-react";

interface PlaceholderProps {
  title: string;
  stageNumber: number;
  stageName: string;
  description: string;
  icon: any;
  accentColor: string;
}

function BasePlaceholder({ title, stageNumber, stageName, description, icon: Icon, accentColor }: PlaceholderProps) {
  return (
    <div className="p-8 rounded-2xl bg-slate-900/60 border border-slate-800 text-center space-y-4 max-w-2xl mx-auto my-8">
      <div className={`w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 mx-auto flex items-center justify-center ${accentColor}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-400">
          Scheduled for Stage {stageNumber}
        </span>
        <h3 className="text-lg font-bold text-black mt-2">{title}</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto leading-relaxed">{description}</p>
      </div>
      <div className="pt-2">
        <span className="text-xs font-semibold text-slate-500 font-mono">
          Ready for activation in Stage {stageNumber}: {stageName}
        </span>
      </div>
    </div>
  );
}

export function TopicResearchPlaceholder() {
  return (
    <BasePlaceholder
      title="2. AI Topic Research & Trend Verification"
      stageNumber={4}
      stageName="Topic Research Engine"
      description="Autonomous exploration across 10 technology categories: AI, Agentic AI, Custom Software, ERP, Pharmacy ERP, Cloud/DevOps with search intent and source validation."
      icon={Sparkles}
      accentColor="text-sky-400"
    />
  );
}

export function ContentGeneratorPlaceholder() {
  return (
    <BasePlaceholder
      title="3. Multi-Format AI Copywriter"
      stageNumber={5}
      stageName="Content Generation Engine"
      description="Creates platform-specific copy variants (LinkedIn, Facebook, Instagram, Google Business) with dynamic hashtags, custom CTAs, and UTM tracking links."
      icon={Send}
      accentColor="text-indigo-400"
    />
  );
}

export function ImageGeneratorPlaceholder() {
  return (
    <BasePlaceholder
      title="4. AI Image Generator & Watermark Engine"
      stageNumber={6}
      stageName="Image Generation & Compositor"
      description="Renders high-DPI graphics in 1:1 square & 16:9 landscape with the exact company logo, verified phone (+91 8488899089), and website URL."
      icon={ImageIcon}
      accentColor="text-purple-400"
    />
  );
}

export function ContentEditorPlaceholder() {
  return (
    <BasePlaceholder
      title="5. Content Editor & Approval Workflow"
      stageNumber={7}
      stageName="Content Approval Workflow"
      description="9-state editorial workstation (draft, ai_generated, pending_approval, approved, scheduled, publishing, published, failed, rejected) with preview controls."
      icon={ShieldCheck}
      accentColor="text-emerald-400"
    />
  );
}

export function ContentCalendarPlaceholder() {
  return (
    <BasePlaceholder
      title="6. Interactive Content Calendar"
      stageNumber={10}
      stageName="Marketing Calendar & History"
      description="Daily, Weekly, and Monthly views displaying the 09:00 AM and 09:00 PM IST slots with drag-and-drop rescheduling."
      icon={Calendar}
      accentColor="text-amber-400"
    />
  );
}

export function SocialAccountsPlaceholder() {
  return (
    <BasePlaceholder
      title="7. Social Media Platform Accounts"
      stageNumber={8}
      stageName="Social Account Integrations"
      description="Connect and authenticate official LinkedIn Company Pages, Facebook Pages, Instagram Professional Accounts, and Google Business Profiles with AES-256 token encryption."
      icon={Share2}
      accentColor="text-blue-400"
    />
  );
}

export function ScheduledPostsPlaceholder() {
  return (
    <BasePlaceholder
      title="8. Scheduled Posts Queue"
      stageNumber={9}
      stageName="Scheduler & Dispatcher"
      description="Automated publishing dispatcher running on a 5-minute cron loop in Asia/Kolkata time, with retry handling and duplicate prevention."
      icon={Clock}
      accentColor="text-rose-400"
    />
  );
}

export function PublishingHistoryPlaceholder() {
  return (
    <BasePlaceholder
      title="9. Publishing History & Execution Logs"
      stageNumber={10}
      stageName="Marketing Calendar & History"
      description="Immutable audit trail of all automated and manual publish executions with remote platform post IDs, response codes, and error traces."
      icon={Layers}
      accentColor="text-teal-400"
    />
  );
}

export function MarketingAnalyticsPlaceholder() {
  return (
    <BasePlaceholder
      title="10. Marketing Performance & GA4 Analytics"
      stageNumber={11}
      stageName="Marketing Analytics & UTM Tracking"
      description="Live platform analytics: impressions, reach, clicks, engagement rates, and Google Analytics 4 UTM conversion performance."
      icon={TrendingUp}
      accentColor="text-yellow-400"
    />
  );
}
