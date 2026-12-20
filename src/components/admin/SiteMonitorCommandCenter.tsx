"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Plus,
  Edit3,
  Trash2,
  Power,
  RefreshCw,
  Mail,
  Send,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Download,
  Play,
  Filter,
  X,
} from "lucide-react";

interface SiteMonitorCommandCenterProps {
  actorId?: number | string | null;
  actorName?: string;
  onNotify?: (msg: string) => void;
  onSitesUpdated?: () => void;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function fmtDate(d: any): string {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return String(d);
  return dt.toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
}

function fmtDiff(sec: any): string {
  if (sec === null || sec === undefined) return "—";
  const n = Number(sec);
  if (isNaN(n)) return "—";
  const sign = n >= 0 ? "+" : "-";
  const abs = Math.abs(n);
  if (abs < 60) return `${sign}${abs}s`;
  const mins = Math.floor(abs / 60);
  const rem = abs % 60;
  return `${sign}${mins}m ${rem}s`;
}

export function SiteMonitorCommandCenter({
  actorId,
  actorName,
  onNotify,
  onSitesUpdated,
}: SiteMonitorCommandCenterProps) {
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(false);
  const [sites, setSites] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [queue, setQueue] = useState<any[]>([]);
  const [dashboard, setDashboard] = useState<any>({});
  const [statusBanner, setStatusBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Add / Edit Website Modal or Form
  const [siteModalOpen, setSiteModalOpen] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<number | null>(null);
  const [siteName, setSiteName] = useState("");
  const [baseUrl, setBaseUrl] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [reportFrequency, setReportFrequency] = useState<"daily" | "weekly" | "monthly">("daily");
  const [reportWeekday, setReportWeekday] = useState(1);
  const [reportMonthDay, setReportMonthDay] = useState(1);
  const [reportSendTime, setReportSendTime] = useState("23:15");
  const [reportWindowMinutes, setReportWindowMinutes] = useState(45);
  const [timezone, setTimezone] = useState("Asia/Kolkata");

  // Rate limits
  const [dailyLimit, setDailyLimit] = useState(400);
  const [hourlyLimit, setHourlyLimit] = useState(50);
  const [minIntervalSec, setMinIntervalSec] = useState(90);

  // Queue Filters
  const [filterSiteStatus, setFilterSiteStatus] = useState("");
  const [filterFrequency, setFilterFrequency] = useState("");
  const [filterEmailStatus, setFilterEmailStatus] = useState("");
  const [filterDateFrom, setFilterDateFrom] = useState("");
  const [filterDateTo, setFilterDateTo] = useState("");
  const [filterClientSearch, setFilterClientSearch] = useState("");

  // Duplicate Resend Confirmation Modal
  const [resendConfirmModal, setResendConfirmModal] = useState<{
    queueId?: number;
    siteId?: number;
    message: string;
  } | null>(null);

  const notify = (type: "ok" | "err", text: string) => {
    setStatusBanner({ type, text });
    if (onNotify && type === "ok") onNotify(text);
    setTimeout(() => setStatusBanner(null), 6000);
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filterSiteStatus) qs.set("siteStatus", filterSiteStatus);
      if (filterFrequency) qs.set("frequency", filterFrequency);
      if (filterEmailStatus) qs.set("emailStatus", filterEmailStatus);
      if (filterDateFrom) qs.set("dateFrom", filterDateFrom);
      if (filterDateTo) qs.set("dateTo", filterDateTo);
      if (filterClientSearch.trim()) qs.set("clientSearch", filterClientSearch.trim());

      const r = await fetch(`/api/site-monitor?${qs.toString()}`, { cache: "no-store" });
      const d = await r.json();
      if (d.success) {
        setSites(d.sites || []);
        setReports(d.reports || []);
        setQueue(d.queue || []);
        setDashboard(d.dashboard || {});
        if (d.rateSettings) {
          setDailyLimit(Number(d.rateSettings.dailyLimit || 400));
          setHourlyLimit(Number(d.rateSettings.hourlyLimit || 50));
          setMinIntervalSec(Number(d.rateSettings.minIntervalSec || 90));
        }
      }
    } catch (err: any) {
      notify("err", err?.message || "Failed to load site monitor data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [filterSiteStatus, filterFrequency, filterEmailStatus, filterDateFrom, filterDateTo, filterClientSearch]);

  const openAddModal = () => {
    setEditingSiteId(null);
    setSiteName("");
    setBaseUrl("");
    setClientName("");
    setClientEmail("");
    setIsActive(true);
    setReportFrequency("daily");
    setReportWeekday(1);
    setReportMonthDay(1);
    setReportSendTime("23:15");
    setReportWindowMinutes(45);
    setTimezone("Asia/Kolkata");
    setSiteModalOpen(true);
  };

  const openEditModal = (s: any) => {
    setEditingSiteId(s.id);
    setSiteName(s.site_name || "");
    setBaseUrl(s.base_url || "");
    setClientName(s.client_name || "");
    setClientEmail(s.client_email || "");
    setIsActive(Number(s.is_active) === 1);
    setReportFrequency((s.report_frequency || "daily") as any);
    setReportWeekday(Number(s.report_weekday ?? 1));
    setReportMonthDay(Number(s.report_month_day ?? 1));
    setReportSendTime(s.report_send_time || "23:15");
    setReportWindowMinutes(Number(s.report_window_minutes ?? 45));
    setTimezone(s.timezone || "Asia/Kolkata");
    setSiteModalOpen(true);
  };

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: editingSiteId ? "edit_site" : "add_site",
          id: editingSiteId,
          actorId,
          actorName,
          siteName,
          baseUrl,
          clientName,
          clientEmail,
          isActive,
          reportFrequency,
          reportWeekday,
          reportMonthDay,
          reportSendTime,
          reportWindowMinutes,
          timezone,
        }),
      });
      const d = await r.json();
      if (d.success) {
        notify("ok", d.message || "Website saved.");
        setSiteModalOpen(false);
        await fetchAll();
        onSitesUpdated?.();
      } else {
        notify("err", d.message || "Failed to save website.");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleActive = async (s: any) => {
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_active",
          actorId,
          actorName,
          id: s.id,
          isActive: Number(s.is_active) !== 1,
        }),
      });
      const d = await r.json();
      if (d.success) {
        notify("ok", d.message);
        await fetchAll();
        onSitesUpdated?.();
      } else {
        notify("err", d.message || "Failed to update status.");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleDeleteSite = async (s: any) => {
    if (!confirm(`Delete monitored website "${s.site_name}"?`)) return;
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_site", actorId, actorName, id: s.id }),
      });
      const d = await r.json();
      if (d.success) {
        notify("ok", d.message);
        await fetchAll();
        onSitesUpdated?.();
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleRunAction = async (action: "run_audit_only" | "run_audit" | "process_queue", siteId?: number) => {
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, actorId, actorName, siteId }),
      });
      const d = await r.json();
      if (d.success) {
        notify(
          "ok",
          d.message ||
            (action === "process_queue"
              ? `Queue processed: ${d.sentCount || 0} sent, ${d.postponedCount || 0} postponed.`
              : "Action completed.")
        );
        await fetchAll();
      } else {
        notify("err", d.message || "Action failed.");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleResend = async (opts: { queueId?: number; siteId?: number; confirmResend?: boolean }) => {
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend_report",
          actorId,
          actorName,
          queueId: opts.queueId,
          siteId: opts.siteId,
          confirmResend: Boolean(opts.confirmResend),
        }),
      });
      const d = await r.json();
      if (d.requiresConfirmation) {
        setResendConfirmModal({
          queueId: opts.queueId,
          siteId: opts.siteId,
          message: d.message,
        });
      } else if (d.success) {
        setResendConfirmModal(null);
        notify("ok", d.message || "Report resent.");
        await fetchAll();
      } else {
        notify("err", d.message || "Resend failed.");
      }
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveRateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      const r = await fetch("/api/site-monitor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save_rate_settings",
          actorId,
          actorName,
          dailyLimit,
          hourlyLimit,
          minIntervalSec,
        }),
      });
      const d = await r.json();
      if (d.success) notify("ok", d.message);
      else notify("err", d.message || "Failed to save limits.");
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            <span>Site Health &amp; 11 PM Audit — Client Monitoring &amp; Email Queue</span>
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            Automated 11:00 PM health/SSL/domain/SEO audits with separate Daily/Weekly/Monthly randomized email delivery, Gmail rate limits &amp; duplicate prevention.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Client Website</span>
          </button>
          <button
            type="button"
            disabled={busyAction}
            onClick={() => handleRunAction("run_audit_only")}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Audit &amp; Schedule Queue</span>
          </button>
          <button
            type="button"
            disabled={busyAction}
            onClick={() => handleRunAction("process_queue")}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Process Email Queue</span>
          </button>
          <button
            type="button"
            onClick={fetchAll}
            className="px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusBanner.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {statusBanner.type === "ok" ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* 11 Dashboard KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Total Monitored", val: dashboard.totalWebsites ?? 0 },
          { label: "Active Websites", val: dashboard.activeWebsites ?? 0, cls: "text-emerald-700" },
          { label: "Inactive Websites", val: dashboard.inactiveWebsites ?? 0, cls: "text-slate-500" },
          { label: "Healthy Websites", val: dashboard.healthyWebsites ?? 0, cls: "text-emerald-700" },
          { label: "With Issues", val: dashboard.issueWebsites ?? 0, cls: "text-rose-700" },
          { label: "Last Audit", val: fmtDate(dashboard.lastAuditCompleted), small: true },
          { label: "Scheduled Today", val: dashboard.reportsScheduledToday ?? 0, cls: "text-indigo-700" },
          { label: "Emails Sent Today", val: dashboard.emailsSentToday ?? 0, cls: "text-emerald-700" },
          { label: "Emails Pending", val: dashboard.emailsPending ?? 0, cls: "text-amber-700" },
          { label: "Emails Failed", val: dashboard.emailsFailed ?? 0, cls: "text-rose-700" },
          { label: "Next Scheduled Email", val: fmtDate(dashboard.nextScheduledEmail), small: true, span: true },
        ].map((k, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-2xl bg-white border border-slate-200 shadow-2xs ${
              k.span ? "col-span-2" : ""
            }`}
          >
            <div className="text-[10px] font-bold uppercase text-slate-500">{k.label}</div>
            <div className={`${k.small ? "text-xs" : "text-lg"} font-black mt-1 ${k.cls || "text-slate-900"}`}>
              {k.val}
            </div>
          </div>
        ))}
      </div>

      {/* Gmail / SMTP Queue Rate Limits */}
      <form
        onSubmit={handleSaveRateSettings}
        className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Daily Gmail/SMTP Limit</label>
          <input
            type="number"
            min={1}
            value={dailyLimit}
            onChange={(e) => setDailyLimit(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Hourly Email Limit</label>
          <input
            type="number"
            min={1}
            value={hourlyLimit}
            onChange={(e) => setHourlyLimit(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Min Interval Between Emails (sec)</label>
          <input
            type="number"
            min={10}
            value={minIntervalSec}
            onChange={(e) => setMinIntervalSec(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
          />
        </div>
        <button
          type="submit"
          disabled={busyAction}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          Save Rate Limits
        </button>
      </form>

      {/* Monitored Websites Table */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-sm font-extrabold text-slate-900">
            Monitored Client Websites ({sites.length})
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold">Client / Website</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Schedule</th>
                <th className="py-3 px-4 font-bold">Health / SSL / Domain</th>
                <th className="py-3 px-4 font-bold">Last Audit &amp; Email</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sites.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4">
                    <div className="font-extrabold text-slate-900">{s.site_name}</div>
                    <div className="text-[11px] text-blue-700 font-mono">{s.base_url}</div>
                    <div className="text-[11px] text-slate-500">
                      {s.client_name || "—"} &bull; {s.client_email || "No email"}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        Number(s.is_active) === 1
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {Number(s.is_active) === 1 ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold capitalize text-slate-900">
                      {s.report_frequency || "daily"} @ {s.report_send_time || "23:15"}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Window: +{s.report_window_minutes || 45}m ({s.timezone || "Asia/Kolkata"})
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.last_status === "ALL_OK"
                            ? "bg-emerald-100 text-emerald-800"
                            : s.last_status === "NEEDS_ATTENTION"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {s.last_status || "Pending"} ({s.last_health_score ?? "—"}%)
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-1">
                      SSL: {s.ssl_days_remaining != null ? `${s.ssl_days_remaining}d` : "—"} &bull; Domain:{" "}
                      {s.domain_days_remaining != null ? `${s.domain_days_remaining}d` : "—"}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[11px] text-slate-600 space-y-0.5">
                    <div>Audit: {fmtDate(s.last_checked_at)}</div>
                    <div>Sent: {fmtDate(s.last_report_sent_at)}</div>
                    <div className="text-indigo-700 font-semibold">Next: {fmtDate(s.next_scheduled_email_at)}</div>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleRunAction("run_audit_only", s.id)}
                      className="px-2 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
                      title="Run Health Audit"
                    >
                      Audit
                    </button>
                    <button
                      type="button"
                      disabled={busyAction}
                      onClick={() => handleResend({ siteId: s.id })}
                      className="px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer"
                      title="Send / Resend Report Email"
                    >
                      Send
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(s)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(s)}
                      className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                      title={Number(s.is_active) === 1 ? "Deactivate" : "Activate"}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                    {!s.is_own_site && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSite(s)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Email Sending Status, Queue & Advance/Reverse Time Tracking */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-600" />
              <span>Email Delivery Status, History &amp; Advance/Reverse Time Tracking ({queue.length})</span>
            </h4>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <select
              value={filterSiteStatus}
              onChange={(e) => setFilterSiteStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            >
              <option value="">All Websites</option>
              <option value="active">Active Websites</option>
              <option value="inactive">Inactive Websites</option>
            </select>
            <select
              value={filterFrequency}
              onChange={(e) => setFilterFrequency(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            >
              <option value="">All Frequencies</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <select
              value={filterEmailStatus}
              onChange={(e) => setFilterEmailStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            >
              <option value="">All Email Statuses</option>
              <option value="sent">Sent</option>
              <option value="pending">Pending</option>
              <option value="postponed">Postponed</option>
              <option value="failed">Failed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              value={filterDateFrom}
              onChange={(e) => setFilterDateFrom(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            />
            <input
              type="date"
              value={filterDateTo}
              onChange={(e) => setFilterDateTo(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            />
            <input
              type="text"
              value={filterClientSearch}
              onChange={(e) => setFilterClientSearch(e.target.value)}
              placeholder="Client / email..."
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-bold">Client / Recipient</th>
                <th className="py-3 px-4 font-bold">Period &amp; Flags</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold">Scheduled vs Actual Time</th>
                <th className="py-3 px-4 font-bold">Previous / Next Tracking</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {queue.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No email queue records match your filters.
                  </td>
                </tr>
              ) : (
                queue.map((q) => (
                  <tr key={q.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-extrabold text-slate-900">{q.site_name || `Site #${q.site_id}`}</div>
                      <div className="text-[11px] font-mono text-slate-600">{q.recipient_email}</div>
                    </td>
                    <td className="py-3 px-4 text-[11px]">
                      <div className="font-bold uppercase text-slate-800">
                        {q.report_frequency} &bull; {q.report_period_key}
                      </div>
                      <div className="text-slate-500">
                        Scheduled: {q.email_scheduled ? "Yes" : "No"} | Sent: {q.email_sent ? "Yes" : "No"}
                        {q.is_manual_resend ? " (Manual)" : ""}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          q.status === "sent"
                            ? "bg-emerald-100 text-emerald-800"
                            : q.status === "failed"
                            ? "bg-rose-100 text-rose-800"
                            : q.status === "cancelled"
                            ? "bg-slate-200 text-slate-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {q.status}
                      </span>
                      {q.error_message && (
                        <div className="text-[10px] text-rose-600 mt-1 max-w-xs truncate" title={q.error_message}>
                          {q.error_message}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[11px] space-y-0.5">
                      <div>Official: {fmtDate(q.official_scheduled_at)}</div>
                      <div>Slot: {fmtDate(q.randomized_send_at)}</div>
                      <div className="font-semibold text-emerald-700">Actual: {fmtDate(q.actual_sent_at)}</div>
                      <div className="font-mono text-indigo-700">Diff: {fmtDiff(q.time_diff_seconds)}</div>
                    </td>
                    <td className="py-3 px-4 text-[11px] space-y-0.5 text-slate-600">
                      <div>Prev Sched: {fmtDate(q.previous_scheduled_at)}</div>
                      <div>Prev Sent: {fmtDate(q.previous_sent_at)}</div>
                      <div className="text-indigo-700 font-semibold">Next: {fmtDate(q.next_upcoming_at)}</div>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => handleResend({ queueId: q.id })}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold cursor-pointer"
                      >
                        Send Again
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Audit Reports & PDF Downloads */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <h4 className="text-sm font-extrabold text-slate-900">Recent Audit &amp; Performance Reports (PDF)</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th className="py-2.5 pr-3">Website</th>
                <th className="py-2.5 pr-3">Pages</th>
                <th className="py-2.5 pr-3">Health / Mobile / SEO / Perf</th>
                <th className="py-2.5 pr-3">Date</th>
                <th className="py-2.5 text-right">PDF Downloads</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.slice(0, 15).map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{r.site_name}</td>
                  <td className="py-2.5 pr-3 font-mono">
                    {r.passed_pages}/{r.total_pages} OK
                  </td>
                  <td className="py-2.5 pr-3 font-mono">
                    {r.overall_score}% / {r.mobile_score}% / {r.seo_score}% / {r.performance_score}
                  </td>
                  <td className="py-2.5 pr-3 text-[11px] text-slate-500">{fmtDate(r.created_at)}</td>
                  <td className="py-2.5 text-right space-x-1.5 whitespace-nowrap">
                    <a
                      href={`/api/site-monitor?pdfReportId=${r.id}&type=health`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold"
                    >
                      <Download className="w-3 h-3" />
                      <span>Health PDF</span>
                    </a>
                    <a
                      href={`/api/site-monitor?pdfReportId=${r.id}&type=performance`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold"
                    >
                      <Download className="w-3 h-3" />
                      <span>Perf PDF</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Website Modal */}
      {siteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveSite}
            className="bg-white rounded-3xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="text-base font-extrabold text-slate-900">
                {editingSiteId ? "Edit Client Website Monitoring" : "Add Client Website to Monitor"}
              </h4>
              <button type="button" onClick={() => setSiteModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Client / Company Name *</label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Website Name *</label>
                <input
                  type="text"
                  required
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Website URL *</label>
                <input
                  type="text"
                  required
                  value={baseUrl}
                  onChange={(e) => setBaseUrl(e.target.value)}
                  placeholder="https://clientdomain.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">Client Email ID *</label>
                <input
                  type="email"
                  required
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Report Frequency</label>
                <select
                  value={reportFrequency}
                  onChange={(e) => setReportFrequency(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              {reportFrequency === "weekly" && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Weekday</label>
                  <select
                    value={reportWeekday}
                    onChange={(e) => setReportWeekday(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                  >
                    {WEEKDAYS.map((w, idx) => (
                      <option key={w} value={idx}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {reportFrequency === "monthly" && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Day of Month (1-28)</label>
                  <input
                    type="number"
                    min={1}
                    max={28}
                    value={reportMonthDay}
                    onChange={(e) => setReportMonthDay(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                  />
                </div>
              )}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Official Sending Time</label>
                <input
                  type="time"
                  value={reportSendTime}
                  onChange={(e) => setReportSendTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Random Delivery Window (mins)</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={reportWindowMinutes}
                  onChange={(e) => setReportWindowMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Timezone</label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900"
                />
              </div>
              <div className="flex items-center gap-2 pt-4">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span className="font-bold text-slate-800">Monitoring Active</span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSiteModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyAction}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {busyAction ? "Saving..." : "Save Website"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Duplicate Prevention & Manual Resend Confirmation Popup */}
      {resendConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-700 font-extrabold text-base">
              <AlertTriangle className="w-5 h-5" />
              <span>Report Already Sent</span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">{resendConfirmModal.message}</p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={busyAction}
                onClick={() => setResendConfirmModal(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={() =>
                  handleResend({
                    queueId: resendConfirmModal.queueId,
                    siteId: resendConfirmModal.siteId,
                    confirmResend: true,
                  })
                }
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Yes, Send Again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
