"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Plus,
  Tag,
  Trash2,
  Edit2,
  Check,
  ChevronDown,
  ChevronRight,
  FolderTree,
  AlertCircle,
  Loader2,
  MoveUp,
  MoveDown,
} from "lucide-react";
import { FileCategory, FileCategoryType } from "@/types/project-files";

interface CategoriesManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCategoriesChanged: () => void;
}

export const CategoriesManagerModal: React.FC<CategoriesManagerModalProps> = ({
  isOpen,
  onClose,
  onCategoriesChanged,
}) => {
  const [categories, setCategories] = useState<FileCategory[]>([]);
  const [expandedCatIds, setExpandedCatIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // New Category Form
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatType, setNewCatType] = useState<FileCategoryType>("ALL");
  const [newCatDesc, setNewCatDesc] = useState("");

  // New Subcategory Form
  const [addingSubcatForCatId, setAddingSubcatForCatId] = useState<number | null>(null);
  const [newSubcatName, setNewSubcatName] = useState("");

  // Editing state
  const [editingCatId, setEditingCatId] = useState<number | null>(null);
  const [editCatName, setEditCatName] = useState("");

  const loadCategories = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      const res = await fetch("/api/projects/files/categories");
      const data = await res.json();
      if (data.success) {
        setCategories(data.categories || []);
        // Expand all by default
        setExpandedCatIds(new Set((data.categories || []).map((c: any) => c.id)));
      } else {
        setErrorMsg(data.error || "Failed to load categories");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to fetch categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCategories();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleExpand = (catId: number) => {
    const next = new Set(expandedCatIds);
    if (next.has(catId)) next.delete(catId);
    else next.add(catId);
    setExpandedCatIds(next);
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    try {
      setLoading(true);
      const res = await fetch("/api/projects/files/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCatName.trim(),
          type: newCatType,
          description: newCatDesc.trim() || null,
          sort_order: categories.length + 1,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to create category");

      setNewCatName("");
      setNewCatDesc("");
      setShowAddCat(false);
      await loadCategories();
      onCategoriesChanged();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSubcategory = async (catId: number, e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcatName.trim()) return;

    try {
      setLoading(true);
      const res = await fetch("/api/projects/files/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: catId,
          name: newSubcatName.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to create subcategory");

      setNewSubcatName("");
      setAddingSubcatForCatId(null);
      await loadCategories();
      onCategoriesChanged();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEditCategory = async (catId: number) => {
    if (!editCatName.trim()) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/files/categories/${catId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editCatName.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to update");

      setEditingCatId(null);
      await loadCategories();
      onCategoriesChanged();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (cat: FileCategory) => {
    if ((cat.file_count || 0) > 0) {
      setErrorMsg(`Cannot delete '${cat.name}' because it contains ${cat.file_count} file(s).`);
      return;
    }
    if (!confirm(`Are you sure you want to delete category '${cat.name}'?`)) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/projects/files/categories/${cat.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to delete");

      await loadCategories();
      onCategoriesChanged();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSubcategory = async (subcatId: number, name: string) => {
    if (!confirm(`Are you sure you want to delete subcategory '${name}'?`)) return;

    try {
      setLoading(true);
      const res = await fetch(`/api/projects/files/categories/${subcatId}?type=subcategory`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Failed to delete subcategory");

      await loadCategories();
      onCategoriesChanged();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-6 text-slate-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-black">Categories & Subcategories Manager</h2>
              <p className="text-xs text-slate-400">
                Organize document folders, agreement buckets, and photo galleries
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-black hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Toolbar */}
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs font-semibold text-slate-400">
            Total Categories ({categories.length})
          </span>
          <button
            type="button"
            onClick={() => setShowAddCat(!showAddCat)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-black text-xs font-semibold shadow-md shadow-purple-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Category</span>
          </button>
        </div>

        {/* Add Category Form */}
        {showAddCat && (
          <form
            onSubmit={handleCreateCategory}
            className="mt-3 p-4 rounded-xl bg-slate-800/80 border border-purple-500/30 space-y-3 animate-in fade-in duration-200"
          >
            <h4 className="text-xs font-bold text-purple-300">Create New Category</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Compliance & Audits"
                  required
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  File Type Scope
                </label>
                <select
                  value={newCatType}
                  onChange={(e) => setNewCatType(e.target.value as FileCategoryType)}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                >
                  <option value="ALL">ALL (Documents & Pictures)</option>
                  <option value="DOCUMENT">DOCUMENT Only</option>
                  <option value="IMAGE">IMAGE Only</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-300 mb-1">
                Description (Optional)
              </label>
              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Brief purpose of this category..."
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddCat(false)}
                className="px-3 py-1 rounded-lg text-xs text-slate-400 hover:text-black"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-black text-xs font-semibold"
              >
                Save Category
              </button>
            </div>
          </form>
        )}

        {/* Categories Tree List */}
        <div className="mt-4 space-y-2.5 max-h-96 overflow-y-auto pr-1">
          {categories.map((cat) => {
            const isExpanded = expandedCatIds.has(cat.id);
            const isEditing = editingCatId === cat.id;

            return (
              <div
                key={cat.id}
                className="rounded-xl bg-slate-800/60 border border-slate-700/60 overflow-hidden"
              >
                {/* Category Header */}
                <div className="flex items-center justify-between p-3 bg-slate-800/80">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleExpand(cat.id)}
                      className="p-1 text-slate-400 hover:text-black"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-purple-400" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      )}
                    </button>

                    <Tag className="w-4 h-4 text-purple-400 shrink-0" />

                    {isEditing ? (
                      <div className="flex items-center gap-2 flex-1 max-w-xs">
                        <input
                          type="text"
                          value={editCatName}
                          onChange={(e) => setEditCatName(e.target.value)}
                          className="px-2 py-1 bg-slate-900 border border-purple-500 rounded text-xs text-black"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEditCategory(cat.id)}
                          className="p-1 rounded bg-purple-600 text-black"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-semibold text-xs text-black truncate">
                          {cat.name}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-700/60 text-slate-300 border border-slate-600/40">
                          {cat.type}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          ({cat.file_count || 0} files)
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAddingSubcatForCatId(cat.id);
                        if (!isExpanded) toggleExpand(cat.id);
                      }}
                      className="p-1.5 rounded text-slate-400 hover:text-purple-300 hover:bg-slate-700/60 transition-colors"
                      title="Add subcategory"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCatId(cat.id);
                        setEditCatName(cat.name);
                      }}
                      className="p-1.5 rounded text-slate-400 hover:text-black hover:bg-slate-700/60 transition-colors"
                      title="Edit name"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat)}
                      disabled={(cat.file_count || 0) > 0}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      title={(cat.file_count || 0) > 0 ? "Cannot delete category with files" : "Delete category"}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subcategories */}
                {isExpanded && (
                  <div className="p-3 pt-2 bg-slate-900/60 border-t border-slate-800 space-y-2">
                    {/* Add subcategory input */}
                    {addingSubcatForCatId === cat.id && (
                      <form
                        onSubmit={(e) => handleCreateSubcategory(cat.id, e)}
                        className="flex items-center gap-2 p-2 rounded-lg bg-slate-800 border border-purple-500/40"
                      >
                        <input
                          type="text"
                          value={newSubcatName}
                          onChange={(e) => setNewSubcatName(e.target.value)}
                          placeholder="Subcategory name (e.g. NDA, Invoices)..."
                          required
                          autoFocus
                          className="flex-1 px-2.5 py-1 bg-slate-900 border border-slate-700 rounded text-xs text-black focus:outline-none focus:border-purple-500"
                        />
                        <button
                          type="submit"
                          className="px-2.5 py-1 rounded bg-purple-600 hover:bg-purple-500 text-black text-xs font-semibold"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingSubcatForCatId(null)}
                          className="p-1 text-slate-400 hover:text-black"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </form>
                    )}

                    {cat.subcategories && cat.subcategories.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {cat.subcategories.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-slate-800/40 border border-slate-700/40 text-xs"
                          >
                            <span className="text-slate-300 truncate max-w-[180px]">
                              ↳ {sub.name}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {sub.file_count !== undefined && sub.file_count > 0 && (
                                <span className="text-[10px] text-slate-500">
                                  {sub.file_count} files
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteSubcategory(sub.id, sub.name)}
                                className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                                title="Delete subcategory"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic py-1">
                        No subcategories yet. Click + to add one.
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
