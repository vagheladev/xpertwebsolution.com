"use client";

import React, { useEffect, useState } from "react";
import {
  FolderArchive,
  ShieldCheck,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  X,
} from "lucide-react";

interface BackupsFolderViewProps {
  actorId?: number | string | null;
  onNotify?: (msg: string) => void;
}

function formatSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function BackupsFolderView({ actorId, onNotify }: BackupsFolderViewProps) {
  const [directoryPath, setDirectoryPath] = useState("/var/www/xpertwebsolution.com/.xws-backups");
  const [files, setFiles] = useState<Array<{ name: string; sizeBytes: number; modifiedAt: string }>>([]);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const showMsg = (type: "ok" | "err", text: string) => {
    setBanner({ type, text });
    if (onNotify && type === "ok") onNotify(text);
    setTimeout(() => setBanner(null), 6000);
  };

  const fetchFilesList = async () => {
    if (!actorId) return;
    setBusy(true);
    try {
      const r = await fetch("/api/admin/backups-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list_files", actorId }),
      });
      const d = await r.json();
      if (d.success) {
        setFiles(d.files || []);
        if (d.directory) setDirectoryPath(d.directory);
      } else {
        showMsg("err", d.message || "Failed to list backups.");
      }
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    fetchFilesList();
  }, [actorId]);

  const handleFinalConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const r = await fetch("/api/admin/backups-folder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_file",
          actorId,
          fileName: deleteTarget,
        }),
      });
      const d = await r.json();
      if (d.success) {
        showMsg("ok", d.message);
        setDeleteTarget(null);
        await fetchFilesList();
      } else {
        showMsg("err", d.message || "Delete failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Settings &rarr; Backups</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <FolderArchive className="w-5 h-5 text-indigo-600" />
            <span>Backups Folder Manager</span>
          </h2>
          <p className="text-xs text-slate-600 mt-0.5 font-mono">{directoryPath}</p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={fetchFilesList}
          className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busy ? "animate-spin" : ""}`} />
          <span>Refresh List</span>
        </button>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            banner.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {banner.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold">File Name</th>
                <th className="py-3 px-4 font-bold">Size</th>
                <th className="py-3 px-4 font-bold">Modified Date</th>
                <th className="py-3 px-4 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {files.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-500">
                    {busy ? "Loading backup files..." : `No backup files found in ${directoryPath}.`}
                  </td>
                </tr>
              ) : (
                files.map((f) => (
                  <tr key={f.name} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{f.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-700">{formatSize(f.sizeBytes)}</td>
                    <td className="py-3 px-4 text-slate-600">
                      {new Date(f.modifiedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(f.name)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Direct Confirm Delete Modal (No 2FA) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-600" />
                <span>Delete Backup File</span>
              </h4>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono font-bold text-slate-900 break-all">
              {deleteTarget}
            </div>

            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold">
              Click <strong>Confirm delete</strong> below to permanently delete this file from disk.
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleFinalConfirmDelete}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {busy ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
