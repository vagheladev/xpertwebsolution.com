"use client";

import React, { useState, useEffect } from "react";
import {
  Sliders,
  Clock,
  Cpu,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  Zap,
  BarChart,
  RefreshCw,
} from "lucide-react";
import { MarketingSettings } from "@/types/marketing";

interface AutomationSettingsViewProps {
  actorName?: string;
}

export function AutomationSettingsView({ actorName }: AutomationSettingsViewProps) {
  const [settings, setSettings] = useState<MarketingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/marketing/settings");
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
      } else {
        setErrorMessage(data.error || "Failed to load automation settings");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/marketing/settings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        setErrorMessage(data.error || "Failed to save settings");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Network error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-3 bg-slate-900/40 rounded-2xl border border-slate-800">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="text-sm font-medium text-slate-400">Loading automation schedule settings...</span>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
        {errorMessage || "Unable to load automation configuration"}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-400" />
            <span>Daily Schedule & AI Automation Parameters</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure dual publishing time slots, Asia/Kolkata timezone standard, approval gates, and monthly quotas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Schedule Updated</span>
            </span>
          )}
          {errorMessage && (
            <span className="flex items-center gap-1.5 text-xs text-rose-400 font-semibold bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMessage}</span>
            </span>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-black font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Automation Settings</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Dual-Slot Publishing Engine */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Dual Daily Publishing Slots (Asia/Kolkata)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Morning Slot (India Time)
              </label>
              <input
                type="time"
                value={settings.morning_slot_time}
                onChange={(e) => setSettings({ ...settings, morning_slot_time: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-mono"
                required
              />
              <p className="text-[10px] text-slate-500 mt-1">Default: 09:00 AM IST (Focus: AI & Tech Insights)</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Evening Slot (India Time)
              </label>
              <input
                type="time"
                value={settings.evening_slot_time}
                onChange={(e) => setSettings({ ...settings, evening_slot_time: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-mono"
                required
              />
              <p className="text-[10px] text-slate-500 mt-1">Default: 09:00 PM IST (Focus: Product Showcase & ERP)</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">System Timezone</label>
            <input
              type="text"
              value={settings.timezone}
              disabled
              className="w-full px-3.5 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-xs text-slate-400 font-mono"
            />
            <p className="text-[10px] text-slate-500 mt-1">Fixed standard: Asia/Kolkata (UTC+5:30).</p>
          </div>

          <div className="pt-2 border-t border-slate-800/80 space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div>
                <p className="text-xs font-bold text-black">Daily Automatic AI Generation</p>
                <p className="text-[10px] text-slate-400">Generate 2 draft posts each day automatically.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.auto_generate_daily}
                onChange={(e) => setSettings({ ...settings, auto_generate_daily: e.target.checked })}
                className="w-4 h-4 accent-indigo-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800/80">
              <div>
                <p className="text-xs font-bold text-black">Mandatory Admin Approval Gate</p>
                <p className="text-[10px] text-slate-400">Never publish without explicit admin approval.</p>
              </div>
              <input
                type="checkbox"
                checked={settings.require_approval}
                onChange={(e) => setSettings({ ...settings, require_approval: e.target.checked })}
                className="w-4 h-4 accent-indigo-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Card 2: AI Engine & Quota Limits */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            <span>AI Model & Generation Governance</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">AI Engine Provider</label>
              <select
                value={settings.ai_provider}
                onChange={(e) => setSettings({ ...settings, ai_provider: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500"
              >
                <option value="builtin">Builtin Enterprise Synthesizer</option>
                <option value="openai">OpenAI (Direct API)</option>
                <option value="anthropic">Anthropic Claude (Direct API)</option>
                <option value="gemini">Google Gemini 1.5 Pro</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Foundation Model</label>
              <input
                type="text"
                value={settings.ai_model}
                onChange={(e) => setSettings({ ...settings, ai_model: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-mono"
                placeholder="gpt-4o"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Monthly Generation Safety Limit (Posts)
            </label>
            <input
              type="number"
              min="10"
              max="500"
              value={settings.monthly_generation_limit}
              onChange={(e) => setSettings({ ...settings, monthly_generation_limit: parseInt(e.target.value) || 120 })}
              className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-indigo-500 font-mono"
              required
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Two daily slots requires 60-62 generations/month. Set to 120 for revisions & retries.
            </p>
          </div>

          {/* Usage Meter */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-300">Current Month Usage:</span>
              <span className="font-mono font-bold text-sky-400">
                {settings.generations_used_this_month} / {settings.monthly_generation_limit} Posts
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((settings.generations_used_this_month / settings.monthly_generation_limit) * 100)
                  )}%`,
                }}
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Meter resets automatically on the 1st of every month at 00:00 IST.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
