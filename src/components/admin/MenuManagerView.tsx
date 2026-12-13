"use client";

import React, { useState, useEffect } from "react";
import {
  GripVertical,
  Plus,
  Edit,
  Trash2,
  Sparkles,
  Globe,
  Save,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Check,
  Loader2,
  ArrowUp,
  ArrowDown,
  Tag,
  Lightbulb,
  FileText,
  BarChart3,
  Layers,
  X,
} from "lucide-react";
import { DEFAULT_NAV_MENUS, buildDefaultCountryComparison } from "@/data/navigation-menus";
import type {
  SiteMenuItem,
  SiteSubMenuItem,
  CountryComparisonEntry,
  MenuVisualVariant,
} from "@/types/navigation";

const ICON_OPTIONS = [
  "Globe",
  "Target",
  "Users",
  "Briefcase",
  "Code2",
  "Bot",
  "Cpu",
  "Workflow",
  "Smartphone",
  "Building",
  "Server",
  "Layers",
  "LifeBuoy",
  "Sparkles",
  "Network",
  "MessageCircle",
  "Database",
  "FileText",
  "Boxes",
  "GraduationCap",
  "Pill",
  "Calculator",
  "Utensils",
  "ShoppingCart",
  "Compass",
];

interface MenuManagerViewProps {
  actorId?: number | string | null;
  actorName?: string | null;
  onNotify?: (msg: string) => void;
}

