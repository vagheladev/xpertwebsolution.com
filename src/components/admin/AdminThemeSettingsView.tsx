"use client";

import React from "react";
import { Palette, RotateCcw, Save, Sparkles, Check, Type, Layout, Sidebar } from "lucide-react";

export interface AdminThemeConfig {
  presetId: string;
  headerBg: string;
  headerText: string;
  sidebarBg: string;
  sidebarText: string;
  fontColor: string;
  customFontEnabled: boolean;
  accentColor: string;
  mainBg: string;
}

export const DEFAULT_ADMIN_THEME: AdminThemeConfig = {
  presetId: "executive-light",
  headerBg: "#ffffff",
  headerText: "#0f172a",
  sidebarBg: "#ffffff",
  sidebarText: "#1e293b",
  fontColor: "#0f172a",
  customFontEnabled: false,
  accentColor: "#4f46e5",
  mainBg: "#f1f5f9",
};

export interface AdminThemePreset {
  id: string;
  name: string;
  badge: string;
  description: string;
  config: AdminThemeConfig;
}

export const PREMIUM_ADMIN_THEMES: AdminThemePreset[] = [
  {
    id: "executive-light",
    name: "Executive SaaS Light",
    badge: "Default",
    description: "Clean frosted white header & sidebar with indigo accents.",
    config: { ...DEFAULT_ADMIN_THEME },
  },
  {
    id: "midnight-royal",
    name: "Midnight Royal Navy",
    badge: "Premium",
    description: "Deep slate-navy header & sidebar with crisp light workspace.",
    config: {
      presetId: "midnight-royal",
      headerBg: "#0f172a",
      headerText: "#f8fafc",
      sidebarBg: "#1e293b",
      sidebarText: "#e2e8f0",
      fontColor: "#0f172a",
      customFontEnabled: true,
      accentColor: "#3b82f6",
      mainBg: "#f1f5f9",
    },
  },
  {
    id: "royal-indigo",
    name: "Royal Indigo Suite",
    badge: "Premium",
    description: "Rich indigo-violet navigation with soft lavender canvas.",
    config: {
      presetId: "royal-indigo",
      headerBg: "#1e1b4b",
      headerText: "#ffffff",
      sidebarBg: "#312e81",
      sidebarText: "#e0e7ff",
      fontColor: "#1e1b4b",
      customFontEnabled: true,
      accentColor: "#7c3aed",
      mainBg: "#f5f3ff",
    },
  },
  {
    id: "emerald-corporate",
    name: "Emerald Corporate",
    badge: "Premium",
    description: "Deep forest-emerald sidebar paired with bright ivory header.",
    config: {
      presetId: "emerald-corporate",
      headerBg: "#ffffff",
      headerText: "#064e3b",
      sidebarBg: "#064e3b",
      sidebarText: "#ecfdf5",
      fontColor: "#064e3b",
      customFontEnabled: true,
      accentColor: "#059669",
      mainBg: "#f0fdf4",
    },
  },
  {
    id: "obsidian-gold",
    name: "Obsidian & Gold",
    badge: "Luxury",
    description: "Charcoal-obsidian chrome with warm amber gold highlights.",
    config: {
      presetId: "obsidian-gold",
      headerBg: "#18181b",
      headerText: "#fef3c7",
      sidebarBg: "#27272a",
      sidebarText: "#f4f4f5",
      fontColor: "#18181b",
      customFontEnabled: true,
      accentColor: "#d97706",
      mainBg: "#fafaf9",
    },
  },
  {
    id: "oceanic-teal",
    name: "Oceanic Teal",
    badge: "Modern",
    description: "Coastal teal header & deep teal sidebar with crisp contrast.",
    config: {
      presetId: "oceanic-teal",
      headerBg: "#0f766e",
      headerText: "#ffffff",
      sidebarBg: "#134e4a",
      sidebarText: "#ccfbf1",
      fontColor: "#0f172a",
      customFontEnabled: true,
      accentColor: "#0d9488",
      mainBg: "#f0fdfa",
    },
  },
];

