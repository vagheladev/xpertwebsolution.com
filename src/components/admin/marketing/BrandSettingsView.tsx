"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Globe,
  Phone,
  Mail,
  Palette,
  Type,
  Link2,
  ShieldCheck,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Image as ImageIcon,
  Sliders,
} from "lucide-react";
import { MarketingSettings } from "@/types/marketing";

interface BrandSettingsViewProps {
  actorName?: string;
}

export function BrandSettingsView({ actorName }: BrandSettingsViewProps) {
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
        setErrorMessage(data.error || "Failed to load brand settings");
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
        <span className="text-sm font-medium text-slate-400">Loading brand identity settings...</span>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
        {errorMessage || "Unable to load settings"}
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-400" />
            <span>Centralized Company Brand Settings</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Global identity parameters applied automatically across all AI generated copy, graphics, and social watermarks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {saveSuccess && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settings Saved</span>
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
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold text-xs shadow-lg shadow-blue-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Brand Settings</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Core Identity & Contact Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: Official Corporate Profile */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Corporate Identity & Verified Contact</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Company Legal Name</label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.company_name}
                    onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-medium"
                    placeholder="XPERT WEB SOLUTION"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Official Website URL</label>
                <div className="relative">
                  <input
                    type="url"
                    value={settings.website_url}
                    onChange={(e) => setSettings({ ...settings, website_url: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                    placeholder="https://xpertwebsolution.com/"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Verified Contact Phone (IST)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={settings.contact_phone}
                    onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                    placeholder="+91 8488899089"
                    required
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Rendered on image footers and call-to-actions.</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Official Support Email</label>
                <div className="relative">
                  <input
                    type="email"
                    value={settings.contact_email}
                    onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                    placeholder="dev@xpertwebsolution.com"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Default Call-To-Action (CTA)</label>
              <input
                type="text"
                value={settings.default_cta}
                onChange={(e) => setSettings({ ...settings, default_cta: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-medium"
                placeholder="Get in Touch with our AI Engineering Experts"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Destination CTA URL</label>
              <input
                type="url"
                value={settings.cta_url}
                onChange={(e) => setSettings({ ...settings, cta_url: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                placeholder="https://xpertwebsolution.com/contact"
                required
              />
            </div>
          </div>

          {/* Card 2: Visual Styling & Watermark Engine */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Palette className="w-4 h-4" />
              <span>Colors, Typography & Visual Overlay</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Primary Background Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="w-9 h-9 rounded-lg bg-transparent border border-slate-800 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="flex-1 px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Brand Accent Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.accent_color}
                    onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                    className="w-9 h-9 rounded-lg bg-transparent border border-slate-800 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={settings.accent_color}
                    onChange={(e) => setSettings({ ...settings, accent_color: e.target.value })}
                    className="flex-1 px-3 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Typography Preference</label>
                <select
                  value={settings.font_family}
                  onChange={(e) => setSettings({ ...settings, font_family: e.target.value })}
                  className="w-full px-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500"
                >
                  <option value="Inter, sans-serif">Inter (Modern Clean)</option>
                  <option value="Poppins, sans-serif">Poppins (Geometric Rounded)</option>
                  <option value="Roboto, sans-serif">Roboto (Neutral Technical)</option>
                  <option value="Montserrat, sans-serif">Montserrat (Bold Editorial)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Watermark Positioning</label>
                <select
                  value={settings.watermark_position}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      watermark_position: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500"
                >
                  <option value="bottom-right">Bottom-Right Corner</option>
                  <option value="bottom-left">Bottom-Left Corner</option>
                  <option value="top-right">Top-Right Corner</option>
                  <option value="top-left">Top-Left Corner</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Watermark Opacity: {Math.round(settings.watermark_opacity * 100)}%
                </label>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={settings.watermark_opacity}
                  onChange={(e) => setSettings({ ...settings, watermark_opacity: parseFloat(e.target.value) })}
                  className="w-full accent-blue-500 cursor-pointer mt-2"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Image Ratio</label>
                <select
                  value={settings.preferred_image_ratio}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      preferred_image_ratio: e.target.value as any,
                    })
                  }
                  className="w-full px-3 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500"
                >
                  <option value="both">Both (1:1 Square & 16:9 Landscape)</option>
                  <option value="square">1:1 Square (1080x1080)</option>
                  <option value="landscape">16:9 Landscape (1200x675)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 3: Social Profile Links */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              <span>Official Social Media Channel URLs</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">LinkedIn Company Page</label>
                <input
                  type="url"
                  value={settings.social_linkedin || ""}
                  onChange={(e) => setSettings({ ...settings, social_linkedin: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                  placeholder="https://www.linkedin.com/company/xpertwebsolution"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Facebook Business Page</label>
                <input
                  type="url"
                  value={settings.social_facebook || ""}
                  onChange={(e) => setSettings({ ...settings, social_facebook: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                  placeholder="https://www.facebook.com/xpertwebsolution"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Instagram Professional Profile</label>
                <input
                  type="url"
                  value={settings.social_instagram || ""}
                  onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                  placeholder="https://www.instagram.com/xpertwebsolution"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Google Business Profile URL</label>
                <input
                  type="url"
                  value={settings.social_gmb || ""}
                  onChange={(e) => setSettings({ ...settings, social_gmb: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-sky-500 font-mono"
                  placeholder="https://business.google.com/..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Visual Watermark Card Preview */}
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 sticky top-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400 flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              <span>Live Post Watermark Preview</span>
            </h3>

            {/* Mock Graphic Visualizer */}
            <div
              className="relative aspect-square w-full rounded-xl overflow-hidden border border-white/10 shadow-2xl flex flex-col justify-between p-4"
              style={{
                backgroundColor: settings.primary_color,
                fontFamily: settings.font_family,
              }}
            >
              {/* Background gradient effect */}
              <div
                className="absolute inset-0 opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-500/30 via-transparent to-transparent pointer-events-none"
              />

              {/* Watermark position demo */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-md bg-white/10 backdrop-blur-md text-[10px] font-bold text-sky-300 uppercase tracking-widest border border-white/10">
                  AI Marketing Visual
                </span>
                {settings.watermark_position.startsWith("top") && (
                  <div
                    className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10"
                    style={{ opacity: settings.watermark_opacity }}
                  >
                    <img src={settings.logo_url} alt="Logo" className="h-4 w-auto object-contain" />
                  </div>
                )}
              </div>

              {/* Mock content text */}
              <div className="relative z-10 space-y-2 text-center my-auto">
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: settings.accent_color }}>
                  Automated Tech Leadership
                </span>
                <h4 className="text-base font-extrabold text-black leading-tight">
                  Next-Gen Agentic AI for Enterprise Scale
                </h4>
                <p className="text-[10px] text-slate-300 max-w-[200px] mx-auto leading-relaxed">
                  Transforming operational efficiency with autonomous multi-agent pipelines.
                </p>
              </div>

              {/* Footer overlay */}
              <div className="relative z-10 flex items-end justify-between pt-3 border-t border-white/10">
                <div className="text-left">
                  <p className="text-[10px] font-bold text-black tracking-wide">{settings.company_name}</p>
                  <p className="text-[9px] text-slate-300 font-mono">{settings.contact_phone}</p>
                </div>

                {settings.watermark_position.startsWith("bottom") && (
                  <div
                    className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10"
                    style={{ opacity: settings.watermark_opacity }}
                  >
                    <img src={settings.logo_url} alt="Logo" className="h-4 w-auto object-contain" />
                  </div>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 space-y-1.5">
              <div className="flex items-center justify-between text-slate-300 font-medium">
                <span>Watermark Protection:</span>
                <span className={settings.watermark_enabled ? "text-emerald-400" : "text-rose-400"}>
                  {settings.watermark_enabled ? "Active" : "Disabled"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Exact Phone Verification:</span>
                <span className="font-mono text-black">{settings.contact_phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Output Dimension:</span>
                <span className="text-sky-400 font-semibold">{settings.preferred_image_ratio}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
