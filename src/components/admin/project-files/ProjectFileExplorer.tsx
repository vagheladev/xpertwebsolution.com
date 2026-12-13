"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ArrowLeft,
  UploadCloud,
  Download,
  FolderArchive,
  FileText,
  Image as ImageIcon,
  Calendar,
  User,
  Tag,
  Search,
  Filter,
  Trash2,
  Eye,
  CheckSquare,
  Square,
  FolderTree,
  ExternalLink,
  Loader2,
  HardDrive,
  FileSpreadsheet,
  Folder,
  Layers,
  Sparkles,
  RefreshCw,
  GripVertical,
  CheckCircle2,
  FolderInput,
} from "lucide-react";
import {
  ProjectFile,
  FileCategory,
  ProjectWithStats,
  formatBytes,
  isImageExtension,
} from "@/types/project-files";
import { LightboxModal } from "./LightboxModal";
import { MultiFileUploadModal } from "./MultiFileUploadModal";
import { CategoriesManagerModal } from "./CategoriesManagerModal";

interface ProjectFileExplorerProps {
  projectId: number;
  onBack: () => void;
}

export const ProjectFileExplorer: React.FC<ProjectFileExplorerProps> = ({
  projectId,
  onBack,
}) => {
  const [projectData, setProjectData] = useState<ProjectWithStats | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [categories, setCategories] = useState<FileCategory[]>([]);
  const [persons, setPersons] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Active View Tab: 'documents' or 'pictures'
  const [activeTab, setActiveTab] = useState<"documents" | "pictures">("documents");

  // Filtering state
  const [selectedCatId, setSelectedCatId] = useState<number | null>(null);
  const [selectedSubcatId, setSelectedSubcatId] = useState<number | null>(null);
  const [selectedPerson, setSelectedPerson] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Multi-selection state
  const [selectedFileIds, setSelectedFileIds] = useState<Set<number>>(new Set());

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Drag & Drop Category Move state
  const [draggingFileIds, setDraggingFileIds] = useState<number[]>([]);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [movingFiles, setMovingFiles] = useState(false);
  const [moveFeedback, setMoveFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [bulkMoveTarget, setBulkMoveTarget] = useState<string>("");

  // Load project details & files
  const loadProjectFiles = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${projectId}/files`);
      const data = await res.json();
      if (data.success) {
        setProjectData(data.project);
        setFiles(data.files || []);
        setPersons(data.persons || []);
      }
    } catch (err) {
      console.error("Error loading project files:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const res = await fetch("/api/projects/files/categories");
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories || []);
      }
    } catch (err) {
      console.error("Error loading categories:", err);
    }
  };

  useEffect(() => {
    loadProjectFiles();
    loadCategories();
  }, [projectId]);

  // Filter files
  const filteredFiles = useMemo(() => {
    return files.filter((f) => {
      // Tab filter
      if (activeTab === "documents" && f.file_group !== "DOCUMENT") return false;
      if (activeTab === "pictures" && f.file_group !== "IMAGE") return false;

      // Category filter
      if (selectedCatId && f.category_id !== selectedCatId) return false;
      if (selectedSubcatId && f.subcategory_id !== selectedSubcatId) return false;

      // Person filter
      if (selectedPerson && f.person_name.toLowerCase() !== selectedPerson.toLowerCase()) return false;

      // Date range filter
      if (dateFrom && f.file_date < dateFrom) return false;
      if (dateTo && f.file_date > dateTo) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = f.title.toLowerCase().includes(q);
        const matchName = f.original_name.toLowerCase().includes(q);
        const matchPerson = f.person_name.toLowerCase().includes(q);
        const matchNotes = f.notes ? f.notes.toLowerCase().includes(q) : false;
        if (!matchTitle && !matchName && !matchPerson && !matchNotes) return false;
      }

      return true;
    });
  }, [files, activeTab, selectedCatId, selectedSubcatId, selectedPerson, dateFrom, dateTo, searchQuery]);

  // Images for Lightbox
  const imageFiles = useMemo(() => {
    return files.filter((f) => f.file_group === "IMAGE");
  }, [files]);

  // Counts
  const docCount = useMemo(() => files.filter((f) => f.file_group === "DOCUMENT").length, [files]);
  const imgCount = useMemo(() => files.filter((f) => f.file_group === "IMAGE").length, [files]);

  const docBytes = useMemo(
    () => files.filter((f) => f.file_group === "DOCUMENT").reduce((acc, f) => acc + f.file_size, 0),
    [files]
  );
  const imgBytes = useMemo(
    () => files.filter((f) => f.file_group === "IMAGE").reduce((acc, f) => acc + f.file_size, 0),
    [files]
  );

  // Multi-selection helpers
  const toggleSelectAll = () => {
    if (selectedFileIds.size === filteredFiles.length) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(filteredFiles.map((f) => f.id)));
    }
  };

  const toggleSelectFile = (id: number) => {
    const next = new Set(selectedFileIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedFileIds(next);
  };

  const showMoveToast = (type: "success" | "error", text: string) => {
    setMoveFeedback({ type, text });
    window.setTimeout(() => {
      setMoveFeedback((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  // Move 1 or more files to target Category / Subcategory
  const handleMoveFilesToCategory = async (
    fileIds: number[],
    targetCategoryId: number,
    targetSubcategoryId: number | null = null
  ) => {
    const uniqueIds = Array.from(new Set(fileIds)).filter((id) => id > 0);
    if (uniqueIds.length === 0) return;

    const toMove = uniqueIds.filter((id) => {
      const f = files.find((item) => item.id === id);
      if (!f) return true;
      return f.category_id !== targetCategoryId || (f.subcategory_id ?? null) !== targetSubcategoryId;
    });

    if (toMove.length === 0) {
      showMoveToast("success", "File is already in that category.");
      return;
    }

    const catObj = categories.find((c) => c.id === targetCategoryId);
    const subObj = catObj?.subcategories?.find((s) => s.id === targetSubcategoryId);
    const targetLabel = subObj ? `${catObj?.name} → ${subObj.name}` : catObj?.name || "Selected Category";

    setMovingFiles(true);
    try {
      const results = await Promise.all(
        toMove.map(async (id) => {
          const res = await fetch(`/api/projects/files/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              category_id: targetCategoryId,
              subcategory_id: targetSubcategoryId,
            }),
          });
          return res.json();
        })
      );

      const failed = results.find((r) => !r.success);
      if (failed) {
        showMoveToast("error", failed.error || "Failed to move file(s).");
      } else {
        setFiles((prev) =>
          prev.map((f) =>
            toMove.includes(f.id)
              ? {
                  ...f,
                  category_id: targetCategoryId,
                  category_name: catObj?.name || f.category_name,
                  subcategory_id: targetSubcategoryId,
                  subcategory_name: subObj?.name || null,
                }
              : f
          )
        );
        setSelectedFileIds(new Set());
        showMoveToast(
          "success",
          `Moved ${toMove.length} file${toMove.length > 1 ? "s" : ""} to "${targetLabel}"`
        );
        loadProjectFiles();
      }
    } catch (err: any) {
      showMoveToast("error", err?.message || "Failed to move files.");
    } finally {
      setMovingFiles(false);
      setDraggingFileIds([]);
      setDragOverTarget(null);
    }
  };

  const handleFileDragStart = (e: React.DragEvent, file: ProjectFile) => {
    const idsToMove =
      selectedFileIds.has(file.id) && selectedFileIds.size > 1
        ? Array.from(selectedFileIds)
        : [file.id];
    setDraggingFileIds(idsToMove);
    e.dataTransfer.setData("text/plain", JSON.stringify(idsToMove));
    e.dataTransfer.effectAllowed = "move";
  };

  const handleFileDragEnd = () => {
    setDraggingFileIds([]);
    setDragOverTarget(null);
  };

  const handleTargetDragOver = (e: React.DragEvent, key: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverTarget !== key) setDragOverTarget(key);
  };

  const handleDropOnTarget = (
    e: React.DragEvent,
    targetCategoryId: number,
    targetSubcategoryId: number | null = null
  ) => {
    e.preventDefault();
    e.stopPropagation();
    let ids: number[] = draggingFileIds;
    try {
      const raw = e.dataTransfer.getData("text/plain");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) ids = parsed.map(Number);
      }
    } catch {}
    handleMoveFilesToCategory(ids, targetCategoryId, targetSubcategoryId);
  };

  // Download Handlers
  const handleDownloadAllZip = () => {
    window.location.href = `/api/projects/${projectId}/files/download-zip`;
  };

  const handleDownloadSelectedZip = () => {
    if (selectedFileIds.size === 0) return;
    const ids = Array.from(selectedFileIds).join(",");
    window.location.href = `/api/projects/${projectId}/files/download-zip?file_ids=${ids}`;
  };

  // Delete File Handler
  const handleDeleteFile = async (fileId: number, originalName: string) => {
    if (!confirm(`Are you sure you want to permanently delete '${originalName}'?`)) return;

    try {
      const res = await fetch(`/api/projects/files/${fileId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setFiles((prev) => prev.filter((f) => f.id !== fileId));
        setSelectedFileIds((prev) => {
          const next = new Set(prev);
          next.delete(fileId);
          return next;
        });
      } else {
        alert(data.error || "Failed to delete file");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const getDocIcon = (ext: string) => {
    if ([".xls", ".xlsx", ".csv"].includes(ext)) return <FileSpreadsheet className="w-4 h-4 text-emerald-400" />;
    if ([".zip", ".rar"].includes(ext)) return <Folder className="w-4 h-4 text-amber-400" />;
    return <FileText className="w-4 h-4 text-blue-400" />;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Breadcrumbs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-black border border-slate-700/60 transition-all"
            title="Back to All Projects"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                Project #{projectId}
              </span>
              <span className="text-xs text-slate-400">
                {projectData?.client_company || projectData?.client_name || "Internal Docs"}
              </span>
            </div>
            <h1 className="text-xl font-bold text-black tracking-tight mt-0.5">
              {projectData?.title || "Project File Explorer"}
            </h1>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCategoriesOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-purple-300 transition-colors"
          >
            <FolderTree className="w-4 h-4 text-purple-400" />
            <span>Categories</span>
          </button>

          <button
            onClick={handleDownloadAllZip}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition-all shadow-lg shadow-emerald-500/10"
            title="Download full project archive as .ZIP"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download All (.ZIP)</span>
          </button>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-black transition-all shadow-lg shadow-blue-500/20"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Files</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Important Documents */}
        <div
          onClick={() => setActiveTab("documents")}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            activeTab === "documents"
              ? "bg-blue-950/30 border-blue-500/50 ring-1 ring-blue-500/30"
              : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Important Documents</span>
            <FileText className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-black">{docCount}</div>
          <div className="text-[11px] text-blue-300 font-mono mt-0.5">
            {formatBytes(docBytes)} total
          </div>
        </div>

        {/* Dated Pictures */}
        <div
          onClick={() => setActiveTab("pictures")}
          className={`p-4 rounded-xl border cursor-pointer transition-all ${
            activeTab === "pictures"
              ? "bg-purple-950/30 border-purple-500/50 ring-1 ring-purple-500/30"
              : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
          }`}
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Dated Pictures</span>
            <ImageIcon className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-black">{imgCount}</div>
          <div className="text-[11px] text-purple-300 font-mono mt-0.5">
            {formatBytes(imgBytes)} total
          </div>
        </div>

        {/* Total Storage */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Storage Used</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-black">
            {formatBytes(docBytes + imgBytes)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {files.length} Total Files
          </div>
        </div>

        {/* Last Activity */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Last Updated</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-base font-bold text-slate-200 mt-1">
            {files[0]?.file_date || "—"}
          </div>
          <div className="text-[11px] text-emerald-400 mt-0.5 truncate">
            {files[0]?.title || "Active"}
          </div>
        </div>
      </div>

      {/* Main Split Layout: Sidebar Categories + Files Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar: Filter Tree & Controls */}
        <div className="lg:col-span-1 space-y-4">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            {/* Search */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Quick Search
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filename, person, note..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* View Mode Tabs */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                File Type Group
              </label>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-800/80 rounded-xl border border-slate-700/60">
                <button
                  type="button"
                  onClick={() => setActiveTab("documents")}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === "documents"
                      ? "bg-blue-600 text-black shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Docs ({docCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("pictures")}
                  className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    activeTab === "pictures"
                      ? "bg-purple-600 text-black shadow-sm"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Photos ({imgCount})</span>
                </button>
              </div>
            </div>

            {/* Hierarchical Categories */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
                <span>Categories</span>
                {(selectedCatId || selectedSubcatId) && (
                  <button
                    onClick={() => {
                      setSelectedCatId(null);
                      setSelectedSubcatId(null);
                    }}
                    className="text-[10px] text-blue-400 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCatId(null);
                    setSelectedSubcatId(null);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                    selectedCatId === null
                      ? "bg-blue-600/20 text-blue-300 font-semibold border border-blue-500/30"
                      : "text-slate-300 hover:bg-slate-800/60"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FolderArchive className="w-3.5 h-3.5 text-blue-400" />
                    <span>All Categories</span>
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{files.length}</span>
                </button>

                {categories.map((cat) => {
                  const isSelected = selectedCatId === cat.id;
                  const catFileCount = files.filter((f) => f.category_id === cat.id).length;

                  return (
                    <div key={cat.id} className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCatId(cat.id);
                          setSelectedSubcatId(null);
                        }}
                        onDragOver={(e) => handleTargetDragOver(e, `cat-${cat.id}`)}
                        onDragLeave={() => {
                          if (dragOverTarget === `cat-${cat.id}`) setDragOverTarget(null);
                        }}
                        onDrop={(e) => handleDropOnTarget(e, cat.id, null)}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                          dragOverTarget === `cat-${cat.id}`
                            ? "bg-emerald-500/25 text-emerald-200 font-bold border-2 border-dashed border-emerald-400 scale-[1.02] shadow-lg shadow-emerald-500/20"
                            : draggingFileIds.length > 0
                            ? "text-slate-200 border border-dashed border-slate-700 hover:border-emerald-400/60"
                            : isSelected && selectedSubcatId === null
                            ? "bg-purple-600/20 text-purple-300 font-semibold border border-purple-500/30"
                            : "text-slate-300 hover:bg-slate-800/60"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <Tag className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{catFileCount}</span>
                      </button>

                      {/* Subcategories (always visible drop targets when dragging, or when parent selected) */}
                      {(isSelected || draggingFileIds.length > 0) &&
                        cat.subcategories &&
                        cat.subcategories.length > 0 && (
                        <div className="pl-5 pr-1 space-y-0.5 py-0.5 border-l border-slate-800 ml-3">
                          {cat.subcategories.map((sub) => {
                            const isSubSelected = selectedSubcatId === sub.id;
                            const subCount = files.filter((f) => f.subcategory_id === sub.id).length;

                            return (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => {
                                  setSelectedCatId(cat.id);
                                  setSelectedSubcatId(sub.id);
                                }}
                                onDragOver={(e) => handleTargetDragOver(e, `sub-${sub.id}`)}
                                onDragLeave={() => {
                                  if (dragOverTarget === `sub-${sub.id}`) setDragOverTarget(null);
                                }}
                                onDrop={(e) => handleDropOnTarget(e, cat.id, sub.id)}
                                className={`w-full flex items-center justify-between px-2 py-1 rounded text-[11px] transition-all ${
                                  dragOverTarget === `sub-${sub.id}`
                                    ? "bg-emerald-500/25 text-emerald-200 font-bold border border-dashed border-emerald-400"
                                    : isSubSelected
                                    ? "bg-purple-500/20 text-purple-300 font-semibold"
                                    : "text-slate-400 hover:text-slate-200"
                                }`}
                              >
                                <span className="truncate">↳ {sub.name}</span>
                                <span className="text-[10px] text-slate-500">{subCount}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1">
                <GripVertical className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Tip: Drag any file onto a category above to move it.</span>
              </p>
            </div>

            {/* Filter by Person Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-400" />
                <span>Tagged Person</span>
              </label>
              <select
                value={selectedPerson}
                onChange={(e) => setSelectedPerson(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="">-- All Persons --</option>
                {persons.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Date Range */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>Document / Photo Date</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  placeholder="From"
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[11px] text-slate-200 focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  placeholder="To"
                  className="w-full px-2 py-1 bg-slate-800 border border-slate-700 rounded-lg text-[11px] text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Reset Filters */}
            {(selectedCatId || selectedSubcatId || selectedPerson || dateFrom || dateTo || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCatId(null);
                  setSelectedSubcatId(null);
                  setSelectedPerson("");
                  setDateFrom("");
                  setDateTo("");
                  setSearchQuery("");
                }}
                className="w-full py-1.5 rounded-lg border border-slate-700 text-xs text-slate-400 hover:text-black hover:bg-slate-800 transition-colors"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Right Main Area: Documents Table OR Pictures Grid */}
        <div className="lg:col-span-3 space-y-4">
          {/* Move Feedback Toast Banner */}
          {moveFeedback && (
            <div
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 animate-in fade-in ${
                moveFeedback.type === "success"
                  ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-300"
                  : "bg-rose-950/70 border-rose-500/40 text-rose-300"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{moveFeedback.text}</span>
            </div>
          )}

          {/* Quick Drag & Drop Target Strip (Highlighted while dragging a file) */}
          {draggingFileIds.length > 0 && categories.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-emerald-950/40 border-2 border-dashed border-emerald-400/70 space-y-2 animate-in fade-in">
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-2">
                <FolderInput className="w-4 h-4" />
                <span>
                  Drop {draggingFileIds.length} dragged file{draggingFileIds.length > 1 ? "s" : ""} onto a category below to move:
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const key = `bar-${cat.id}`;
                  return (
                    <div
                      key={key}
                      onDragOver={(e) => handleTargetDragOver(e, key)}
                      onDragLeave={() => {
                        if (dragOverTarget === key) setDragOverTarget(null);
                      }}
                      onDrop={(e) => handleDropOnTarget(e, cat.id, null)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        dragOverTarget === key
                          ? "bg-emerald-500 text-slate-950 border-emerald-300 scale-105 shadow-lg shadow-emerald-500/30"
                          : "bg-slate-900/90 text-slate-200 border-slate-700 hover:border-emerald-400"
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>{cat.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action & Selection Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <button
                onClick={toggleSelectAll}
                className="flex items-center gap-1.5 text-slate-400 hover:text-black font-medium transition-colors"
              >
                {selectedFileIds.size > 0 && selectedFileIds.size === filteredFiles.length ? (
                  <CheckSquare className="w-4 h-4 text-blue-400" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500" />
                )}
                <span>
                  {selectedFileIds.size > 0
                    ? `Selected ${selectedFileIds.size} of ${filteredFiles.length}`
                    : `Select All (${filteredFiles.length})`}
                </span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedFileIds.size > 0 && (
                <>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={bulkMoveTarget}
                      onChange={(e) => setBulkMoveTarget(e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                    >
                      <option value="">Move selected to category...</option>
                      {categories.map((c) => (
                        <option key={`bm-${c.id}`} value={String(c.id)}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={!bulkMoveTarget || movingFiles}
                      onClick={() => {
                        if (!bulkMoveTarget) return;
                        handleMoveFilesToCategory(Array.from(selectedFileIds), Number(bulkMoveTarget), null);
                        setBulkMoveTarget("");
                      }}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-black font-semibold transition-colors"
                    >
                      Move ({selectedFileIds.size})
                    </button>
                  </div>
                  <button
                    onClick={handleDownloadSelectedZip}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-black font-semibold shadow-md shadow-blue-500/20 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download ({selectedFileIds.size}) .ZIP</span>
                  </button>
                </>
              )}
              <button
                onClick={loadProjectFiles}
                className="p-1.5 text-slate-400 hover:text-black hover:bg-slate-800 rounded-lg transition-colors"
                title="Refresh files"
              >
                <RefreshCw className={`w-4 h-4 ${movingFiles ? "animate-spin text-emerald-400" : ""}`} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-16 rounded-2xl bg-slate-900/40 border border-slate-800">
              <div className="flex flex-col items-center gap-3 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
                <span>Loading project files...</span>
              </div>
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-16 rounded-2xl bg-slate-900/40 border border-slate-800 text-center">
              <div className="p-3 rounded-2xl bg-slate-800/80 text-slate-400 mb-3">
                {activeTab === "documents" ? (
                  <FileText className="w-8 h-8 text-blue-400" />
                ) : (
                  <ImageIcon className="w-8 h-8 text-purple-400" />
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-200">No {activeTab} match your criteria</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Upload new project files or adjust your category, person, or date filters.
              </p>
              <button
                onClick={() => setIsUploadOpen(true)}
                className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-black text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload New {activeTab === "documents" ? "Document" : "Picture"}</span>
              </button>
            </div>
          ) : activeTab === "documents" ? (
            /* TAB 1: Important Documents Table View */
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950/60 text-[11px] font-semibold text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                    <tr>
                      <th className="p-3 pl-4 w-10"></th>
                      <th className="p-3">File / Document Title</th>
                      <th className="p-3">Category & Subcategory</th>
                      <th className="p-3">Person Name</th>
                      <th className="p-3">Doc Date</th>
                      <th className="p-3 text-right">Size</th>
                      <th className="p-3 pr-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredFiles.map((file) => {
                      const isSelected = selectedFileIds.has(file.id);
                      const isBeingDragged = draggingFileIds.includes(file.id);

                      return (
                        <tr
                          key={file.id}
                          draggable
                          onDragStart={(e) => handleFileDragStart(e, file)}
                          onDragEnd={handleFileDragEnd}
                          className={`hover:bg-slate-800/50 transition-all cursor-grab active:cursor-grabbing ${
                            isBeingDragged ? "opacity-45 bg-emerald-950/20" : isSelected ? "bg-blue-950/20" : ""
                          }`}
                        >
                          <td className="p-3 pl-4">
                            <div className="flex items-center gap-1.5">
                              <span title="Drag to move category" className="inline-flex">
                                <GripVertical className="w-3.5 h-3.5 text-slate-600 hover:text-slate-300 shrink-0" />
                              </span>
                              <button
                                type="button"
                                onClick={() => toggleSelectFile(file.id)}
                                className="text-slate-500 hover:text-black"
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-blue-400" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex items-center gap-2.5 max-w-sm">
                              {getDocIcon(file.extension)}
                              <div className="truncate">
                                <a
                                  href={`/api/projects/files/${file.id}/download?preview=1`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-slate-100 hover:text-blue-400 hover:underline truncate block"
                                >
                                  {file.title || file.original_name}
                                </a>
                                <span className="text-[10px] text-slate-500 font-mono truncate block">
                                  {file.original_name}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <select
                                value={String(file.category_id)}
                                disabled={movingFiles}
                                onChange={(e) => {
                                  const nextCat = Number(e.target.value);
                                  if (nextCat && nextCat !== file.category_id) {
                                    handleMoveFilesToCategory([file.id], nextCat, null);
                                  }
                                }}
                                title="Drag row to a category OR change category here"
                                className="px-2 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/25 text-[11px] font-medium focus:outline-none focus:border-purple-400 cursor-pointer"
                              >
                                {categories.map((c) => (
                                  <option key={c.id} value={String(c.id)} className="bg-slate-900 text-slate-200">
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                              {file.subcategory_name && (
                                <span className="text-slate-400 text-[10px]">
                                  → {file.subcategory_name}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700/60 text-blue-300 text-[11px]">
                              <User className="w-3 h-3 text-blue-400" />
                              {file.person_name}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="inline-flex items-center gap-1 text-emerald-300 text-[11px]">
                              <Calendar className="w-3 h-3 text-emerald-400" />
                              {file.file_date}
                            </span>
                          </td>
                          <td className="p-3 text-right font-mono text-[11px] text-slate-400">
                            {formatBytes(file.file_size)}
                          </td>
                          <td className="p-3 pr-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Quick View / Preview */}
                              <a
                                href={`/api/projects/files/${file.id}/download?preview=1`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
                                title="Quick Preview"
                              >
                                <Eye className="w-4 h-4" />
                              </a>
                              {/* Download */}
                              <a
                                href={`/api/projects/files/${file.id}/download`}
                                download={file.original_name}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                                title="Direct Download"
                              >
                                <Download className="w-4 h-4" />
                              </a>
                              {/* Delete */}
                              <button
                                type="button"
                                onClick={() => handleDeleteFile(file.id, file.original_name)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                                title="Delete document"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* TAB 2: Dated Picture Gallery Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {filteredFiles.map((file) => {
                const isSelected = selectedFileIds.has(file.id);
                const isBeingDragged = draggingFileIds.includes(file.id);
                const previewSrc = `/api/projects/files/${file.id}/download?preview=1`;

                return (
                  <div
                    key={file.id}
                    draggable
                    onDragStart={(e) => handleFileDragStart(e, file)}
                    onDragEnd={handleFileDragEnd}
                    className={`group relative rounded-2xl bg-slate-900/80 border overflow-hidden shadow-lg transition-all duration-200 hover:shadow-2xl hover:scale-[1.01] cursor-grab active:cursor-grabbing ${
                      isBeingDragged
                        ? "opacity-45 border-emerald-400 ring-2 ring-emerald-400/40"
                        : isSelected
                        ? "border-purple-500 ring-2 ring-purple-500/30"
                        : "border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {/* Image Container with Lightbox Trigger */}
                    <div
                      onClick={() => {
                        const idx = imageFiles.findIndex((img) => img.id === file.id);
                        if (idx !== -1) setLightboxIndex(idx);
                      }}
                      className="relative aspect-video w-full overflow-hidden bg-slate-950 cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewSrc}
                        alt={file.title || file.original_name}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 group-hover:opacity-60 transition-opacity" />

                      {/* Select Checkbox (Top Left) */}
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectFile(file.id);
                        }}
                        className="absolute top-2.5 left-2.5 z-10"
                      >
                        <button
                          type="button"
                          className="p-1 rounded-md bg-black/60 backdrop-blur-md text-black hover:bg-purple-600 transition-colors"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-purple-400" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-300" />
                          )}
                        </button>
                      </div>

                      {/* Photo Date Badge (Top Right) */}
                      <div className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md border border-slate-700/60 text-[10px] font-semibold text-emerald-300 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-emerald-400" />
                        <span>{file.file_date}</span>
                      </div>

                      {/* Person Name Chip (Bottom Left overlay) */}
                      <div className="absolute bottom-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-slate-700/60 text-[11px] font-medium text-blue-300 flex items-center gap-1 max-w-[80%] truncate">
                        <User className="w-3 h-3 text-blue-400 shrink-0" />
                        <span className="truncate">{file.person_name}</span>
                      </div>
                    </div>

                    {/* Card Body Info */}
                    <div className="p-3 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4
                          onClick={() => {
                            const idx = imageFiles.findIndex((img) => img.id === file.id);
                            if (idx !== -1) setLightboxIndex(idx);
                          }}
                          className="text-xs font-bold text-black hover:text-purple-300 truncate cursor-pointer"
                        >
                          {file.title || file.original_name}
                        </h4>
                        <span className="text-[10px] font-mono text-slate-500 shrink-0">
                          {formatBytes(file.file_size)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800 gap-2">
                        <select
                          value={String(file.category_id)}
                          disabled={movingFiles}
                          onChange={(e) => {
                            const nextCat = Number(e.target.value);
                            if (nextCat && nextCat !== file.category_id) {
                              handleMoveFilesToCategory([file.id], nextCat, null);
                            }
                          }}
                          title="Drag photo to a category OR change category here"
                          className="max-w-[145px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[10px] focus:outline-none cursor-pointer truncate"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={String(c.id)} className="bg-slate-900 text-slate-200">
                              {c.name}
                            </option>
                          ))}
                        </select>

                        <div className="flex items-center gap-1">
                          {/* Direct Download Button */}
                          <a
                            href={`/api/projects/files/${file.id}/download`}
                            download={file.original_name}
                            className="p-1 rounded text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                            title="Direct Download"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => handleDeleteFile(file.id, file.original_name)}
                            className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                            title="Delete photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && (
        <LightboxModal
          files={imageFiles}
          initialIndex={lightboxIndex}
          isOpen={lightboxIndex !== null}
          onClose={() => setLightboxIndex(null)}
        />
      )}

      {/* Multi-File Upload Modal */}
      <MultiFileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={() => {
          loadProjectFiles();
        }}
        projectId={projectId}
        projectsList={projectData ? [{ id: projectData.id, title: projectData.title }] : []}
        categories={categories}
        initialCategoryId={selectedCatId || undefined}
        initialSubcategoryId={selectedSubcatId || undefined}
        existingPersons={persons}
      />

      {/* Categories Manager Modal */}
      <CategoriesManagerModal
        isOpen={isCategoriesOpen}
        onClose={() => setIsCategoriesOpen(false)}
        onCategoriesChanged={() => {
          loadCategories();
          loadProjectFiles();
        }}
      />
    </div>
  );
};
