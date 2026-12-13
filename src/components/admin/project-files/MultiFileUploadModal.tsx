"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Calendar,
  User,
  Folder,
  Trash2,
  FileSpreadsheet,
  FileCode,
  Tag,
} from "lucide-react";
import {
  FileCategory,
  formatBytes,
  isImageExtension,
  isDocumentExtension,
  ALL_ALLOWED_EXTENSIONS,
} from "@/types/project-files";

interface MultiFileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
  projectId?: number;
  projectsList: { id: number; title: string }[];
  categories: FileCategory[];
  initialCategoryId?: number;
  initialSubcategoryId?: number | null;
  existingPersons?: string[];
}

export const MultiFileUploadModal: React.FC<MultiFileUploadModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
  projectId: propProjectId,
  projectsList,
  categories,
  initialCategoryId,
  initialSubcategoryId,
  existingPersons = [],
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<number>(propProjectId || (projectsList[0]?.id || 0));
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(initialCategoryId || 0);
  const [selectedSubcategoryId, setSelectedSubcategoryId] = useState<number | null>(initialSubcategoryId || null);
  const [personName, setPersonName] = useState<string>("");
  const [fileDate, setFileDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [generalTitle, setGeneralTitle] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (propProjectId) {
      setSelectedProjectId(propProjectId);
    } else if (projectsList.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projectsList[0].id);
    }
  }, [propProjectId, projectsList]);

  useEffect(() => {
    if (initialCategoryId) {
      setSelectedCategoryId(initialCategoryId);
    } else if (categories.length > 0 && !selectedCategoryId) {
      setSelectedCategoryId(categories[0].id);
    }
    if (initialSubcategoryId !== undefined) {
      setSelectedSubcategoryId(initialSubcategoryId);
    }
  }, [initialCategoryId, initialSubcategoryId, categories]);

  if (!isOpen) return null;

  const currentCategory = categories.find((c) => c.id === selectedCategoryId);
  const subcategories = currentCategory?.subcategories || [];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(Array.from(e.target.files));
    }
  };

  const addFiles = (newFiles: File[]) => {
    setErrorMsg(null);
    const validFiles: File[] = [];
    const invalidExts: string[] = [];

    newFiles.forEach((f) => {
      const ext = ("." + f.name.split(".").pop()).toLowerCase();
      if ((ALL_ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
        validFiles.push(f);
      } else {
        invalidExts.push(f.name);
      }
    });

    if (invalidExts.length > 0) {
      setErrorMsg(`Ignored ${invalidExts.length} file(s) with unsupported format.`);
    }

    setFiles((prev) => [...prev, ...validFiles]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!selectedProjectId) {
      setErrorMsg("Please select a target Project.");
      return;
    }
    if (!selectedCategoryId) {
      setErrorMsg("Please select a Category.");
      return;
    }
    if (!personName.trim()) {
      setErrorMsg("Person Name is required (e.g. client or responsible team member).");
      return;
    }
    if (!fileDate) {
      setErrorMsg("Document/Photo Date is required.");
      return;
    }
    if (files.length === 0) {
      setErrorMsg("Please attach at least one file or photo.");
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(10);

      const formData = new FormData();
      files.forEach((f) => formData.append("files", f));
      formData.append("category_id", String(selectedCategoryId));
      if (selectedSubcategoryId) {
        formData.append("subcategory_id", String(selectedSubcategoryId));
      }
      formData.append("person_name", personName.trim());
      formData.append("file_date", fileDate);
      if (generalTitle.trim()) formData.append("title", generalTitle.trim());
      if (notes.trim()) formData.append("notes", notes.trim());

      setUploadProgress(40);

      const res = await fetch(`/api/projects/${selectedProjectId}/files/upload`, {
        method: "POST",
        body: formData,
      });

      setUploadProgress(80);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Upload failed. Please check file sizes and formats.");
      }

      setUploadProgress(100);
      onUploadSuccess();
      onClose();
    } catch (err: any) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "Failed to upload files.");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const getFileIcon = (fileName: string) => {
    const ext = ("." + fileName.split(".").pop()).toLowerCase();
    if (isImageExtension(ext)) return <ImageIcon className="w-5 h-5 text-purple-400" />;
    if ([".xls", ".xlsx", ".csv"].includes(ext)) return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    if ([".zip", ".rar"].includes(ext)) return <Folder className="w-5 h-5 text-amber-400" />;
    return <FileText className="w-5 h-5 text-blue-400" />;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-6 text-slate-100 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-black">Upload Project Documents & Pictures</h2>
              <p className="text-xs text-slate-400">
                Organized under Category → Subcategory with Person Name & Date tagging
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isUploading}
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

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Target Project */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Target Project <span className="text-rose-400">*</span>
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(Number(e.target.value))}
                disabled={!!propProjectId || isUploading}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 disabled:opacity-60"
              >
                {projectsList.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} (ID: {p.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Document / Photo Date */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                Document / Photo Date <span className="text-rose-400">*</span>
              </label>
              <input
                type="date"
                value={fileDate}
                onChange={(e) => setFileDate(e.target.value)}
                disabled={isUploading}
                required
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-purple-400" />
                Category <span className="text-rose-400">*</span>
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => {
                  const catId = Number(e.target.value);
                  setSelectedCategoryId(catId);
                  setSelectedSubcategoryId(null);
                }}
                disabled={isUploading}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            {/* Subcategory */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Subcategory (Optional)
              </label>
              <select
                value={selectedSubcategoryId || ""}
                onChange={(e) => setSelectedSubcategoryId(e.target.value ? Number(e.target.value) : null)}
                disabled={isUploading || subcategories.length === 0}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-purple-500 disabled:opacity-50"
              >
                <option value="">-- No Subcategory --</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Person Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-400" />
                Person Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                placeholder="e.g. Devsinh Vaghela, Rajesh Patel, Client Director"
                disabled={isUploading}
                required
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              {existingPersons.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  <span className="text-[10px] text-slate-500">Quick suggestions:</span>
                  {existingPersons.slice(0, 4).map((name) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => setPersonName(name)}
                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-blue-300 border border-slate-700 transition-colors"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Common Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Title / Heading (Optional)
              </label>
              <input
                type="text"
                value={generalTitle}
                onChange={(e) => setGeneralTitle(e.target.value)}
                placeholder="Defaults to original file names if empty"
                disabled={isUploading}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Internal Notes / Remarks (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Signed on-site during kickoff demo"
              disabled={isUploading}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Drag and Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? "border-blue-500 bg-blue-500/10"
                : "border-slate-700 hover:border-slate-600 bg-slate-800/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileInput}
              className="hidden"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.ppt,.pptx,.txt,.zip,.jpg,.jpeg,.png,.webp"
            />
            <UploadCloud className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-200">
              Drag & Drop files or photos here, or <span className="text-blue-400 underline">browse</span>
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              Supports Documents (.pdf, .docx, .xlsx, .csv, .zip) up to 50MB and Pictures (.jpg, .png, .webp) up to 25MB
            </p>
          </div>

          {/* Attached Files List */}
          {files.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span>Selected Files ({files.length})</span>
                <span>
                  Total: {formatBytes(files.reduce((acc, f) => acc + f.size, 0))}
                </span>
              </div>
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs"
                >
                  <div className="flex items-center gap-2.5 truncate max-w-md">
                    {getFileIcon(file.name)}
                    <span className="text-slate-200 truncate">{file.name}</span>
                    <span className="text-slate-500 text-[11px] shrink-0">
                      ({formatBytes(file.size)})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    disabled={isUploading}
                    className="p-1 text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>Uploading and hashing files...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-black hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploading || files.length === 0}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-black text-xs font-semibold shadow-lg shadow-blue-500/20 transition-all"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading {files.length} File(s)...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Upload {files.length} File(s)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
