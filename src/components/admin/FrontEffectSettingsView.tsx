"use client";

import React, { useEffect, useState } from "react";
import {
  Sparkles,
  MousePointerClick,
  Network,
  Zap,
  Power,
  Palette,
  Sliders,
  Check,
  Loader2,
  Eye,
} from "lucide-react";
import {
  DEFAULT_FRONT_EFFECT_CONFIG,
  FRONT_EFFECT_THEME_PALETTES,
  parseFrontEffectFromSettings,
  type FrontEffectConfig,
  type FrontEffectIntensity,
  type FrontEffectTheme,
} from "@/lib/front-effect-config";
import { AiInteractiveCanvas } from "@/components/ui/AiBackground";

interface FrontEffectSettingsViewProps {
  actorId?: number | string | null;
  actorName?: string | null;
  onNotify?: (msg: string) => void;
}

export function FrontEffectSettingsView({
  actorId,
  actorName,
  onNotify,
}: FrontEffectSettingsViewProps) {
  const [config, setConfig] = useState<FrontEffectConfig>(
    DEFAULT_FRONT_EFFECT_CONFIG
  );
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          setConfig(parseFrontEffectFromSettings(data.settings));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const broadcastAndCache = (next: FrontEffectConfig) => {
    try {
      localStorage.setItem("xws_front_effect_config", JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("xws-front-effect-updated", { detail: next })
      );
    }
  };

  const handleSave = async (nextConfig?: FrontEffectConfig) => {
    const target = nextConfig || config;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_settings",
          settings: {
            front_effect_enabled: String(target.enabled),
            front_effect_mouse_enabled: String(target.mouseEnabled),
            front_effect_neural_net: String(target.neuralNetEnabled),
            front_effect_matrix_streams: String(target.matrixStreamsEnabled),
            front_effect_intensity: target.intensity,
            front_effect_theme: target.theme,
          },
          actorId,
          actorName: actorName || "Admin",
        }),
      });
      const data = await res.json();
      broadcastAndCache(target);
      if (data.success) {
        onNotify?.(
          `Front Effect updated (${target.enabled ? "ON" : "OFF"}, Mouse FX ${
            target.mouseEnabled ? "ON" : "OFF"
          })!`
        );
      } else {
        onNotify?.(data.error || "Failed to save Front Effect settings");
      }
    } catch (err: any) {
      broadcastAndCache(target);
      onNotify?.(err?.message || "Failed to save Front Effect settings");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleMaster = () => {
    const next = { ...config, enabled: !config.enabled };
    setConfig(next);
    handleSave(next);
  };

  return (
    <div className="space-y-6 max-w-6xl pb-16">
      {/* Header Banner with Master ON / OFF Button */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border border-blue-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-violet-700 font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Settings &rarr; Front Effect</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            Front Website AI Background & Mouse Effect Controller
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Turn the live AI neural network, synaptic pulses, quantum data streams, and interactive mouse cursor FX ON or OFF across the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Master ON / OFF Button */}
          <button
            type="button"
            onClick={handleQuickToggleMaster}
            disabled={saving || loading}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-md transition-all cursor-pointer ${
              config.enabled
                ? "bg-emerald-600 hover:bg-emerald-700 text-black shadow-emerald-600/25"
                : "bg-rose-600 hover:bg-rose-700 text-black shadow-rose-600/25"
            }`}
          >
            <Power className="w-4 h-4" />
            <span>Front Effect: {config.enabled ? "ON" : "OFF"}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving || loading}
            className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold flex items-center gap-2 shadow-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Check className="w-4 h-4" />
            )}
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Live Interactive Preview Box */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-600" />
              <span>Live Interactive Preview (Move Mouse & Click Inside)</span>
            </h3>
            <p className="text-[11px] text-slate-500">
              Test mouse spotlight aura, magnetic neural filaments, particle trails, and click shockwave pulses in real time.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold border ${
              config.enabled
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-slate-100 text-slate-600 border-slate-300"
            }`}
          >
            {config.enabled ? "ACTIVE ENGINE" : "DISABLED (STATIC DARK BG)"}
          </span>
        </div>

        <div className="relative h-64 sm:h-72 w-full rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
          <AiInteractiveCanvas config={config} contained />
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-center p-6 z-20">
            <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-sky-300 text-[10px] font-mono uppercase tracking-wider mb-2">
              XPERT WEB SOLUTION &bull; AI FRONT EFFECT
            </span>
            <div className="text-xl sm:text-2xl font-extrabold text-black drop-shadow">
              {config.enabled
                ? "Move Cursor & Click to Trigger Neural Ripples"
                : "Front Effect Turned OFF — Clean Static Background"}
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-md">
              Intensity: <span className="font-mono text-cyan-300">{config.intensity}</span> &bull; Mouse FX:{" "}
              <span className="font-mono text-cyan-300">
                {config.enabled && config.mouseEnabled ? "ON" : "OFF"}
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Feature ON / OFF Toggles */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span>Effect Module Controls</span>
            </h3>
            <p className="text-xs text-slate-500">
              Enable or disable individual AI background layers and interactive mouse behaviors.
            </p>
          </div>

          {/* Toggle 1: Master */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Power className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Master Front Effect (AI Background)
                </div>
                <div className="text-[11px] text-slate-500">
                  Turns all animated AI background layers and cursor effects ON or OFF.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConfig((c) => ({ ...c, enabled: !c.enabled }))}
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                config.enabled
                  ? "bg-emerald-600 text-black"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {config.enabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* Toggle 2: Mouse Effect */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                <MousePointerClick className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Interactive Mouse Effect
                </div>
                <div className="text-[11px] text-slate-500">
                  Cursor cyber spotlight, magnetic node attraction, glowing trail & click shockwaves.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfig((c) => ({ ...c, mouseEnabled: !c.mouseEnabled }))
              }
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                config.mouseEnabled
                  ? "bg-blue-600 text-black"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {config.mouseEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* Toggle 3: Neural Constellation + Synaptic Pulses */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                <Network className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  AI Neural Constellation & Synaptic Pulses
                </div>
                <div className="text-[11px] text-slate-500">
                  Connected orbital hub nodes with live glowing signal packets traveling across links.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfig((c) => ({ ...c, neuralNetEnabled: !c.neuralNetEnabled }))
              }
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                config.neuralNetEnabled
                  ? "bg-violet-600 text-black"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {config.neuralNetEnabled ? "ON" : "OFF"}
            </button>
          </div>

          {/* Toggle 4: AI Data Streams & Scanner */}
          <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  AI Data Streams & Quantum Scanner Wave
                </div>
                <div className="text-[11px] text-slate-500">
                  Luminous falling AI token streams (`01`, `AI`, `λ`, `◈`) and horizon scan pulse.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                setConfig((c) => ({
                  ...c,
                  matrixStreamsEnabled: !c.matrixStreamsEnabled,
                }))
              }
              className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                config.matrixStreamsEnabled
                  ? "bg-cyan-600 text-black"
                  : "bg-slate-200 text-slate-700"
              }`}
            >
              {config.matrixStreamsEnabled ? "ON" : "OFF"}
            </button>
          </div>
        </div>

        {/* Right: Intensity & AI Color Theme */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Palette className="w-4 h-4 text-violet-600" />
              <span>Visual Intensity & AI Color Theme</span>
            </h3>
            <p className="text-xs text-slate-500">
              Tune animation energy and color spectrum to match your brand aesthetic.
            </p>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              Activity Intensity Level
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: "subtle", label: "Subtle", desc: "Minimal CPU, soft glow" },
                  { id: "balanced", label: "Balanced", desc: "Smooth everyday motion" },
                  {
                    id: "super_active",
                    label: "Super Active",
                    desc: "High-energy AI & FX",
                  },
                ] as Array<{ id: FrontEffectIntensity; label: string; desc: string }>
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setConfig((c) => ({ ...c, intensity: lvl.id }))}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    config.intensity === lvl.id
                      ? "border-blue-600 bg-blue-50 ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">
                    {lvl.label}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">{lvl.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              AI Effect Color Theme
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(
                Object.keys(FRONT_EFFECT_THEME_PALETTES) as FrontEffectTheme[]
              ).map((themeKey) => {
                const pal = FRONT_EFFECT_THEME_PALETTES[themeKey];
                const active = config.theme === themeKey;
                return (
                  <button
                    key={themeKey}
                    type="button"
                    onClick={() => setConfig((c) => ({ ...c, theme: themeKey }))}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                      active
                        ? "border-violet-600 bg-violet-50 ring-2 ring-violet-500/20"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-xl shrink-0 shadow-inner border border-white/50"
                      style={{
                        background: `linear-gradient(135deg, rgb(${pal.primaryRgb}), rgb(${pal.accentRgb}))`,
                      }}
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {pal.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        {themeKey}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => handleSave()}
              disabled={saving || loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-black text-xs font-bold shadow-md flex items-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>Apply & Save Front Effect</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
