"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Download,
  Calendar,
  User,
  Tag,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  Eye,
} from "lucide-react";
import { ProjectFile, formatBytes } from "@/types/project-files";

interface LightboxModalProps {
  files: ProjectFile[];
  initialIndex: number;
  isOpen: boolean;
  onClose: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  files,
  initialIndex,
  isOpen,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    setCurrentIndex(initialIndex);
    setIsZoomed(false);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, currentIndex, files.length]);

  if (!isOpen || files.length === 0) return null;

  const currentFile = files[currentIndex] || files[0];

  const handlePrev = () => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : files.length - 1));
  };

  const handleNext = () => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev < files.length - 1 ? prev + 1 : 0));
  };

  const downloadUrl = `/api/projects/files/${currentFile.id}/download`;
  const previewUrl = `/api/projects/files/${currentFile.id}/download?preview=1`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-2 md:p-6 animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-3 text-black">
          <span className="font-semibold text-sm md:text-base text-slate-100 truncate max-w-xs md:max-w-md">
            {currentFile.title || currentFile.original_name}
          </span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
            {currentIndex + 1} / {files.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsZoomed(!isZoomed)}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-black transition-colors"
            title="Toggle zoom"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <a
            href={downloadUrl}
            download={currentFile.original_name}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black text-xs font-medium shadow-lg shadow-blue-500/20 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download</span>
          </a>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-red-500/80 text-slate-300 hover:text-black transition-colors"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation Arrows */}
      {files.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute left-2 md:left-6 z-40 p-2.5 rounded-full bg-slate-900/80 border border-slate-700/60 text-slate-200 hover:text-black hover:bg-blue-600 hover:border-blue-500 shadow-xl transition-all"
            title="Previous (Left Arrow)"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute right-2 md:right-6 z-40 p-2.5 rounded-full bg-slate-900/80 border border-slate-700/60 text-slate-200 hover:text-black hover:bg-blue-600 hover:border-blue-500 shadow-xl transition-all"
            title="Next (Right Arrow)"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Image Preview Container */}
      <div className="relative w-full h-full flex items-center justify-center p-4 pt-14 pb-24 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewUrl}
          alt={currentFile.title || currentFile.original_name}
          className={`max-h-full max-w-full object-contain rounded-lg transition-transform duration-200 select-none ${
            isZoomed ? "scale-150 cursor-zoom-out" : "cursor-zoom-in shadow-2xl"
          }`}
          onClick={() => setIsZoomed(!isZoomed)}
        />
      </div>

      {/* Bottom Metadata Bar */}
      <div className="absolute bottom-0 left-0 right-0 z-50 bg-slate-950/90 border-t border-slate-800/80 p-3 md:px-6 backdrop-blur-md">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-3 md:gap-4 text-slate-300">
            {/* Person Name */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/60 text-blue-300">
              <User className="w-3.5 h-3.5 text-blue-400" />
              <span>{currentFile.person_name}</span>
            </div>

            {/* Document / Photo Date */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/60 text-emerald-300">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Photo Date: {currentFile.file_date}</span>
            </div>

            {/* Category / Subcategory */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800/80 border border-slate-700/60 text-purple-300">
              <Tag className="w-3.5 h-3.5 text-purple-400" />
              <span>
                {currentFile.category_name}
                {currentFile.subcategory_name ? ` → ${currentFile.subcategory_name}` : ""}
              </span>
            </div>

            {/* File Size */}
            <div className="flex items-center gap-1.5 text-slate-400">
              <HardDrive className="w-3.5 h-3.5" />
              <span>{formatBytes(currentFile.file_size)}</span>
            </div>
          </div>

          {currentFile.notes && (
            <p className="text-slate-400 italic text-xs truncate max-w-md">
              &quot;{currentFile.notes}&quot;
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
