"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  FolderArchive,
  Search,
  UploadCloud,
  FolderTree,
  FileText,
  Image as ImageIcon,
  HardDrive,
  Download,
  ExternalLink,
  Loader2,
  Calendar,
  User,
  Tag,
  Eye,
  RefreshCw,
  FolderOpen,
  Layers,
  ChevronRight,
  Filter,
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  ProjectWithStats,
  FileCategory,
  ProjectFile,
  ProjectSummaryStats,
  formatBytes,
} from "@/types/project-files";
import { ProjectFileExplorer } from "./ProjectFileExplorer";
import { MultiFileUploadModal } from "./MultiFileUploadModal";
import { CategoriesManagerModal } from "./CategoriesManagerModal";

export const ProjectFileManagerView: React.FC = () => {
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [overallSummary, setOverallSummary] = useState<ProjectSummaryStats | null>(null);
  const [categories, setCategories] = useState<FileCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Active view: 'drive' | 'search'
  const [mainView, setMainView] = useState<"drive" | "search">("drive");

  // Selected Project for Explorer view
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  // Project search query
  const [projectSearch, setProjectSearch] = useState("");

  // Global search parameters
  const [globalQuery, setGlobalQuery] = useState("");
  const [globalCategory, setGlobalCategory] = useState<number | "">("");
  const [globalGroup, setGlobalGroup] = useState<"ALL" | "DOCUMENT" | "IMAGE">("ALL");
  const [globalPerson, setGlobalPerson] = useState("");
  const [searchResults, setSearchResults] = useState<ProjectFile[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  // Load projects & overall summary
  const loadProjectsData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/projects/files?view=projects");
      const data = await res.json();
      if (data.success) {
        setProjects(data.projects || []);
        setOverallSummary(data.overallSummary || null);
      }
    } catch (err) {
      console.error("Error loading projects drive:", err);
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
    loadProjectsData();
    loadCategories();
  }, []);

  // Global search execution
  const executeGlobalSearch = async () => {
    try {
      setIsSearching(true);
      const params = new URLSearchParams();
      if (globalQuery.trim()) params.append("search", globalQuery.trim());
      if (globalCategory) params.append("category_id", String(globalCategory));
      if (globalGroup !== "ALL") params.append("file_group", globalGroup);
      if (globalPerson.trim()) params.append("person_name", globalPerson.trim());

      const res = await fetch(`/api/projects/files?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setSearchResults(data.files || []);
        setSearchTotal(data.total || 0);
      }
    } catch (err) {
      console.error("Global search error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    if (mainView === "search") {
      executeGlobalSearch();
    }
  }, [mainView, globalCategory, globalGroup]);

  // Filtered projects for drive view
  const filteredProjects = useMemo(() => {
    if (!projectSearch.trim()) return projects;
    const q = projectSearch.toLowerCase().trim();
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.client_name && p.client_name.toLowerCase().includes(q)) ||
        (p.client_company && p.client_company.toLowerCase().includes(q))
    );
  }, [projects, projectSearch]);

  // If a project is selected, render the dedicated ProjectFileExplorer
  if (selectedProjectId !== null) {
    return (
      <ProjectFileExplorer
        projectId={selectedProjectId}
        onBack={() => {
          setSelectedProjectId(null);
          loadProjectsData();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/40 border border-slate-800 shadow-2xl backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
              Enterprise Storage & Drive
            </span>
            <span className="text-xs text-slate-400">
              Project-Wise Documents & Dated Photo Archive
            </span>
          </div>
          <h1 className="text-2xl font-bold text-black tracking-tight">
            Project Documents & Media Management
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Centralized document hub with hierarchical Category → Subcategory organization,
            Person Name attribution, Document & Picture date stamps, and 1-Click ZIP archives.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsCategoriesOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/80 text-xs font-semibold text-purple-300 transition-colors shadow-md"
          >
            <FolderTree className="w-4 h-4 text-purple-400" />
            <span>Manage Categories</span>
          </button>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-black transition-all shadow-lg shadow-blue-500/20"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Files</span>
          </button>

          <button
            onClick={loadProjectsData}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-black border border-slate-700 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Projects */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Active Workspaces</span>
            <FolderArchive className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-black">{projects.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Client & Internal Projects</div>
        </div>

        {/* Total Documents */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Total Documents</span>
            <FileText className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-black">
            {overallSummary?.totalDocuments || 0}
          </div>
          <div className="text-[11px] text-blue-300 font-mono mt-0.5">
            PDFs, Agreements, Invoices
          </div>
        </div>

        {/* Total Pictures */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Dated Pictures</span>
            <ImageIcon className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-black">
            {overallSummary?.totalImages || 0}
          </div>
          <div className="text-[11px] text-purple-300 font-mono mt-0.5">
            Client visits, milestones
          </div>
        </div>

        {/* Total Storage */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Storage Used</span>
            <HardDrive className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-black">
            {formatBytes(overallSummary?.totalStorageBytes || 0)}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {overallSummary?.totalFiles || 0} files indexed
          </div>
        </div>
      </div>

      {/* Main View Switcher: Projects Drive vs Global Search */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMainView("drive")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              mainView === "drive"
                ? "bg-blue-600 text-black shadow-lg shadow-blue-500/20"
                : "text-slate-400 hover:text-black hover:bg-slate-800/80"
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>Projects Drive View</span>
          </button>
          <button
            onClick={() => setMainView("search")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              mainView === "search"
                ? "bg-purple-600 text-black shadow-lg shadow-purple-500/20"
                : "text-slate-400 hover:text-black hover:bg-slate-800/80"
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Global File Search</span>
          </button>
        </div>

        {mainView === "drive" && (
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={projectSearch}
              onChange={(e) => setProjectSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        )}
      </div>

      {/* VIEW 1: PROJECTS DRIVE VIEW */}
      {mainView === "drive" ? (
        loading ? (
          <div className="flex items-center justify-center p-20 rounded-2xl bg-slate-900/40 border border-slate-800">
            <div className="flex flex-col items-center gap-3 text-slate-400 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
              <span>Scanning project drives...</span>
            </div>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center p-16 rounded-2xl bg-slate-900/40 border border-slate-800">
            <FolderArchive className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-300">No projects found</h3>
            <p className="text-xs text-slate-500 mt-1">Try another search keyword.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((p) => {
              const stats = p.stats;
              const hasFiles = stats.totalFiles > 0;

              return (
                <div
                  key={p.id}
                  className="group relative rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 p-5 shadow-xl transition-all duration-200 hover:shadow-2xl hover:scale-[1.01] flex flex-col justify-between"
                >
                  <div>
                    {/* Top Tag & Status */}
                    <div className="flex items-center justify-between text-xs mb-3">
                      <span className="font-mono text-[11px] text-blue-400 font-semibold px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20">
                        Project #{p.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          p.status === "completed"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>

                    {/* Title & Client */}
                    <h3
                      onClick={() => setSelectedProjectId(p.id)}
                      className="text-base font-bold text-black hover:text-blue-400 transition-colors cursor-pointer line-clamp-1"
                    >
                      {p.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {p.client_company || p.client_name || "Internal Company Project"}
                    </p>

                    {/* File Metrics Breakdown */}
                    <div className="grid grid-cols-2 gap-2 mt-4 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                        <div>
                          <div className="font-bold text-slate-200">{stats.totalDocuments}</div>
                          <div className="text-[10px] text-slate-500">Documents</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-purple-400 shrink-0" />
                        <div>
                          <div className="font-bold text-slate-200">{stats.totalImages}</div>
                          <div className="text-[10px] text-slate-500">Pictures</div>
                        </div>
                      </div>
                    </div>

                    {/* Storage Meter */}
                    <div className="mt-3 text-xs">
                      <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                        <span>Total Stored</span>
                        <span className="font-mono text-slate-300">
                          {formatBytes(stats.totalStorageBytes)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(5, (stats.totalFiles / 20) * 100))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom Actions */}
                  <div className="flex items-center justify-between gap-2 pt-4 mt-4 border-t border-slate-800/80">
                    {hasFiles ? (
                      <a
                        href={`/api/projects/${p.id}/files/download-zip`}
                        className="flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-medium py-1 px-2 rounded-lg hover:bg-slate-800 transition-colors"
                        title="Download entire project files (.ZIP)"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>ZIP Archive</span>
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-500 italic py-1 px-2">
                        Empty Drive
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedProjectId(p.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-black border border-blue-500/30 text-xs font-semibold transition-all"
                    >
                      <span>Open Drive</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : (
        /* VIEW 2: GLOBAL FILE SEARCH */
        <div className="space-y-4">
          {/* Search Filters Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Keywords
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && executeGlobalSearch()}
                    placeholder="Search all files..."
                    className="w-full pl-9 pr-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Category
                </label>
                <select
                  value={globalCategory}
                  onChange={(e) => setGlobalCategory(e.target.value ? Number(e.target.value) : "")}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="">-- All Categories --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Group
                </label>
                <select
                  value={globalGroup}
                  onChange={(e) => setGlobalGroup(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="ALL">All (Docs & Photos)</option>
                  <option value="DOCUMENT">Documents Only</option>
                  <option value="IMAGE">Pictures Only</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  Person Name
                </label>
                <input
                  type="text"
                  value={globalPerson}
                  onChange={(e) => setGlobalPerson(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && executeGlobalSearch()}
                  placeholder="e.g. Devsinh, Client..."
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={executeGlobalSearch}
                disabled={isSearching}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-black text-xs font-semibold shadow-lg shadow-purple-500/20 transition-all"
              >
                {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>Search ({searchTotal} found)</span>
              </button>
            </div>
          </div>

          {/* Search Results Table */}
          {isSearching ? (
            <div className="flex items-center justify-center p-16 rounded-2xl bg-slate-900/40 border border-slate-800">
              <div className="flex flex-col items-center gap-3 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
                <span>Searching across all projects...</span>
              </div>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center p-16 rounded-2xl bg-slate-900/40 border border-slate-800">
              <Search className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-slate-300">No matching files found</h3>
              <p className="text-xs text-slate-500 mt-1">Try broadening your search filters.</p>
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950/60 text-[11px] font-semibold text-slate-400 border-b border-slate-800 uppercase tracking-wider">
                    <tr>
                      <th className="p-3 pl-4">File Name & Title</th>
                      <th className="p-3">Project</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Person</th>
                      <th className="p-3">Date</th>
                      <th className="p-3 text-right">Size</th>
                      <th className="p-3 pr-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {searchResults.map((file) => (
                      <tr key={file.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="p-3 pl-4">
                          <div className="flex items-center gap-2 max-w-sm">
                            {file.file_group === "IMAGE" ? (
                              <ImageIcon className="w-4 h-4 text-purple-400 shrink-0" />
                            ) : (
                              <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                            )}
                            <div className="truncate">
                              <span className="font-semibold text-slate-100 truncate block">
                                {file.title || file.original_name}
                              </span>
                              <span className="text-[10px] text-slate-500 font-mono truncate block">
                                {file.original_name}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() => setSelectedProjectId(file.project_id)}
                            className="font-medium text-blue-400 hover:underline truncate max-w-[160px] block"
                          >
                            {file.project_title || `Project #${file.project_id}`}
                          </button>
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20 text-[10px]">
                            {file.category_name}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="inline-flex items-center gap-1 text-blue-300 text-[11px]">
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
                            <a
                              href={`/api/projects/files/${file.id}/download?preview=1`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-slate-800 transition-colors"
                              title="Preview"
                            >
                              <Eye className="w-4 h-4" />
                            </a>
                            <a
                              href={`/api/projects/files/${file.id}/download`}
                              download={file.original_name}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                              title="Download"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Global Upload Modal */}
      <MultiFileUploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadSuccess={() => {
          loadProjectsData();
          if (mainView === "search") executeGlobalSearch();
        }}
        projectsList={projects.map((p) => ({ id: p.id, title: p.title }))}
        categories={categories}
      />

      {/* Categories Manager Modal */}
      <CategoriesManagerModal
        isOpen={isCategoriesOpen}
        onClose={() => setIsCategoriesOpen(false)}
        onCategoriesChanged={() => {
          loadCategories();
          loadProjectsData();
        }}
      />
    </div>
  );
};