export function MenuManagerView({ actorId, actorName, onNotify }: MenuManagerViewProps) {
  const [menus, setMenus] = useState<SiteMenuItem[]>(DEFAULT_NAV_MENUS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [expandedMenuIds, setExpandedMenuIds] = useState<Record<string, boolean>>({
    "ai-solutions": true,
  });

  // Selection for AI / SEO / Country Comparison Studio
  const [selectedTarget, setSelectedTarget] = useState<{
    type: "menu" | "submenu";
    menuId: string;
    subId?: string;
  }>({ type: "menu", menuId: "ai-solutions" });

  const [studioTab, setStudioTab] = useState<"ai_seo" | "country_compare" | "all_matrix">(
    "ai_seo"
  );
  const [matrixCountry, setMatrixCountry] = useState<string>("US");
  const [generatingAi, setGeneratingAi] = useState(false);
  const [bulkGenerating, setBulkGenerating] = useState(false);

  // Drag state for top-level menus & submenus
  const [dragMenuId, setDragMenuId] = useState<string | null>(null);
  const [dragSubInfo, setDragSubInfo] = useState<{ menuId: string; subId: string } | null>(null);

  // Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add_menu" | "edit_menu" | "add_sub" | "edit_sub">(
    "add_menu"
  );
  const [modalParentMenuId, setModalParentMenuId] = useState<string>("");
  const [modalEditId, setModalEditId] = useState<string>("");
  const [formLabel, setFormLabel] = useState("");
  const [formUrl, setFormUrl] = useState("/");
  const [formIcon, setFormIcon] = useState("Globe");
  const [formDesc, setFormDesc] = useState("");
  const [formBadge, setFormBadge] = useState("");
  const [formVariant, setFormVariant] = useState<MenuVisualVariant>("default");
  const [formVisible, setFormVisible] = useState(true);

  // Quick keyword & suggestion inputs
  const [newKeywordInput, setNewKeywordInput] = useState("");
  const [newSuggestionInput, setNewSuggestionInput] = useState("");

  // Add custom country comparison modal/inline state
  const [newCountryCode, setNewCountryCode] = useState("");
  const [newCountryName, setNewCountryName] = useState("");
  const [newCountryFlag, setNewCountryFlag] = useState("🌍");

  const toast = (msg: string) => {
    if (onNotify) onNotify(msg);
  };

  const loadMenus = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/menus");
      const data = await res.json();
      if (data.success && Array.isArray(data.menus) && data.menus.length > 0) {
        setMenus(data.menus);
      }
    } catch {
      // Keep default fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMenus();
  }, []);

  const persistMenus = async (updatedMenus: SiteMenuItem[], successMsg?: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_all",
          menus: updatedMenus,
          actorId,
          actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.menus)) setMenus(data.menus);
        toast(successMsg || data.message || "Navigation menus saved!");
      } else {
        toast(data.error || "Failed to save menus");
      }
    } catch (err: any) {
      toast(err?.message || "Failed to save menus");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm("Reset all menus, submenus, and AI SEO data to factory defaults?")) return;
    setSaving(true);
    try {
      const res = await fetch("/api/menus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_defaults",
          actorId,
          actorName,
        }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.menus)) {
        setMenus(data.menus);
        toast("Menus reset to defaults.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Drag & Drop handlers for top-level menus
  const handleMenuDrop = (targetMenuId: string) => {
    if (!dragMenuId || dragMenuId === targetMenuId) return;
    const list = [...menus];
    const fromIdx = list.findIndex((m) => m.id === dragMenuId);
    const toIdx = list.findIndex((m) => m.id === targetMenuId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    const reordered = list.map((m, idx) => ({ ...m, sortOrder: idx + 1 }));
    setMenus(reordered);
    setDragMenuId(null);
    persistMenus(reordered, "Menu order updated via drag & drop!");
  };

  const moveMenuOrder = (menuId: string, dir: -1 | 1) => {
    const idx = menus.findIndex((m) => m.id === menuId);
    const nextIdx = idx + dir;
    if (idx === -1 || nextIdx < 0 || nextIdx >= menus.length) return;
    const list = [...menus];
    const [moved] = list.splice(idx, 1);
    list.splice(nextIdx, 0, moved);
    const reordered = list.map((m, i) => ({ ...m, sortOrder: i + 1 }));
    setMenus(reordered);
    persistMenus(reordered, "Menu order updated!");
  };

  // Drag & Drop handlers for submenus
  const handleSubMenuDrop = (menuId: string, targetSubId: string) => {
    if (!dragSubInfo || dragSubInfo.menuId !== menuId || dragSubInfo.subId === targetSubId) {
      return;
    }
    const updated = menus.map((m) => {
      if (m.id !== menuId) return m;
      const subs = [...m.submenus];
      const fromIdx = subs.findIndex((s) => s.id === dragSubInfo.subId);
      const toIdx = subs.findIndex((s) => s.id === targetSubId);
      if (fromIdx === -1 || toIdx === -1) return m;
      const [moved] = subs.splice(fromIdx, 1);
      subs.splice(toIdx, 0, moved);
      return {
        ...m,
        submenus: subs.map((s, idx) => ({ ...s, sortOrder: idx + 1 })),
      };
    });
    setMenus(updated);
    setDragSubInfo(null);
    persistMenus(updated, "Submenu order updated via drag & drop!");
  };

  const moveSubMenuOrder = (menuId: string, subId: string, dir: -1 | 1) => {
    const updated = menus.map((m) => {
      if (m.id !== menuId) return m;
      const subs = [...m.submenus];
      const idx = subs.findIndex((s) => s.id === subId);
      const nextIdx = idx + dir;
      if (idx === -1 || nextIdx < 0 || nextIdx >= subs.length) return m;
      const [moved] = subs.splice(idx, 1);
      subs.splice(nextIdx, 0, moved);
      return {
        ...m,
        submenus: subs.map((s, i) => ({ ...s, sortOrder: i + 1 })),
      };
    });
    setMenus(updated);
    persistMenus(updated, "Submenu order updated!");
  };

  // Modal Open Helpers
  const openAddMenuModal = () => {
    setModalMode("add_menu");
    setFormLabel("");
    setFormUrl("/");
    setFormIcon("Globe");
    setFormDesc("");
    setFormBadge("");
    setFormVariant("default");
    setFormVisible(true);
    setModalOpen(true);
  };

  const openEditMenuModal = (m: SiteMenuItem) => {
    setModalMode("edit_menu");
    setModalEditId(m.id);
    setFormLabel(m.label);
    setFormUrl(m.url);
    setFormIcon(m.icon || "Globe");
    setFormDesc(m.seoDescription || "");
    setFormBadge(m.badge || "");
    setFormVariant(m.variant || "default");
    setFormVisible(m.isVisible !== false);
    setModalOpen(true);
  };

  const openAddSubModal = (menuId: string) => {
    setModalMode("add_sub");
    setModalParentMenuId(menuId);
    setFormLabel("");
    setFormUrl("/");
    setFormIcon("Sparkles");
    setFormDesc("");
    setFormVisible(true);
    setModalOpen(true);
  };

  const openEditSubModal = (menuId: string, sub: SiteSubMenuItem) => {
    setModalMode("edit_sub");
    setModalParentMenuId(menuId);
    setModalEditId(sub.id);
    setFormLabel(sub.label);
    setFormUrl(sub.url);
    setFormIcon(sub.icon || "Sparkles");
    setFormDesc(sub.desc || "");
    setFormVisible(sub.isVisible !== false);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) return;

    const slugId = formLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    let updated = [...menus];

    if (modalMode === "add_menu") {
      const newId = `${slugId || "menu"}-${Date.now().toString().slice(-4)}`;
      const newMenu: SiteMenuItem = {
        id: newId,
        label: formLabel.trim(),
        url: formUrl.trim() || "/",
        icon: formIcon,
        badge: formBadge.trim() || null,
        variant: formVariant,
        isVisible: formVisible,
        sortOrder: updated.length + 1,
        seoTitle: `${formLabel.trim()} | XPERT WEB SOLUTION`,
        seoDescription: formDesc.trim() || `Explore ${formLabel.trim()} by XPERT WEB SOLUTION.`,
        aiContent: `${formLabel.trim()} overview generated for ${formUrl.trim() || "/"}. Click "Generate with AI" for full SEO copy.`,
        keywords: [formLabel.trim(), `${formLabel.trim()} Services`, "Xpert Web Solution"],
        suggestions: [
          `Add internal links from ${formLabel.trim()} to /contact and /get-a-quote`,
          `Optimize OpenGraph & schema metadata for ${formLabel.trim()}`,
        ],
        countryComparison: buildDefaultCountryComparison(formLabel.trim(), formLabel.trim()),
        submenus: [],
      };
      updated.push(newMenu);
      setSelectedTarget({ type: "menu", menuId: newId });
    } else if (modalMode === "edit_menu") {
      updated = updated.map((m) =>
        m.id === modalEditId
          ? {
              ...m,
              label: formLabel.trim(),
              url: formUrl.trim() || "/",
              icon: formIcon,
              badge: formBadge.trim() || null,
              variant: formVariant,
              isVisible: formVisible,
              seoDescription: formDesc.trim() || m.seoDescription,
            }
          : m
      );
    } else if (modalMode === "add_sub") {
      const newSubId = `sub-${slugId || "item"}-${Date.now().toString().slice(-4)}`;
      const newSub: SiteSubMenuItem = {
        id: newSubId,
        label: formLabel.trim(),
        url: formUrl.trim() || "/",
        icon: formIcon,
        desc: formDesc.trim() || `Enterprise ${formLabel.trim()}`,
        accent: "sky",
        isVisible: formVisible,
        sortOrder: 1,
        seoTitle: `${formLabel.trim()} | XPERT WEB SOLUTION`,
        seoDescription: formDesc.trim() || `${formLabel.trim()} solution engineered by XPERT WEB SOLUTION.`,
        aiContent: `${formLabel.trim()} — ${formDesc.trim() || "Specialized enterprise capability."}`,
        keywords: [formLabel.trim(), `${formLabel.trim()} Services`, "Xpert Web Solution"],
        suggestions: [
          `Create dedicated landing content & FAQ schema for ${formLabel.trim()}`,
          `Share ${formLabel.trim()} SMO card on LinkedIn & X/Twitter`,
        ],
        countryComparison: buildDefaultCountryComparison(formLabel.trim(), formLabel.trim()),
      };
      updated = updated.map((m) => {
        if (m.id !== modalParentMenuId) return m;
        const subs = [...(m.submenus || []), { ...newSub, sortOrder: (m.submenus?.length || 0) + 1 }];
        return { ...m, submenus: subs };
      });
      setExpandedMenuIds((prev) => ({ ...prev, [modalParentMenuId]: true }));
      setSelectedTarget({ type: "submenu", menuId: modalParentMenuId, subId: newSubId });
    } else if (modalMode === "edit_sub") {
      updated = updated.map((m) => {
        if (m.id !== modalParentMenuId) return m;
        return {
          ...m,
          submenus: m.submenus.map((s) =>
            s.id === modalEditId
              ? {
                  ...s,
                  label: formLabel.trim(),
                  url: formUrl.trim() || "/",
                  icon: formIcon,
                  desc: formDesc.trim(),
                  isVisible: formVisible,
                }
              : s
          ),
        };
      });
    }

    setMenus(updated);
    setModalOpen(false);
    await persistMenus(updated, "Menu item saved successfully!");
  };

  const handleDeleteMenu = (menuId: string, label: string) => {
    if (!confirm(`Delete top-level menu "${label}" and all of its submenus?`)) return;
    const updated = menus
      .filter((m) => m.id !== menuId)
      .map((m, idx) => ({ ...m, sortOrder: idx + 1 }));
    setMenus(updated);
    if (selectedTarget.menuId === menuId && updated[0]) {
      setSelectedTarget({ type: "menu", menuId: updated[0].id });
    }
    persistMenus(updated, `Deleted menu "${label}".`);
  };

  const handleDeleteSubmenu = (menuId: string, subId: string, label: string) => {
    if (!confirm(`Delete submenu "${label}"?`)) return;
    const updated = menus.map((m) => {
      if (m.id !== menuId) return m;
      return {
        ...m,
        submenus: m.submenus
          .filter((s) => s.id !== subId)
          .map((s, idx) => ({ ...s, sortOrder: idx + 1 })),
      };
    });
    setMenus(updated);
    if (selectedTarget.subId === subId) {
      setSelectedTarget({ type: "menu", menuId });
    }
    persistMenus(updated, `Deleted submenu "${label}".`);
  };

  const handleToggleVisibility = (type: "menu" | "submenu", menuId: string, subId?: string) => {
    const updated = menus.map((m) => {
      if (m.id !== menuId) return m;
      if (type === "menu") {
        return { ...m, isVisible: m.isVisible === false ? true : false };
      }
      return {
        ...m,
        submenus: m.submenus.map((s) =>
          s.id === subId ? { ...s, isVisible: s.isVisible === false ? true : false } : s
        ),
      };
    });
    setMenus(updated);
    persistMenus(updated, "Menu visibility updated!");
  };

  // Resolve currently selected menu or submenu for AI/SEO/Country Studio
  const selectedMenu = menus.find((m) => m.id === selectedTarget.menuId) || menus[0];
  const selectedSub =
    selectedTarget.type === "submenu" && selectedMenu
      ? selectedMenu.submenus.find((s) => s.id === selectedTarget.subId)
      : undefined;
  const activeItem: SiteMenuItem | SiteSubMenuItem | undefined = selectedSub || selectedMenu;

  const updateActiveItemFields = (patch: Partial<SiteMenuItem | SiteSubMenuItem>) => {
    if (!selectedMenu) return;
    const updated = menus.map((m) => {
      if (m.id !== selectedMenu.id) return m;
      if (selectedSub) {
        return {
          ...m,
          submenus: m.submenus.map((s) =>
            s.id === selectedSub.id ? { ...s, ...patch } : s
          ),
        };
      }
      return { ...m, ...patch };
    });
    setMenus(updated);
  };

  // Generate AI Content, Keywords, Suggestions & Country Comparison for Active Item
  const handleGenerateItemAi = async () => {
    if (!activeItem) return;
    setGeneratingAi(true);
    try {
      const res = await fetch("/api/menus/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: activeItem.label,
          url: activeItem.url,
          desc: "desc" in activeItem ? activeItem.desc : activeItem.seoDescription,
          existingKeywords: activeItem.keywords,
        }),
      });
      const data = await res.json();
      if (data.success && data.generated) {
        updateActiveItemFields(data.generated);
        toast(`AI Content, Keywords & Country Comparison generated for "${activeItem.label}"!`);
      } else {
        toast(data.error || "Failed to generate AI content");
      }
    } catch (err: any) {
      toast(err?.message || "AI generation error");
    } finally {
      setGeneratingAi(false);
    }
  };

  // Bulk Generate AI & Country Data across ALL Menus & Submenus
  const handleBulkGenerateAll = async () => {
    setBulkGenerating(true);
    try {
      const flatItems: Array<{ id: string; label: string; url: string; desc?: string; keywords?: string[] }> = [];
      for (const m of menus) {
        flatItems.push({
          id: m.id,
          label: m.label,
          url: m.url,
          desc: m.seoDescription,
          keywords: m.keywords,
        });
        for (const s of m.submenus || []) {
          flatItems.push({
            id: `${m.id}::${s.id}`,
            label: s.label,
            url: s.url,
            desc: s.desc,
            keywords: s.keywords,
          });
        }
      }

      const res = await fetch("/api/menus/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "bulk_generate", items: flatItems }),
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.results)) {
        const resultMap = new Map<string, any>();
        for (const r of data.results) resultMap.set(r.id, r);

        const updated = menus.map((m) => {
          const mGen = resultMap.get(m.id);
          return {
            ...m,
            ...(mGen
              ? {
                  seoTitle: mGen.seoTitle,
                  seoDescription: mGen.seoDescription,
                  aiContent: mGen.aiContent,
                  keywords: mGen.keywords,
                  suggestions: mGen.suggestions,
                  countryComparison: mGen.countryComparison,
                  aiUpdatedAt: mGen.aiUpdatedAt,
                }
              : {}),
            submenus: (m.submenus || []).map((s) => {
              const sGen = resultMap.get(`${m.id}::${s.id}`);
              return sGen
                ? {
                    ...s,
                    seoTitle: sGen.seoTitle,
                    seoDescription: sGen.seoDescription,
                    aiContent: sGen.aiContent,
                    keywords: sGen.keywords,
                    suggestions: sGen.suggestions,
                    countryComparison: sGen.countryComparison,
                    aiUpdatedAt: sGen.aiUpdatedAt,
                  }
                : s;
            }),
          };
        });
        setMenus(updated);
        await persistMenus(updated, `AI SEO & Country Comparison updated across ${flatItems.length} menus & submenus!`);
      }
    } finally {
      setBulkGenerating(false);
    }
  };

  const handleUpdateCountryEntry = (
    countryCode: string,
    patch: Partial<CountryComparisonEntry>
  ) => {
    if (!activeItem) return;
    const updatedCountries = (activeItem.countryComparison || []).map((c) =>
      c.countryCode === countryCode ? { ...c, ...patch } : c
    );
    updateActiveItemFields({ countryComparison: updatedCountries });
  };

  const handleAddCountryComparison = () => {
    if (!activeItem || !newCountryCode.trim() || !newCountryName.trim()) return;
    const code = newCountryCode.trim().toUpperCase();
    if (activeItem.countryComparison?.some((c) => c.countryCode === code)) {
      toast(`${code} is already in the comparison list.`);
      return;
    }
    const lowerLabel = activeItem.label.toLowerCase();
    const newEntry: CountryComparisonEntry = {
      countryCode: code,
      countryName: newCountryName.trim(),
      flag: newCountryFlag || "🌍",
      topKeywords: [
        `${lowerLabel} ${newCountryName.trim().toLowerCase()}`,
        `enterprise ${lowerLabel} ${code.toLowerCase()}`,
        `best ${lowerLabel} company ${newCountryName.trim().toLowerCase()}`,
      ],
      searchIntentScore: 84,
      competitionLevel: "Medium",
      recommendedHeadline: `${activeItem.label} for ${newCountryName.trim()} Enterprises`,
      recommendedCta: `Request ${code} Consultation`,
      smoChannelFocus: "LinkedIn & WhatsApp Direct",
      localizationNotes: `Localized SEO & regulatory alignment for ${newCountryName.trim()}.`,
    };
    updateActiveItemFields({
      countryComparison: [...(activeItem.countryComparison || []), newEntry],
    });
    setNewCountryCode("");
    setNewCountryName("");
  };

  const allFlatItemsForMatrix = menus.flatMap((m) => [
    { kind: "Menu" as const, parentLabel: "Top Level", item: m },
    ...(m.submenus || []).map((s) => ({
      kind: "Submenu" as const,
      parentLabel: m.label,
      item: s,
    })),
  ]);

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Top Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-50 via-indigo-50 to-violet-50 border border-blue-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-blue-700 font-bold uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>Settings &rarr; Menu & Submenu Manager</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            Navigation Menubar, AI SEO Content & Country Comparison
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Drag & drop to reorder menus and submenus, add/edit/delete items, generate AI SEO content, keywords & suggestions, and compare performance country-wise.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddMenuModal}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Top Menu</span>
          </button>

          <button
            type="button"
            onClick={handleBulkGenerateAll}
            disabled={bulkGenerating}
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
          >
            {bulkGenerating ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            <span>AI Enrich All Menus</span>
          </button>

          <button
            type="button"
            onClick={() => persistMenus(menus)}
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold flex items-center gap-1.5 shadow-md transition-all disabled:opacity-50 cursor-pointer"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Changes</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            disabled={saving}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace: Left Drag & Drop Tree | Right AI SEO & Country Comparison Studio */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT: DRAG & DROP MENU & SUBMENU TREE */}
        <div className="xl:col-span-5 rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Menu & Submenu Structure (Drag & Drop)
              </h3>
              <p className="text-[11px] text-slate-500">
                Drag rows using the handle to reorder. Click any item to edit AI SEO & country data.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-mono text-[10px] font-bold border border-blue-200">
              {menus.length} Menus
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Loading menus...</span>
            </div>
          ) : (
            <div className="space-y-2">
              {menus.map((menu) => {
                const isExpanded = Boolean(expandedMenuIds[menu.id]);
                const isSelected =
                  selectedTarget.type === "menu" && selectedTarget.menuId === menu.id;
                const subsCount = menu.submenus?.length || 0;

                return (
                  <div
                    key={menu.id}
                    draggable
                    onDragStart={(e) => {
                      e.stopPropagation();
                      setDragMenuId(menu.id);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleMenuDrop(menu.id);
                    }}
                    className={`rounded-2xl border transition-all ${
                      dragMenuId === menu.id
                        ? "border-blue-500 bg-blue-50/40 opacity-70"
                        : isSelected
                        ? "border-blue-600 bg-blue-50/60 shadow-sm"
                        : "border-slate-200 bg-slate-50/40 hover:border-slate-300"
                    }`}
                  >
                    {/* Top-Level Menu Row */}
                    <div className="p-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span
                          className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-blue-600"
                          title="Drag to reorder menu"
                        >
                          <GripVertical className="w-4 h-4" />
                        </span>

                        {subsCount > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMenuIds((prev) => ({
                                ...prev,
                                [menu.id]: !prev[menu.id],
                              }))
                            }
                            className="p-1 rounded-lg hover:bg-white text-slate-600 cursor-pointer"
                            title="Expand/collapse submenus"
                          >
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-blue-600" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                        ) : (
                          <span className="w-6" />
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            setSelectedTarget({ type: "menu", menuId: menu.id })
                          }
                          className="text-left min-w-0 flex-1 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-xs font-bold truncate ${
                                menu.isVisible === false
                                  ? "text-slate-400 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {menu.label}
                            </span>
                            {menu.badge && (
                              <span className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-700 text-[9px] font-mono font-bold">
                                {menu.badge}
                              </span>
                            )}
                            {subsCount > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600 text-[9px] font-mono">
                                {subsCount} sub
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 truncate">
                            {menu.url}
                          </div>
                        </button>
                      </div>

                      {/* Menu Row Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveMenuOrder(menu.id, -1)}
                          className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveMenuOrder(menu.id, 1)}
                          className="p-1 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-white"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openAddSubModal(menu.id)}
                          className="p-1 rounded-lg text-emerald-600 hover:bg-emerald-50"
                          title="Add Submenu"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility("menu", menu.id)}
                          className="p-1 rounded-lg text-slate-500 hover:bg-white"
                          title={menu.isVisible === false ? "Show Menu" : "Hide Menu"}
                        >
                          {menu.isVisible === false ? (
                            <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                          ) : (
                            <Eye className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditMenuModal(menu)}
                          className="p-1 rounded-lg text-blue-600 hover:bg-blue-50"
                          title="Edit Menu"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMenu(menu.id, menu.label)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-50"
                          title="Delete Menu"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Submenus List */}
                    {isExpanded && (
                      <div className="px-3 pb-3 pt-1 space-y-1.5 border-t border-slate-200/70 bg-white/70 rounded-b-2xl">
                        {subsCount === 0 ? (
                          <div className="text-[11px] text-slate-400 py-2 text-center">
                            No submenus yet. Click + above to add one.
                          </div>
                        ) : (
                          menu.submenus.map((sub) => {
                            const subSelected =
                              selectedTarget.type === "submenu" &&
                              selectedTarget.menuId === menu.id &&
                              selectedTarget.subId === sub.id;

                            return (
                              <div
                                key={sub.id}
                                draggable
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  setDragSubInfo({ menuId: menu.id, subId: sub.id });
                                }}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  handleSubMenuDrop(menu.id, sub.id);
                                }}
                                className={`ml-4 p-2 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                                  subSelected
                                    ? "border-violet-500 bg-violet-50 shadow-sm"
                                    : "border-slate-200 bg-white hover:border-slate-300"
                                }`}
                              >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <span
                                    className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-violet-600"
                                    title="Drag to reorder submenu"
                                  >
                                    <GripVertical className="w-3.5 h-3.5" />
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSelectedTarget({
                                        type: "submenu",
                                        menuId: menu.id,
                                        subId: sub.id,
                                      })
                                    }
                                    className="text-left min-w-0 flex-1 cursor-pointer"
                                  >
                                    <div
                                      className={`text-[11px] font-bold truncate ${
                                        sub.isVisible === false
                                          ? "text-slate-400 line-through"
                                          : "text-slate-800"
                                      }`}
                                    >
                                      {sub.label}
                                    </div>
                                    <div className="text-[10px] font-mono text-slate-400 truncate">
                                      {sub.url}
                                    </div>
                                  </button>
                                </div>

                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => moveSubMenuOrder(menu.id, sub.id, -1)}
                                    className="p-1 rounded text-slate-400 hover:text-violet-600"
                                    title="Move Up"
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveSubMenuOrder(menu.id, sub.id, 1)}
                                    className="p-1 rounded text-slate-400 hover:text-violet-600"
                                    title="Move Down"
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleVisibility("submenu", menu.id, sub.id)
                                    }
                                    className="p-1 rounded text-slate-500"
                                    title="Toggle Visibility"
                                  >
                                    {sub.isVisible === false ? (
                                      <EyeOff className="w-3 h-3 text-amber-500" />
                                    ) : (
                                      <Eye className="w-3 h-3 text-emerald-600" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => openEditSubModal(menu.id, sub)}
                                    className="p-1 rounded text-blue-600 hover:bg-blue-50"
                                    title="Edit Submenu"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleDeleteSubmenu(menu.id, sub.id, sub.label)
                                    }
                                    className="p-1 rounded text-rose-500 hover:bg-rose-50"
                                    title="Delete Submenu"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT: AI GENERATED CONTENT, KEYWORDS, SUGGESTIONS & COUNTRY-WISE COMPARISON */}
        <div className="xl:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          {activeItem ? (
            <>
              {/* Studio Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-violet-600 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {selectedSub
                        ? `Submenu of ${selectedMenu?.label}`
                        : "Top-Level Menu Item"}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-0.5">
                    {activeItem.label}
                  </h3>
                  <div className="text-xs font-mono text-slate-500">{activeItem.url}</div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateItemAi}
                    disabled={generatingAi}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-black text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {generatingAi ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    <span>Generate AI Content & Compare</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => persistMenus(menus)}
                    disabled={saving}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              {/* Studio View Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
                <button
                  type="button"
                  onClick={() => setStudioTab("ai_seo")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    studioTab === "ai_seo"
                      ? "bg-blue-600 text-black shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>AI Content, Keywords & Suggestions</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab("country_compare")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    studioTab === "country_compare"
                      ? "bg-violet-600 text-black shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Country-Wise Comparison ({activeItem.countryComparison?.length || 0})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStudioTab("all_matrix")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    studioTab === "all_matrix"
                      ? "bg-emerald-600 text-black shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>All-Menus Country Matrix</span>
                </button>
              </div>

              {/* TAB 1: AI Content, Keywords & Suggestions */}
              {studioTab === "ai_seo" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        SEO Meta Title
                      </label>
                      <input
                        type="text"
                        value={activeItem.seoTitle || ""}
                        onChange={(e) =>
                          updateActiveItemFields({ seoTitle: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        SEO Meta Description
                      </label>
                      <input
                        type="text"
                        value={activeItem.seoDescription || ""}
                        onChange={(e) =>
                          updateActiveItemFields({ seoDescription: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* AI Generated Content */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      AI Generated Page & Menu Content
                    </label>
                    <textarea
                      rows={6}
                      value={activeItem.aiContent || ""}
                      onChange={(e) =>
                        updateActiveItemFields({ aiContent: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 font-sans leading-relaxed focus:outline-none focus:border-blue-500"
                      placeholder="AI generated content for this menu item..."
                    />
                  </div>

                  {/* Keywords Editor */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-blue-600" />
                        <span>Target SEO & SMO Keywords</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {(activeItem.keywords || []).length} keywords
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(activeItem.keywords || []).map((kw, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-blue-200 text-blue-800 text-xs font-medium"
                        >
                          <span>{kw}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveItemFields({
                                keywords: (activeItem.keywords || []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newKeywordInput}
                        onChange={(e) => setNewKeywordInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            if (!newKeywordInput.trim()) return;
                            updateActiveItemFields({
                              keywords: [
                                ...(activeItem.keywords || []),
                                newKeywordInput.trim(),
                              ],
                            });
                            setNewKeywordInput("");
                          }
                        }}
                        placeholder="Add keyword and press Enter..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newKeywordInput.trim()) return;
                          updateActiveItemFields({
                            keywords: [
                              ...(activeItem.keywords || []),
                              newKeywordInput.trim(),
                            ],
                          });
                          setNewKeywordInput("");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-blue-600 text-black text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {/* AI Suggestions */}
                  <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                        <span>AI Optimization & SMO Suggestions</span>
                      </span>
                    </div>

                    <div className="space-y-2">
                      {(activeItem.suggestions || []).map((sug, idx) => (
                        <div
                          key={idx}
                          className="flex items-start justify-between gap-2 p-2.5 rounded-xl bg-white border border-amber-200/80 text-xs text-slate-700"
                        >
                          <span>{sug}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveItemFields({
                                suggestions: (activeItem.suggestions || []).filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newSuggestionInput}
                        onChange={(e) => setNewSuggestionInput(e.target.value)}
                        placeholder="Add custom SEO/SMO suggestion..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-amber-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newSuggestionInput.trim()) return;
                          updateActiveItemFields({
                            suggestions: [
                              ...(activeItem.suggestions || []),
                              newSuggestionInput.trim(),
                            ],
                          });
                          setNewSuggestionInput("");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-600 text-black text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Country-Wise Comparison for Active Menu/Submenu */}
              {studioTab === "country_compare" && (
                <div className="space-y-4">
                  {/* Add Country Bar */}
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={newCountryFlag}
                      onChange={(e) => setNewCountryFlag(e.target.value)}
                      className="w-12 px-2 py-1.5 rounded-lg border border-slate-300 text-xs text-center bg-white"
                      placeholder="🌍"
                    />
                    <input
                      type="text"
                      value={newCountryCode}
                      onChange={(e) => setNewCountryCode(e.target.value)}
                      className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs uppercase bg-white"
                      placeholder="DE / AE"
                    />
                    <input
                      type="text"
                      value={newCountryName}
                      onChange={(e) => setNewCountryName(e.target.value)}
                      className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                      placeholder="Country Name (e.g. Germany, UAE)"
                    />
                    <button
                      type="button"
                      onClick={handleAddCountryComparison}
                      className="px-3 py-1.5 rounded-lg bg-violet-600 text-black text-xs font-bold cursor-pointer"
                    >
                      + Add Country
                    </button>
                  </div>

                  {/* Country Comparison Cards */}
                  <div className="space-y-3">
                    {(activeItem.countryComparison || []).map((c) => (
                      <div
                        key={c.countryCode}
                        className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{c.flag}</span>
                            <span className="text-sm font-extrabold text-slate-900">
                              {c.countryName} ({c.countryCode})
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                c.competitionLevel === "High"
                                  ? "bg-rose-100 text-rose-700"
                                  : c.competitionLevel === "Medium"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-emerald-100 text-emerald-700"
                              }`}
                            >
                              {c.competitionLevel} Competition
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-slate-600">
                              Intent Score:
                            </span>
                            <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-blue-500 to-violet-600"
                                style={{ width: `${c.searchIntentScore}%` }}
                              />
                            </div>
                            <span className="text-xs font-mono font-bold text-violet-700">
                              {c.searchIntentScore}/100
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                              Recommended Country Headline
                            </label>
                            <input
                              type="text"
                              value={c.recommendedHeadline}
                              onChange={(e) =>
                                handleUpdateCountryEntry(c.countryCode, {
                                  recommendedHeadline: e.target.value,
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-mono text-slate-500 mb-0.5">
                              SMO Channel Focus & CTA
                            </label>
                            <input
                              type="text"
                              value={`${c.smoChannelFocus} — ${c.recommendedCta}`}
                              onChange={(e) =>
                                handleUpdateCountryEntry(c.countryCode, {
                                  smoChannelFocus: e.target.value,
                                })
                              }
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-mono text-slate-500 mr-1">
                            Localized Keywords:
                          </span>
                          {c.topKeywords.map((kw, kIdx) => (
                            <span
                              key={kIdx}
                              className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-mono text-slate-700"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>

                        <div className="text-[11px] text-slate-600">
                          <span className="font-semibold text-slate-800">Localization: </span>
                          {c.localizationNotes}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 3: ALL-MENUS COUNTRY COMPARISON MATRIX */}
              {studioTab === "all_matrix" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-slate-600">
                      Compare AI intent scores, top localized keywords, and SMO channels across all menus & submenus for any target country.
                    </div>
                    <div className="flex gap-1.5">
                      {["US", "UK", "CA", "AU", "IN"].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setMatrixCountry(code)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            matrixCountry === code
                              ? "bg-emerald-600 text-black"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                          }`}
                        >
                          {code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600">
                        <tr>
                          <th className="p-3">Menu / Submenu</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Intent ({matrixCountry})</th>
                          <th className="p-3">Competition</th>
                          <th className="p-3">Top Country Keyword</th>
                          <th className="p-3">SMO Focus</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {allFlatItemsForMatrix.map(({ kind, parentLabel, item }) => {
                          const cData = item.countryComparison?.find(
                            (c) => c.countryCode === matrixCountry
                          );
                          return (
                            <tr key={`${kind}-${item.id}`} className="hover:bg-slate-50/70">
                              <td className="p-3 font-bold text-slate-900">
                                {item.label}
                                <div className="text-[10px] font-mono text-slate-400">
                                  {item.url}
                                </div>
                              </td>
                              <td className="p-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    kind === "Menu"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-violet-100 text-violet-700"
                                  }`}
                                >
                                  {kind === "Menu" ? "Menu" : parentLabel}
                                </span>
                              </td>
                              <td className="p-3 font-mono font-bold text-emerald-700">
                                {cData ? `${cData.searchIntentScore}/100` : "—"}
                              </td>
                              <td className="p-3">{cData?.competitionLevel || "—"}</td>
                              <td className="p-3 font-mono text-[11px] text-slate-700">
                                {cData?.topKeywords?.[0] || item.keywords?.[0] || "—"}
                              </td>
                              <td className="p-3 text-[11px] text-slate-600">
                                {cData?.smoChannelFocus || "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              Select a menu or submenu item on the left to inspect or edit AI SEO & country insights.
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MENU OR SUBMENU MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-extrabold text-slate-900">
                {modalMode === "add_menu" && "Add New Top-Level Menu"}
                {modalMode === "edit_menu" && "Update Top-Level Menu"}
                {modalMode === "add_sub" && "Add New Submenu Item"}
                {modalMode === "edit_sub" && "Update Submenu Item"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={formLabel}
                    onChange={(e) => setFormLabel(e.target.value)}
                    placeholder="e.g. AI Agents"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Target URL *
                  </label>
                  <input
                    type="text"
                    required
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="/ai-solutions/autonomous-ai-agents"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Icon
                  </label>
                  <select
                    value={formIcon}
                    onChange={(e) => setFormIcon(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic} value={ic}>
                        {ic}
                      </option>
                    ))}
                  </select>
                </div>

                {(modalMode === "add_menu" || modalMode === "edit_menu") && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Visual Style / Variant
                    </label>
                    <select
                      value={formVariant}
                      onChange={(e) =>
                        setFormVariant(e.target.value as MenuVisualVariant)
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 bg-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="default">Standard Link / Dropdown</option>
                      <option value="violet">Featured AI Highlight (Violet)</option>
                      <option value="cta">Action CTA Button</option>
                    </select>
                  </div>
                )}
              </div>

              {(modalMode === "add_menu" || modalMode === "edit_menu") && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Optional Badge Text (e.g. AI, NEW)
                  </label>
                  <input
                    type="text"
                    value={formBadge}
                    onChange={(e) => setFormBadge(e.target.value)}
                    placeholder="AI"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description / SEO Summary
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Short description shown in dropdown and SEO snippet..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formVisible}
                  onChange={(e) => setFormVisible(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Visible on public navigation bar</span>
              </label>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-black text-xs font-bold cursor-pointer"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
