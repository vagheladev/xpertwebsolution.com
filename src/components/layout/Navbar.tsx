"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  ArrowRight,
  Server,
  Sparkles,
  Layers,
  Briefcase,
  Users,
  Code2,
  GraduationCap,
  Pill,
  Calculator,
  Utensils,
  Hotel,
  Dumbbell,
  ShoppingCart,
  Boxes,
  Globe,
  Database,
  Smartphone,
  Cpu,
  Paintbrush,
  LifeBuoy,
  Building,
  Target,
  Bot,
  Network,
  FileText,
  Workflow,
  Compass,
  MessageCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePortal } from "@/context/PortalContext";
import { useLanguage } from "@/context/LanguageContext";
import { Language } from "@/data/translations";
import { DEFAULT_NAV_MENUS } from "@/data/navigation-menus";
import type { SiteMenuItem } from "@/types/navigation";

const NAV_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Server,
  Sparkles,
  Layers,
  Briefcase,
  Users,
  Code2,
  GraduationCap,
  Pill,
  Calculator,
  Utensils,
  Hotel,
  Dumbbell,
  ShoppingCart,
  Boxes,
  Globe,
  Database,
  Smartphone,
  Cpu,
  Paintbrush,
  LifeBuoy,
  Building,
  Target,
  Bot,
  Network,
  FileText,
  Workflow,
  Compass,
  MessageCircle,
};

function getNavIcon(name?: string) {
  if (!name) return Globe;
  return NAV_ICON_MAP[name] || Globe;
}

