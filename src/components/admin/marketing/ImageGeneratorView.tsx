"use client";

import React, { useState, useEffect } from "react";
import {
  Image as ImageIcon,
  Sparkles,
  Maximize2,
  CheckCircle2,
  Trash2,
  Download,
  Loader2,
  RefreshCw,
  Sliders,
  Layers,
  Palette,
  Eye,
  Check,
  ShieldCheck,
} from "lucide-react";
import { MarketingImage, MarketingContent, ImageAspectRatio } from "@/types/marketing";

interface ImageGeneratorViewProps {
  actorName?: string;
  onSelectImageForScheduling?: (image: MarketingImage) => void;
}

export function ImageGeneratorView({ actorName, onSelectImageForScheduling }: ImageGeneratorViewProps) {
  const [images, setImages] = useState<MarketingImage[]>([]);
  const [contents, setContents] = useState<MarketingContent[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Form parameters
  const [selectedContentId, setSelectedContentId] = useState<string>("");
  const [customTitle, setCustomTitle] = useState<string>("");
  const [categoryTag, setCategoryTag] = useState<string>("AGENTIC AI");
  const [aspectRatio, setAspectRatio] = useState<ImageAspectRatio | "both">("both");
  const [themeStyle, setThemeStyle] = useState<"cyber_neural" | "aurora_tech">("cyber_neural");

  // Preview Modal
  const [previewImage, setPreviewImage] = useState<MarketingImage | null>(null);

  useEffect(() => {
    fetchImages();
    fetchRecentContents();
  }, []);

  const fetchImages = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/marketing/images");
      const data = await res.json();
      if (data.success && data.images) {
        setImages(data.images);
      }
    } catch (err) {
      console.error("Failed to load images:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentContents = async () => {
    try {
      const res = await fetch("/api/marketing/content?limit=20");
      const data = await res.json();
      if (data.success && data.content) {
        setContents(data.content);
      }
    } catch (err) {
      console.error("Failed to load contents:", err);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);

    try {
      const selectedContent = contents.find((c) => String(c.id) === selectedContentId);
      const titleToUse = selectedContent?.main_heading || customTitle || "Next-Gen Enterprise AI Engineering";

      const res = await fetch("/api/marketing/images/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({
          contentId: selectedContentId ? parseInt(selectedContentId, 10) : undefined,
          title: titleToUse,
          category: categoryTag,
          aspectRatio,
          themeStyle,
        }),
      });

      const data = await res.json();
      if (data.success) {
        await fetchImages();
      }
    } catch (err) {
      console.error("Image generation error:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleApproval = async (id: number, currentApproved: boolean) => {
    try {
      const res = await fetch("/api/marketing/images", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-actor-name": actorName || "Admin",
        },
        body: JSON.stringify({ id, is_approved: !currentApproved }),
      });
      const data = await res.json();
      if (data.success) {
        setImages((prev) =>
          prev.map((img) => (img.id === id ? { ...img, is_approved: !currentApproved } : img))
        );
      }
    } catch (err) {
      console.error("Approval error:", err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this marketing graphic?")) return;
    try {
      const res = await fetch(`/api/marketing/images?id=${id}`, {
        method: "DELETE",
        headers: {
          "x-actor-name": actorName || "Admin",
        },
      });
      const data = await res.json();
      if (data.success) {
        setImages((prev) => prev.filter((img) => img.id !== id));
      }
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-base font-bold text-black flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-purple-400" />
            <span>AI Branded Image Generator & Watermark Compositor</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Zero-distortion visual composition: High-DPI 1:1 and 16:9 graphics layered with the official logo, verified contact phone (+91 8488899089), and website URL.
          </p>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Total Generated: <span className="font-bold text-black">{images.length}</span> Assets
        </div>
      </div>

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span>Visual Compositor Parameters</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Select Marketing Content Copy (or enter custom title below)
            </label>
            <select
              value={selectedContentId}
              onChange={(e) => {
                setSelectedContentId(e.target.value);
                if (e.target.value) setCustomTitle("");
              }}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-purple-500 truncate"
            >
              <option value="">-- Choose from Generated Copy (or custom headline below) --</option>
              {contents.map((c) => (
                <option key={c.id} value={c.id}>
                  #{c.id} [{c.content_type.toUpperCase()}] {c.main_heading}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Category Badge Text</label>
            <input
              type="text"
              value={categoryTag}
              onChange={(e) => setCategoryTag(e.target.value.toUpperCase())}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-purple-500 uppercase font-mono"
              placeholder="AGENTIC AI"
              required
            />
          </div>
        </div>

        {!selectedContentId && (
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Custom Graphic Headline</label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-purple-500"
              placeholder="e.g. Autonomous Multi-Agent Workflows for Enterprise Banking"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Aspect Ratio Dimensions</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as any)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-purple-500"
            >
              <option value="both">Both (1080x1080 Square & 1200x630 Landscape)</option>
              <option value="1:1">1:1 Square (1080x1080) — Instagram & Carousel Feed</option>
              <option value="16:9">16:9 Landscape (1200x630) — LinkedIn & Facebook Share</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Thematic Style Preset</label>
            <select
              value={themeStyle}
              onChange={(e) => setThemeStyle(e.target.value as any)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-black focus:outline-none focus:border-purple-500"
            >
              <option value="cyber_neural">Cyber Neural (Deep Indigo & Sky Cyan)</option>
              <option value="aurora_tech">Aurora Tech (Purple to Blue Spectrum)</option>
            </select>
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-mono">
            Zero-Distortion Guarantee: Brand Logo, Phone (+91 8488899089), and URL rendered in high-DPI vector.
          </span>

          <button
            type="submit"
            disabled={generating || (!selectedContentId && !customTitle)}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-black font-bold text-xs shadow-lg shadow-purple-600/30 transition-all cursor-pointer disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Generate Branded Graphics</span>
          </button>
        </div>
      </form>

      {/* Visual Asset Gallery */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
          <Layers className="w-4 h-4 text-purple-400" />
          <span>Marketing Graphics Library</span>
        </h3>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 space-y-3 bg-slate-900/40 rounded-2xl border border-slate-800">
            <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
            <span className="text-sm font-medium text-slate-400">Loading visual assets...</span>
          </div>
        ) : images.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center space-y-3">
            <ImageIcon className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-300">No marketing graphics generated yet.</p>
            <p className="text-xs text-slate-500">
              Use the compositor above to generate 1080x1080 or 1200x630 assets.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {images.map((img) => (
              <div
                key={img.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 space-y-3 flex flex-col justify-between shadow-xl transition-all group"
              >
                <div className="space-y-3">
                  {/* Thumbnail / SVG Frame */}
                  <div
                    onClick={() => setPreviewImage(img)}
                    className="relative w-full aspect-video rounded-xl bg-slate-950 border border-slate-800 overflow-hidden cursor-pointer group-hover:border-purple-500/50 transition-all flex items-center justify-center"
                  >
                    <img
                      src={img.file_path}
                      alt={img.title}
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 backdrop-blur-md text-black text-xs font-bold">
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Full Size</span>
                      </span>
                    </div>
                  </div>

                  {/* Badges & Meta */}
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 text-[10px] font-bold uppercase tracking-wider font-mono">
                      {img.aspect_ratio} ({img.width}x{img.height})
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        img.is_approved
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
                      }`}
                    >
                      {img.is_approved ? "Approved" : "Draft"}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-black line-clamp-2 leading-tight">{img.title}</h4>
                    <p className="text-[10px] text-slate-500 mt-1 font-mono truncate">{img.file_path}</p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleToggleApproval(img.id, img.is_approved)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      img.is_approved
                        ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                        : "bg-slate-800 hover:bg-emerald-500/10 text-slate-300 hover:text-emerald-400 border border-slate-700"
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{img.is_approved ? "Approved" : "Approve"}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <a
                      href={img.file_path}
                      download
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Download Image"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleDelete(img.id)}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="Delete Image"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Full Resolution Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in">
          <div className="relative max-w-4xl w-full bg-[#070C1E] border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-black">{previewImage.title}</h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  {previewImage.width}x{previewImage.height} | {previewImage.mime_type} | Exact Vector Watermark Verified
                </p>
              </div>
              <button
                onClick={() => setPreviewImage(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 text-slate-400 hover:text-black flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl overflow-hidden bg-black border border-slate-800 flex items-center justify-center p-2">
              <img
                src={previewImage.file_path}
                alt={previewImage.title}
                className="max-h-[60vh] w-auto object-contain rounded-lg shadow-2xl"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Logo &amp; Contact Info Guaranteed Sharp</span>
              </span>

              <a
                href={previewImage.file_path}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-black text-xs font-bold shadow-lg shadow-purple-600/30 transition-all"
              >
                <Download className="w-4 h-4" />
                <span>Download SVG / Asset</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