export function isDarkHexColor(hex: string): boolean {
  const clean = (hex || "").trim().replace("#", "");
  if (clean.length !== 3 && clean.length !== 6) return false;
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (isNaN(r) || isNaN(g) || isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

interface AdminThemeSettingsViewProps {
  theme: AdminThemeConfig;
  onChange: (next: AdminThemeConfig) => void;
  onSave: (themeToSave: AdminThemeConfig) => Promise<void>;
  onReset: () => Promise<void>;
  saving: boolean;
}

interface ColorPickerFieldProps {
  label: string;
  hint: string;
  value: string;
  onChange: (val: string) => void;
}

function ColorPickerField({ label, hint, value, onChange }: ColorPickerFieldProps) {
  return (
    <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col gap-2">
      <div>
        <div className="text-xs font-extrabold text-slate-900">{label}</div>
        <div className="text-[11px] text-slate-500">{hint}</div>
      </div>
      <div className="flex items-center gap-2.5 mt-1">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#0f172a"}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-9 rounded-xl border border-slate-300 cursor-pointer p-0.5 bg-white shrink-0"
          title={label}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#ffffff"
          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono bg-white text-slate-900"
        />
      </div>
    </div>
  );
}

export function AdminThemeSettingsView({
  theme,
  onChange,
  onSave,
  onReset,
  saving,
}: AdminThemeSettingsViewProps) {
  const updateField = <K extends keyof AdminThemeConfig>(key: K, val: AdminThemeConfig[K]) => {
    onChange({
      ...theme,
      presetId: "custom",
      [key]: val,
    });
  };

  return (
    <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-600" />
            <span>Admin Theme &amp; Color Studio</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Choose a curated Premium Theme or customize Header, Left Sidebar, and All Fonts colors. Changes preview live immediately.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={onReset}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave(theme)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Saving..." : "Save Theme"}</span>
          </button>
        </div>
      </div>

      {/* Premium Theme Presets */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
          <Sparkles className="w-4 h-4 text-indigo-600" />
          <span>Premium Admin Themes</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PREMIUM_ADMIN_THEMES.map((preset) => {
            const isSelected = theme.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange({ ...preset.config })}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer relative group ${
                  isSelected
                    ? "border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/40 shadow-sm"
                    : "border-slate-200 hover:border-indigo-300 bg-white hover:shadow-xs"
                }`}
              >
                {/* Mini Layout Preview */}
                <div className="w-full h-16 rounded-xl overflow-hidden border border-slate-200/80 mb-3 flex flex-col shadow-2xs">
                  <div
                    className="h-4 px-2 flex items-center justify-between border-b border-black/10"
                    style={{ backgroundColor: preset.config.headerBg, color: preset.config.headerText }}
                  >
                    <span className="text-[8px] font-bold tracking-tight">Xpert Admin</span>
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: preset.config.accentColor }}
                    />
                  </div>
                  <div className="flex-1 flex">
                    <div
                      className="w-10 p-1 space-y-1 border-r border-black/10"
                      style={{ backgroundColor: preset.config.sidebarBg }}
                    >
                      <div
                        className="h-1.5 rounded-full w-full"
                        style={{ backgroundColor: preset.config.accentColor }}
                      />
                      <div
                        className="h-1 rounded-full w-3/4 opacity-50"
                        style={{ backgroundColor: preset.config.sidebarText }}
                      />
                      <div
                        className="h-1 rounded-full w-4/5 opacity-40"
                        style={{ backgroundColor: preset.config.sidebarText }}
                      />
                    </div>
                    <div
                      className="flex-1 p-1.5 flex flex-col justify-center gap-1"
                      style={{ backgroundColor: preset.config.mainBg }}
                    >
                      <div
                        className="h-1.5 w-12 rounded-full opacity-80"
                        style={{ backgroundColor: preset.config.fontColor }}
                      />
                      <div className="h-3 rounded bg-white border border-slate-200/80" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{preset.name}</span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isSelected
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-2.5 h-2.5" /> Active
                      </span>
                    ) : (
                      preset.badge
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Color Pickers */}
      <div className="space-y-4 pt-2 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-700">
            <Layout className="w-4 h-4 text-indigo-600" />
            <span>Custom Header, Sidebar &amp; All Fonts Colors</span>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              checked={theme.customFontEnabled}
              onChange={(e) => updateField("customFontEnabled", e.target.checked)}
              className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <Type className="w-3.5 h-3.5 text-indigo-600" />
            <span>Apply Custom Global Font Color</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <ColorPickerField
            label="Header Background Color"
            hint="Top navigation bar background"
            value={theme.headerBg}
            onChange={(val) => updateField("headerBg", val)}
          />
          <ColorPickerField
            label="Header Font Color"
            hint="Top bar text & icon color"
            value={theme.headerText}
            onChange={(val) => updateField("headerText", val)}
          />
          <ColorPickerField
            label="Left Sidebar Background"
            hint="Left menu panel background"
            value={theme.sidebarBg}
            onChange={(val) => updateField("sidebarBg", val)}
          />
          <ColorPickerField
            label="Left Sidebar Font Color"
            hint="Sidebar menu labels & icons"
            value={theme.sidebarText}
            onChange={(val) => updateField("sidebarText", val)}
          />
          <ColorPickerField
            label="All Fonts Color (Global)"
            hint="Main dashboard & table text color"
            value={theme.fontColor}
            onChange={(val) =>
              onChange({
                ...theme,
                presetId: "custom",
                fontColor: val,
                customFontEnabled: true,
              })
            }
          />
          <ColorPickerField
            label="Accent & Active Color"
            hint="Active menu pill & primary buttons"
            value={theme.accentColor}
            onChange={(val) => updateField("accentColor", val)}
          />
          <ColorPickerField
            label="Workspace Background"
            hint="Main center area canvas color"
            value={theme.mainBg}
            onChange={(val) => updateField("mainBg", val)}
          />
        </div>
      </div>
    </div>
  );
}