export function Navbar() {
  const { currentUser, logout } = usePortal();
  const { language, setLanguage, t } = useLanguage();
  const [isMounted, setIsMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileOpenIds, setMobileOpenIds] = useState<Record<string, boolean>>({});
  const [scrolled, setScrolled] = useState(false);

  const [menus, setMenus] = useState<SiteMenuItem[]>(DEFAULT_NAV_MENUS);
  const [siteWaUrl, setSiteWaUrl] = useState(
    "https://wa.me/918488899089?text=Hello%20Xpert%20Web%20Solution%20Team"
  );

  const pathname = usePathname();
  const navContainerRef = useRef<HTMLElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close dropdowns & mobile drawer on navigation
  useEffect(() => {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Fetch live navigation menus from backend
  useEffect(() => {
    fetch("/api/menus")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && Array.isArray(data.menus) && data.menus.length > 0) {
          setMenus(data.menus);
        }
      })
      .catch(() => {});
  }, []);

  // Fetch live phone & WhatsApp from backend settings
  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          const s = data.settings;
          const rawWa = s.company_whatsapp || s.social_whatsapp || "918488899089";
          const cleanWa = rawWa.startsWith("http")
            ? rawWa
            : `https://wa.me/${rawWa.replace(/[^\d]/g, "")}?text=Hello%20Xpert%20Web%20Solution%20Team`;
          setSiteWaUrl(cleanWa);
        }
      })
      .catch(() => {});
  }, []);

  // Scroll detection
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close desktop dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  // Prevent scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mobileMenuOpen]);

  const handleMenuMouseEnter = (menuId: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdownId(menuId);
  };

  const handleMenuMouseLeave = (menuId: string) => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setOpenDropdownId((prev) => (prev === menuId ? null : prev));
    }, 90);
  };

  const resolveMenuLabel = (item: SiteMenuItem): string => {
    if (language !== "en" && item.translationKey) {
      const navMap = t.nav as Record<string, string>;
      if (navMap[item.translationKey]) {
        return navMap[item.translationKey];
      }
    }
    return item.label;
  };

  const isMenuActive = (item: SiteMenuItem): boolean => {
    if (item.url === "/") return pathname === "/";
    if (pathname.startsWith(item.url)) return true;
    return item.submenus?.some((s) => pathname === s.url || pathname.startsWith(s.url + "/")) || false;
  };

  const visibleMenus = [...menus]
    .filter((m) => m.isVisible !== false)
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));

  const languagesList: { code: Language; label: string; flag: string }[] = [
    { code: "en", label: "English", flag: "🇺🇸" },
    { code: "hi", label: "हिन्दी", flag: "🇮🇳" },
    { code: "gu", label: "ગુજરાતી", flag: "🇮🇳" },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300 border-b",
        scrolled
          ? "bg-[#050814]/95 backdrop-blur-xl border-white/[0.08] shadow-2xl shadow-black/50 py-2.5"
          : "bg-[#050814]/90 backdrop-blur-md border-white/[0.05] py-3.5"
      )}
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Mobile Drawer Toggle + Official Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden w-10 h-10 flex items-center justify-center rounded-xl text-slate-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all focus:outline-none"
              aria-label="Open mobile navigation"
            >
              <Menu className="w-5 h-5 text-sky-400" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group focus:outline-none shrink-0">
              <div className="h-10 w-12 sm:h-11 sm:w-14 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shadow-indigo-500/10 border border-white/20 transition-transform group-hover:scale-105 overflow-hidden">
                <img
                  src="/logo-xpertwebsolution.png"
                  alt="Xpert Web Solution"
                  className="h-full w-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLElement;
                    target.style.display = "none";
                  }}
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-white group-hover:text-sky-300 transition-colors whitespace-nowrap">
                  Xpert Web Solution
                </span>
                <span className="text-[10px] font-medium tracking-wide text-cyan-400 mt-0.5 whitespace-nowrap">
                  Smart Web &amp; AI Innovation
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation (Dynamic + Hover Fixed) */}
          <nav
            ref={navContainerRef}
            className="hidden xl:flex items-center gap-1 2xl:gap-1.5 text-xs font-semibold"
          >
            {visibleMenus.map((item) => {
              const visibleSubs = (item.submenus || [])
                .filter((s) => s.isVisible !== false)
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
              const hasSubs = visibleSubs.length > 0;
              const active = isMenuActive(item);
              const isOpen = openDropdownId === item.id;
              const label = resolveMenuLabel(item);
              const isViolet = item.variant === "violet";
              const isCta = item.variant === "cta";
              const HeaderIcon = getNavIcon(item.icon);

              if (isCta && !hasSubs) {
                return (
                  <Link
                    key={item.id}
                    href={item.url || "/get-a-quote"}
                    className={cn(
                      "ml-1 px-3.5 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm",
                      active
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-blue-500/25"
                        : "bg-blue-600/15 border border-blue-500/30 text-blue-300 hover:bg-blue-600 hover:text-white"
                    )}
                  >
                    <HeaderIcon className="w-3.5 h-3.5 text-blue-400" />
                    <span>{label}</span>
                  </Link>
                );
              }

              if (!hasSubs) {
                return (
                  <Link
                    key={item.id}
                    href={item.url || "/"}
                    onMouseEnter={() => setOpenDropdownId(null)}
                    className={cn(
                      "px-3 py-2 rounded-lg transition-all",
                      active
                        ? "text-sky-400 bg-sky-500/10 font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.04]"
                    )}
                  >
                    {label}
                  </Link>
                );
              }

              const isWideDropdown = visibleSubs.length > 4;

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => handleMenuMouseEnter(item.id)}
                  onMouseLeave={() => handleMenuMouseLeave(item.id)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdownId(isOpen ? null : item.id)}
                    aria-expanded={isOpen}
                    className={cn(
                      "px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all focus:outline-none cursor-pointer",
                      active
                        ? isViolet
                          ? "text-violet-400 bg-violet-500/10 font-bold"
                          : "text-sky-400 bg-sky-500/10 font-bold"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.04]"
                    )}
                  >
                    {isViolet && (
                      <HeaderIcon className="w-3.5 h-3.5 text-violet-400" />
                    )}
                    <span>{label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-mono text-[9px] font-bold uppercase tracking-wider">
                        {item.badge}
                      </span>
                    )}
                    <ChevronDown
                      className={cn(
                        "w-3.5 h-3.5 transition-transform duration-200 opacity-70",
                        isOpen &&
                          (isViolet
                            ? "rotate-180 text-violet-400"
                            : "rotate-180 text-sky-400")
                      )}
                    />
                  </button>

                  {isOpen && (
                    <div
                      className={cn(
                        "absolute top-full pt-2 z-50",
                        isWideDropdown
                          ? "left-1/2 -translate-x-1/2"
                          : "left-0"
                      )}
                    >
                      <div
                        className={cn(
                          "rounded-2xl shadow-[0_24px_60px_-12px_rgba(2,6,23,0.95)] ring-1 ring-white/10 animate-in fade-in zoom-in-95 duration-150",
                          isWideDropdown ? "w-[720px] p-5" : "w-72 p-2.5 space-y-1",
                          isViolet
                            ? "bg-[#0B0F28] bg-gradient-to-b from-[#131438] to-[#070B1E] border border-violet-400/30"
                            : "bg-[#081026] bg-gradient-to-b from-[#0D1736] to-[#060C1D] border border-sky-400/25"
                        )}
                      >
                        {isWideDropdown && (
                          <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                            <div
                              className={cn(
                                "text-xs font-bold uppercase tracking-wider flex items-center gap-2",
                                isViolet ? "text-violet-400" : "text-sky-400"
                              )}
                            >
                              <HeaderIcon className="w-4 h-4" />
                              <span>{item.dropdownHeader || label}</span>
                            </div>
                            <Link
                              href={item.url || "/"}
                              onClick={() => setOpenDropdownId(null)}
                              className={cn(
                                "text-[11px] font-semibold flex items-center gap-1",
                                isViolet
                                  ? "text-violet-300 hover:text-white"
                                  : "text-slate-300 hover:text-white"
                              )}
                            >
                              <span>
                                {item.dropdownViewAllLabel || "Explore Overview"}
                              </span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        )}

                        <div
                          className={cn(
                            isWideDropdown ? "grid grid-cols-2 gap-2" : "space-y-1"
                          )}
                        >
                          {visibleSubs.map((sub) => {
                            const SubIcon = getNavIcon(sub.icon);
                            const accent =
                              sub.accent || (isViolet ? "violet" : "sky");
                            const accentClasses =
                              accent === "emerald"
                                ? "hover:border-emerald-400/25 hover:bg-emerald-500/10"
                                : accent === "violet"
                                ? "hover:border-violet-400/25 hover:bg-violet-500/10"
                                : "hover:border-sky-400/25 hover:bg-sky-500/10";
                            const iconClasses =
                              accent === "emerald"
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                                : accent === "violet"
                                ? "bg-violet-500/15 border-violet-500/30 text-violet-400"
                                : "bg-sky-500/10 border-sky-500/20 text-sky-400";
                            const titleHover =
                              accent === "emerald"
                                ? "group-hover:text-emerald-400"
                                : accent === "violet"
                                ? "group-hover:text-violet-300"
                                : "group-hover:text-sky-400";

                            return (
                              <Link
                                key={sub.id}
                                href={sub.url || "/"}
                                onClick={() => setOpenDropdownId(null)}
                                className={cn(
                                  "flex items-start gap-2.5 p-2.5 rounded-xl border border-transparent transition-all text-left group",
                                  accentClasses
                                )}
                              >
                                <div
                                  className={cn(
                                    "w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform mt-0.5",
                                    iconClasses
                                  )}
                                >
                                  <SubIcon className="w-3.5 h-3.5" />
                                </div>
                                <div>
                                  <div
                                    className={cn(
                                      "text-white text-xs font-bold transition-colors",
                                      titleHover
                                    )}
                                  >
                                    {sub.label}
                                  </div>
                                  {sub.desc && (
                                    <div className="text-[10px] text-slate-400 leading-snug">
                                      {sub.desc}
                                    </div>
                                  )}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Drawer (via createPortal to document.body) */}
      {isMounted &&
        mobileMenuOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 xl:hidden flex">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity"
              onClick={() => setMobileMenuOpen(false)}
            />

            <div className="relative w-full max-w-sm bg-[#070C1E] border-r border-white/10 h-full overflow-y-auto p-6 flex flex-col justify-between shadow-2xl z-10">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
                  <Link href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-2.5">
                    <div className="h-9 w-11 rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden">
                      <img
                        src="/logo-xpertwebsolution.png"
                        alt="Xpert Web Solution"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="flex flex-col leading-none">
                      <span className="text-sm font-extrabold text-white">Xpert Web Solution</span>
                      <span className="text-[9px] font-medium text-cyan-400 mt-0.5">Smart Web &amp; AI Innovation</span>
                    </div>
                  </Link>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/[0.08] text-slate-300 hover:text-white flex items-center justify-center focus:outline-none"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile Language Selector */}
                <div className="flex items-center gap-2 p-1.5 bg-white/[0.03] border border-white/[0.08] rounded-xl">
                  {languagesList.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => setLanguage(l.code)}
                      className={cn(
                        "flex-1 py-1.5 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1",
                        language === l.code
                          ? "bg-sky-600 text-white shadow-sm"
                          : "text-slate-400 hover:text-white"
                      )}
                    >
                      <span>{l.flag}</span>
                      <span>{l.label}</span>
                    </button>
                  ))}
                </div>

                {/* Dynamic Mobile Nav Links */}
                <div className="space-y-1 text-sm font-semibold">
                  {visibleMenus
                    .filter((m) => m.variant !== "cta")
                    .map((item) => {
                      const visibleSubs = (item.submenus || [])
                        .filter((s) => s.isVisible !== false)
                        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
                      const label = resolveMenuLabel(item);
                      const isViolet = item.variant === "violet";
                      const isAccordionOpen = Boolean(mobileOpenIds[item.id]);

                      if (visibleSubs.length === 0) {
                        return (
                          <Link
                            key={item.id}
                            href={item.url || "/"}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block px-3 py-2.5 rounded-xl text-slate-200 hover:bg-white/[0.05] hover:text-sky-400 transition-colors"
                          >
                            {label}
                          </Link>
                        );
                      }

                      return (
                        <div key={item.id}>
                          <button
                            type="button"
                            onClick={() =>
                              setMobileOpenIds((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            className={cn(
                              "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-colors",
                              isViolet
                                ? "text-violet-300 bg-violet-500/10 hover:bg-violet-500/20"
                                : "text-slate-200 hover:bg-white/[0.05]"
                            )}
                          >
                            <span className="flex items-center gap-2">
                              {isViolet && (
                                <Sparkles className="w-4 h-4 text-violet-400" />
                              )}
                              <span>{label}</span>
                            </span>
                            <ChevronDown
                              className={cn(
                                "w-4 h-4 transition-transform",
                                isAccordionOpen &&
                                  (isViolet
                                    ? "rotate-180 text-violet-400"
                                    : "rotate-180 text-sky-400")
                              )}
                            />
                          </button>

                          {isAccordionOpen && (
                            <div
                              className={cn(
                                "pl-4 py-1 space-y-1 text-xs text-slate-400 border-l ml-3 max-h-56 overflow-y-auto",
                                isViolet ? "border-violet-500/20" : "border-white/10"
                              )}
                            >
                              <Link
                                href={item.url || "/"}
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                  "block py-1.5 font-bold",
                                  isViolet ? "text-violet-400" : "text-sky-400"
                                )}
                              >
                                &rarr; {label} Overview
                              </Link>
                              {visibleSubs.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={sub.url || "/"}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block py-1.5 hover:text-white truncate"
                                >
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Drawer Bottom Actions */}
              <div className="pt-6 border-t border-white/[0.08] space-y-3">
                <a
                  href={siteWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Direct (+91 84888 99089)</span>
                </a>

                <Link
                  href="/get-a-quote"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-blue-600/30"
                >
                  <span>{t.nav.getQuote}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <div className="pt-2 text-center">
                  {currentUser ? (
                    <button
                      onClick={() => {
                        setMobileMenuOpen(false);
                        logout();
                      }}
                      className="text-xs text-rose-400 font-bold"
                    >
                      Sign Out ({currentUser.name})
                    </button>
                  ) : (
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Sign In to Client & Staff Portal &rarr;
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
