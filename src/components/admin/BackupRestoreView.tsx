"use client";

import React, { useEffect, useState } from "react";
import {
  HardDriveDownload,
  Database,
  FolderArchive,
  Play,
  RefreshCw,
  Trash2,
  RotateCcw,
  ShieldCheck,
  Clock,
  Mail,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Save,
  FlaskConical,
  Download,
} from "lucide-react";

interface BackupRestoreViewProps {
  actorId?: number | string | null;
  isSuperAdmin: boolean;
  onNotify?: (msg: string) => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDateTime(d: any): string {
  if (!d) return "Never";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  return dt.toLocaleString();
}

export function BackupRestoreView({ actorId, isSuperAdmin, onNotify }: BackupRestoreViewProps) {
  const [loading, setLoading] = useState(true);
  const [runningBackup, setRunningBackup] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [testingRestoreId, setTestingRestoreId] = useState<number | null>(null);
  const [backups, setBackups] = useState<any[]>([]);
  const [restoreLogs, setRestoreLogs] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Settings form state
  const [enabled, setEnabled] = useState(true);
  const [frequency, setFrequency] = useState<"daily" | "weekly" | "monthly">("daily");
  const [time, setTime] = useState("00:00");
  const [notificationEmail, setNotificationEmail] = useState("");
  const [attachmentLimitMb, setAttachmentLimitMb] = useState(15);
  const [retentionDailyDays, setRetentionDailyDays] = useState(30);
  const [retentionWeeklyWeeks, setRetentionWeeklyWeeks] = useState(12);
  const [retentionMonthlyMonths, setRetentionMonthlyMonths] = useState(12);

  // Restore Modal state
  const [restoreModalBackup, setRestoreModalBackup] = useState<any | null>(null);
  const [restoreScope, setRestoreScope] = useState<"database" | "project" | "full">("database");
  const [restoreConfirmText, setRestoreConfirmText] = useState("");
  const [restoring, setRestoring] = useState(false);

  const notify = (type: "ok" | "err", text: string) => {
    setStatusMsg({ type, text });
    if (onNotify && type === "ok") onNotify(text);
    setTimeout(() => setStatusMsg(null), 6000);
  };

  const fetchBackups = async () => {
    if (!actorId || !isSuperAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/backups?actorId=${encodeURIComponent(String(actorId))}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.success) {
        setBackups(data.backups || []);
        setRestoreLogs(data.restoreLogs || []);
        setSummary(data.summary || null);
        if (data.settings) {
          setEnabled(Boolean(data.settings.enabled));
          setFrequency(data.settings.frequency || "daily");
          setTime(data.settings.time || "00:00");
          setNotificationEmail(data.settings.notificationEmail || "");
          setAttachmentLimitMb(Number(data.settings.attachmentLimitMb || 15));
          setRetentionDailyDays(Number(data.settings.retentionDailyDays || 30));
          setRetentionWeeklyWeeks(Number(data.settings.retentionWeeklyWeeks || 12));
          setRetentionMonthlyMonths(Number(data.settings.retentionMonthlyMonths || 12));
        }
      } else {
        notify("err", data.error || "Failed to load backups.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Failed to load backups.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, [actorId, isSuperAdmin]);

  if (!isSuperAdmin) {
    return (
      <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center space-y-3">
        <Lock className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-lg font-extrabold text-slate-900">Super Admin Access Required</h3>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Only Super Admin accounts can view, download, delete, or restore encrypted project and database backups.
        </p>
      </div>
    );
  }

  const handleRunBackupNow = async (backupType: "full" | "project" | "database" = "full") => {
    setRunningBackup(true);
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "run_backup_now",
          actorId,
          backupType,
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify(
          "ok",
          `Verified ${backupType} backup (${data.backupUid}) created! ${data.emailSent ? "Email notification sent." : ""}`
        );
        await fetchBackups();
      } else {
        notify("err", data.error || "Backup failed.");
        await fetchBackups();
      }
    } catch (err: any) {
      notify("err", err?.message || "Backup request failed.");
    } finally {
      setRunningBackup(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_settings",
          actorId,
          enabled,
          frequency,
          time,
          notificationEmail,
          attachmentLimitMb,
          retentionDailyDays,
          retentionWeeklyWeeks,
          retentionMonthlyMonths,
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", "Backup schedule & retention settings saved!");
        await fetchBackups();
      } else {
        notify("err", data.error || "Failed to save settings.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Error saving settings.");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleDeleteBackup = async (bkp: any) => {
    if (!confirm(`Delete backup ${bkp.backup_uid}? This removes the archived files from disk.`)) return;
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_backup", actorId, backupId: bkp.id }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", "Backup deleted.");
        await fetchBackups();
      } else {
        notify("err", data.error || "Could not delete backup.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Delete failed.");
    }
  };

  const handleTestRestoreDb = async (bkp: any) => {
    setTestingRestoreId(bkp.id);
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_restore_db", actorId, backupId: bkp.id }),
      });
      const data = await res.json();
      if (data.success) {
        notify(
          "ok",
          `Test DB Restore PASSED: ${data.restoredTables}/${data.origTables} tables & ${data.restoredRows} rows verified in isolated test database.`
        );
      } else {
        notify("err", data.error || "Test DB restore failed.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Test restore error.");
    } finally {
      setTestingRestoreId(null);
    }
  };

  const handleConfirmRestore = async () => {
    if (!restoreModalBackup) return;
    if (restoreConfirmText !== "RESTORE") {
      notify("err", "Please type RESTORE to confirm.");
      return;
    }
    setRestoring(true);
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "restore_backup",
          actorId,
          backupId: restoreModalBackup.id,
          scope: restoreScope,
          confirmText: restoreConfirmText,
        }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", `Restore completed! ${data.details}`);
        setRestoreModalBackup(null);
        setRestoreConfirmText("");
        await fetchBackups();
      } else {
        notify("err", data.error || "Restore failed.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Restore error.");
    } finally {
      setRestoring(false);
    }
  };

  const handleRunRetention = async () => {
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_retention", actorId }),
      });
      const data = await res.json();
      if (data.success) {
        notify("ok", `Retention cleanup complete. Removed ${data.deletedCount} expired backup(s).`);
        await fetchBackups();
      } else {
        notify("err", data.error || "Retention cleanup failed.");
      }
    } catch (err: any) {
      notify("err", err?.message || "Retention cleanup error.");
    }
  };

  const downloadUrl = (backupId: number, kind: "project" | "database" | "complete") =>
    `/api/admin/backups/download?backupId=${backupId}&kind=${kind}&actorId=${encodeURIComponent(String(actorId || ""))}`;

  return (
    <div className="space-y-6 max-w-7xl pb-16">
      {/* Banner */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-700 font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Settings &rarr; Backup &amp; Restore (Super Admin Only)</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900">
            Automated Daily Full Project &amp; Database Backup
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            AES-256-GCM encrypted at-rest backups of source code, public uploads, and complete MySQL schema/data with integrity verification &amp; pre-restore safety snapshots.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={runningBackup}
            onClick={() => handleRunBackupNow("full")}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{runningBackup ? "Running Backup..." : "Run Full Backup Now"}</span>
          </button>
          <button
            type="button"
            disabled={runningBackup}
            onClick={handleRunRetention}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Retention Cleanup</span>
          </button>
          <button
            type="button"
            onClick={fetchBackups}
            className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2.5 ${
            statusMsg.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Last Successful</div>
          <div className="text-xs font-extrabold text-slate-900 mt-1">
            {formatDateTime(summary?.lastSuccessDate)}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Next Scheduled</div>
          <div className="text-xs font-extrabold text-indigo-700 mt-1">
            {summary?.nextScheduledBackup || "Daily at 00:00"}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Project Status</div>
          <div className="text-xs font-extrabold text-emerald-700 uppercase mt-1">
            {summary?.projectStatus || "none"}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Database Status</div>
          <div className="text-xs font-extrabold text-emerald-700 uppercase mt-1">
            {summary?.databaseStatus || "none"}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Storage Used</div>
          <div className="text-sm font-black text-slate-900 mt-1">
            {formatBytes(summary?.totalStorageBytes || 0)}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase">Available Backups</div>
          <div className="text-sm font-black text-slate-900 mt-1">
            {summary?.availableCount ?? 0} Verified
          </div>
        </div>
      </div>

      {/* Schedule, Notification & Retention Settings */}
      <form
        onSubmit={handleSaveSettings}
        className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>Automatic Schedule, Email &amp; Retention Policy</span>
            </h3>
            <p className="text-xs text-slate-500">
              Configure automatic cron schedule (default 12:00 AM daily), email attachment threshold, and retention limits.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-800 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            <span>Automatic Backup Enabled</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Schedule Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly (Sundays)</option>
              <option value="monthly">Monthly (1st of Month)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Backup Time (Server TZ)</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
              <Mail className="w-3.5 h-3.5 text-indigo-600" />
              <span>Notification Email</span>
            </label>
            <input
              type="email"
              value={notificationEmail}
              onChange={(e) => setNotificationEmail(e.target.value)}
              placeholder="admin@xpertwebsolution.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Email Attachment Limit (MB)</label>
            <input
              type="number"
              min={1}
              max={25}
              value={attachmentLimitMb}
              onChange={(e) => setAttachmentLimitMb(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Keep Daily Backups (Days)</label>
            <input
              type="number"
              min={1}
              value={retentionDailyDays}
              onChange={(e) => setRetentionDailyDays(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Keep Weekly Backups (Weeks)</label>
            <input
              type="number"
              min={1}
              value={retentionWeeklyWeeks}
              onChange={(e) => setRetentionWeeklyWeeks(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Keep Monthly Backups (Months)</label>
            <input
              type="number"
              min={1}
              value={retentionMonthlyMonths}
              onChange={(e) => setRetentionMonthlyMonths(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="w-full px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savingSettings ? "Saving..." : "Save Backup Settings"}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Backup History Table */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <HardDriveDownload className="w-4 h-4 text-indigo-600" />
              <span>Backup History &amp; Downloads</span>
            </h3>
            <p className="text-xs text-slate-500">
              All backups are AES-256-GCM encrypted at rest and verified with CRC32 + SHA-256 checksums.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold">Date / Backup ID</th>
                <th className="py-3 px-4 font-bold">Type</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Project Archive</th>
                <th className="py-3 px-4 font-bold">Database Dump</th>
                <th className="py-3 px-4 font-bold">Downloads</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {backups.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    {loading ? "Loading backup history..." : "No backups yet. Click 'Run Full Backup Now' to create your first verified backup."}
                  </td>
                </tr>
              ) : (
                backups.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-extrabold text-slate-900">{formatDateTime(b.created_at)}</div>
                      <div className="text-[11px] font-mono text-slate-500">{b.backup_uid}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-bold uppercase text-[10px]">
                        {b.schedule_type} / {b.backup_type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                          b.status === "verified"
                            ? "bg-emerald-100 text-emerald-800"
                            : b.status === "failed"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {b.status}
                      </span>
                      {b.email_sent ? (
                        <div className="text-[10px] text-slate-500 mt-0.5">Emailed: {b.email_recipient}</div>
                      ) : null}
                      {b.error_message ? (
                        <div className="text-[10px] text-rose-600 mt-0.5 max-w-xs truncate" title={b.error_message}>
                          {b.error_message}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 px-4">
                      {b.project_size_bytes > 0 ? (
                        <div>
                          <div className="font-bold text-slate-900">{formatBytes(b.project_size_bytes)}</div>
                          <div className="text-[10px] text-slate-500">{b.project_files_count} files</div>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {b.database_size_bytes > 0 ? (
                        <div>
                          <div className="font-bold text-slate-900">{formatBytes(b.database_size_bytes)}</div>
                          <div className="text-[10px] text-slate-500">
                            {b.database_tables_count} tables &bull; {Number(b.database_rows_count || 0).toLocaleString()} rows
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {b.status === "verified" ? (
                        <div className="flex flex-wrap gap-1.5">
                          {b.project_size_bytes > 0 && (
                            <a
                              href={downloadUrl(b.id, "project")}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center gap-1"
                              title="Download Project Backup (.zip)"
                            >
                              <FolderArchive className="w-3 h-3" />
                              <span>Project</span>
                            </a>
                          )}
                          {b.database_size_bytes > 0 && (
                            <a
                              href={downloadUrl(b.id, "database")}
                              className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 font-bold inline-flex items-center gap-1"
                              title="Download Database Backup (.sql)"
                            >
                              <Database className="w-3 h-3" />
                              <span>SQL</span>
                            </a>
                          )}
                          {b.complete_size_bytes > 0 && (
                            <a
                              href={downloadUrl(b.id, "complete")}
                              className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold inline-flex items-center gap-1"
                              title="Download Complete Backup (.zip)"
                            >
                              <Download className="w-3 h-3" />
                              <span>Full</span>
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {b.status === "verified" && b.database_size_bytes > 0 && (
                          <button
                            type="button"
                            disabled={testingRestoreId === b.id}
                            onClick={() => handleTestRestoreDb(b)}
                            className="px-2.5 py-1 rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            title="Test Database Restore in isolated temporary database"
                          >
                            <FlaskConical className="w-3 h-3" />
                            <span>{testingRestoreId === b.id ? "Testing..." : "Test DB"}</span>
                          </button>
                        )}
                        {b.status === "verified" && (
                          <button
                            type="button"
                            onClick={() => {
                              setRestoreModalBackup(b);
                              setRestoreScope(b.complete_size_bytes > 0 ? "database" : "database");
                              setRestoreConfirmText("");
                            }}
                            className="px-2.5 py-1 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold inline-flex items-center gap-1 cursor-pointer"
                            title="Restore from this backup"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restore</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteBackup(b)}
                          className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                          title="Delete Backup"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restore Activity Logs */}
      {restoreLogs.length > 0 && (
        <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900">Recent Restore Activity Logs</h3>
          <div className="space-y-2">
            {restoreLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900 uppercase">{log.restore_scope}</span> restore from Backup #{log.backup_id}{" "}
                  {log.safety_backup_id ? `(Pre-Restore Safety Backup #${log.safety_backup_id})` : ""}
                  <div className="text-[11px] text-slate-600 mt-0.5">{log.details}</div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      log.status === "completed" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {log.status}
                  </span>
                  <div className="text-[10px] text-slate-500 mt-0.5">{formatDateTime(log.created_at)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {restoreModalBackup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-700 font-extrabold text-base">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Backup Restore</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Before restoring <strong>{restoreModalBackup.backup_uid}</strong>, the system will automatically create a{" "}
              <strong>pre-restore safety backup</strong> of your current live database and project files.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Restore Scope</label>
              <select
                value={restoreScope}
                onChange={(e) => setRestoreScope(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
              >
                <option value="database">Database Only</option>
                <option value="project">Project Files Only</option>
                <option value="full">Complete (Project + Database)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Type <span className="font-mono text-rose-700">RESTORE</span> to confirm
              </label>
              <input
                type="text"
                value={restoreConfirmText}
                onChange={(e) => setRestoreConfirmText(e.target.value)}
                placeholder="RESTORE"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono bg-white text-slate-900"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={restoring}
                onClick={() => setRestoreModalBackup(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={restoring || restoreConfirmText !== "RESTORE"}
                onClick={handleConfirmRestore}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {restoring ? "Restoring..." : "Create Safety Backup & Restore"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
