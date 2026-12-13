"use client";

import React, { useState } from "react";
import { Share2, Check } from "lucide-react";

interface TeamShareButtonProps {
  title: string;
  text: string;
  url: string;
}

export function TeamShareButton({ title, text, url }: TeamShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title,
          text,
          url,
        });
        return;
      } catch (err) {
        // user cancelled or fallback
      }
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch (err) {
        prompt("Copy this profile link:", url);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
        copied
          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
          : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-200"
      }`}
      title="Share Profile Link"
    >
      {copied ? (
        <>
          <Check className="w-4 h-4 text-emerald-600" />
          <span>Profile Link Copied!</span>
        </>
      ) : (
        <>
          <Share2 className="w-4 h-4 text-blue-600" />
          <span>Share Profile</span>
        </>
      )}
    </button>
  );
}
