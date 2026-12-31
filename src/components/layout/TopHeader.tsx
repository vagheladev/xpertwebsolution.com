"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MessageSquare,
  Mail,
  PhoneCall,
  Video,
  Share2,
  Check,
  LayoutDashboard,
  LogOut,
  User,
  ShieldCheck,
  Globe,
  ChevronDown,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { COMPANY_INFO } from "@/data/company";
import { usePortal } from "@/context/PortalContext";
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/data/translations";

export function TopHeader() {
  const router = useRouter();
  const { currentUser, logout } = usePortal();
  const { language, setLanguage } = useLanguage();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const langRef = React.useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const languagesList: { code: Language; label: string; flag: string }[] = [
    { code: "en", label: "English", flag: "🇺🇸" },
    { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
    { code: "gu", label: "ગુજરાતી", flag: "🇮🇳" },
  ];

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (langRef.current && !langRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [headerInfo, setHeaderInfo] = useState({
    phone: SITE_CONFIG.phone,
    phoneRaw: SITE_CONFIG.phoneRaw,
    email: SITE_CONFIG.email,
    whatsappUrl: SITE_CONFIG.whatsappUrl,
    skype: COMPANY_INFO.skype || "vagheladev",
  });

  React.useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          const s = data.settings;
          let firstExtraMobile = "";
          if (s.extra_mobile_contacts) {
            try {
              const parsed = JSON.parse(s.extra_mobile_contacts);
              if (Array.isArray(parsed) && parsed[0]?.mobile) {
                firstExtraMobile = String(parsed[0].mobile);
              }
            } catch {}
          }
          const phoneVal = firstExtraMobile || s.company_phone || SITE_CONFIG.phone;
          const rawWa = s.company_whatsapp || s.social_whatsapp || phoneVal;
          const cleanWa = rawWa.startsWith("http")
            ? rawWa
            : `https://wa.me/${rawWa.replace(/[^\d]/g, "")}?text=Hello%20Xpert%20Web%20Solution%20Support`;

          setHeaderInfo((prev) => ({
            phone: phoneVal,
            phoneRaw: phoneVal.replace(/[^\d+]/g, "") || prev.phoneRaw,
            email: s.company_email || prev.email,
            whatsappUrl: cleanWa,
            skype: s.social_skype || prev.skype,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    const wasAdmin = currentUser?.role === "admin";
    logout();
    if (wasAdmin) {
      router.push("/admin/login");
    } else {
      router.push("/login");
    }
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: COMPANY_INFO.name,
          text: COMPANY_INFO.tagline,
          url: window.location.href,
        });
        return;
      } catch (err) {
        // Fallback to modal
      }
    }
    setShareModalOpen(true);
  };

  const copyUrl = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      {/* Top Header Bar */}
      <div className="bg-[#030611] text-slate-300 border-b border-slate-800/80 text-xs py-2 px-4 sm:px-6 lg:px-8 relative z-50">
        <div className="max-w-[1720px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left contact info */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            <a
              href={headerInfo.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Live Chat</span>
            </a>

            <a
              href={`mailto:${headerInfo.email}`}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden sm:inline">{headerInfo.email}</span>
            </a>

            <a
              href={`tel:${headerInfo.phoneRaw}`}
              className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors font-mono"
            >
              <PhoneCall className="w-3.5 h-3.5 text-indigo-400" />
              <span>{headerInfo.phone}</span>
            </a>

            {headerInfo.skype && (
              <a
                href={headerInfo.skype.startsWith("http") || headerInfo.skype.startsWith("skype:") ? headerInfo.skype : `skype:${headerInfo.skype}?chat`}
                className="hidden md:inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 transition-colors"
              >
                <Video className="w-3.5 h-3.5" />
                <span>{headerInfo.skype.replace(/^skype:/, "").replace(/\?chat$/, "")}</span>
              </a>
            )}
          </div>

          {/* Right account & social links */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">
            {currentUser ? (
              <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 rounded-full px-3 py-1 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="font-semibold text-white text-[11px] max-w-[130px] truncate flex items-center gap-1.5">
                  {currentUser.role === "admin" ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                  ) : (
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>{currentUser.name}</span>
                </span>
                <span className="text-slate-600">|</span>
                <Link
                  href={currentUser.role === "admin" ? "/admin" : "/dashboard"}
                  className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-[11px] font-semibold"
                >
                  <LayoutDashboard className="w-3 h-3" />
                  <span>Dashboard</span>
                </Link>
                <span className="text-slate-600">|</span>
                <button
                  onClick={handleLogout}
                  className="text-rose-400 hover:text-rose-300 flex items-center gap-1 text-[11px]"
                  title="Logout"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-slate-200 hover:text-white font-medium hover:underline flex items-center gap-1"
                >
                  <User className="w-3 h-3 text-blue-400" />
                  <span>Login</span>
                </Link>
                <span className="text-slate-600">|</span>
                <Link
                  href="/login?tab=register"
                  className="text-amber-400 hover:text-amber-300 font-semibold hover:underline"
                >
                  Signup
                </Link>
              </div>
            )}

            <span className="text-slate-700 hidden sm:inline">|</span>

            <Link
              href="/contact"
              className="text-slate-300 hover:text-white transition-colors hidden sm:inline font-medium"
            >
              Support
            </Link>

            <span className="text-slate-700 hidden sm:inline">|</span>

            {/* Select Language Option on Top Bar */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="px-2 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all border border-slate-700/60 focus:outline-none cursor-pointer"
                aria-label="Select Language"
              >
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                <span className="font-semibold text-[11px] uppercase tracking-wider">{language}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-36 bg-[#081026] bg-gradient-to-b from-[#0D1736] to-[#060C1D] border border-sky-400/25 ring-1 ring-white/10 rounded-xl shadow-[0_20px_50px_-10px_rgba(2,6,23,0.95)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  {languagesList.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setLanguage(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                        language === l.code
                          ? "bg-sky-500/20 text-sky-400 font-bold"
                          : "text-slate-300 hover:bg-white/[0.05] hover:text-white"
                      }`}
                    >
                      <span>{l.label}</span>
                      <span className="text-xs">{l.flag}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Share Button matching PHP project */}
      <button
        onClick={handleShare}
        className="fixed bottom-6 right-6 z-40 group flex items-center justify-center h-12 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold shadow-lg shadow-amber-500/30 transition-all duration-300 hover:shadow-amber-500/50 hover:scale-105 px-3.5 gap-2"
        title="Share this page"
      >
        <Share2 className="w-5 h-5 shrink-0" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-[70px] transition-all duration-300 whitespace-nowrap text-xs font-semibold uppercase tracking-wider">
          Share
        </span>
      </button>

      {/* Share Modal Dialog */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl relative animate-in fade-in zoom-in-95">
            <h3 className="text-lg font-bold text-white mb-2">Share Xpert Web Solution</h3>
            <p className="text-xs text-slate-400 mb-4">
              Share our enterprise services, AI products, and portfolio with your network.
            </p>

            <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-950 border border-slate-800 mb-5">
              <input
                type="text"
                readOnly
                value={typeof window !== "undefined" ? window.location.href : ""}
                className="bg-transparent text-xs text-slate-300 w-full outline-none px-2"
              />
              <button
                onClick={copyUrl}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShareModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
