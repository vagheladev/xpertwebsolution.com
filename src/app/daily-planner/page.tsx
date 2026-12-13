"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Flame,
  Heart,
  IndianRupee,
  Loader2,
  Mail,
  MessageSquare,
  PhoneCall,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import type {
  DailyPlannerEntryRecord,
  DailyPlannerTaskRecord,
  DailyPlannerTransactionRecord,
  FinancialCashflowSummary,
  PlannerEmailLogRecord,
  PlannerSettingsRecord,
} from "@/types/planner";

function getTodayIstClient(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function shiftDate(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return dt.toISOString().slice(0, 10);
}

export default function DailyPlannerPage() {
  const { currentUser } = usePortal();
  const [mounted, setMounted] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIstClient);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Loaded data
  const [entry, setEntry] = useState<DailyPlannerEntryRecord | null>(null);
  const [transactions, setTransactions] = useState<DailyPlannerTransactionRecord[]>([]);
  const [cashflow, setCashflow] = useState<FinancialCashflowSummary>({
    daily_income: 0,
    daily_expense: 0,
    daily_net_savings: 0,
    monthly_income: 0,
    monthly_expense: 0,
    monthly_net_savings: 0,
  });
  const [tasks, setTasks] = useState<DailyPlannerTaskRecord[]>([]);
  const [pendingCarryForward, setPendingCarryForward] = useState<DailyPlannerTaskRecord[]>([]);
  const [emailLogs, setEmailLogs] = useState<PlannerEmailLogRecord[]>([]);
  const [settings, setSettings] = useState<PlannerSettingsRecord>({
    id: 1,
    recipient_email: "dev@xpertwebsolution.com",
    morning_email_time: "08:00",
    evening_email_time: "21:00",
    timezone: "Asia/Kolkata",
    enable_task_clear_emails: true,
    ai_provider: "auto",
  });

  // Editable Entry State
  const [callsReceived, setCallsReceived] = useState(0);
  const [callsNotes, setCallsNotes] = useState("");
  const [messagesReceived, setMessagesReceived] = useState(0);
  const [messagesNotes, setMessagesNotes] = useState("");
  const [meetingsCount, setMeetingsCount] = useState(0);
  const [codingHours, setCodingHours] = useState("0");
  const [familyHours, setFamilyHours] = useState("0");
  const [familyNotes, setFamilyNotes] = useState("");
  const [healthNotes, setHealthNotes] = useState("");
  const [energyScore, setEnergyScore] = useState(7);
  const [summaryNotes, setSummaryNotes] = useState("");

  // New Transaction Form
  const [txType, setTxType] = useState<"INCOME" | "EXPENSE">("INCOME");
  const [txTitle, setTxTitle] = useState("");
  const [txCategory, setTxCategory] = useState("Client Project");
  const [txAmount, setTxAmount] = useState("");
  const [txNotes, setTxNotes] = useState("");

  // New Task Form
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<"High" | "Medium" | "Low">("High");
  const [taskTime, setTaskTime] = useState("11:00");

  // Pending Strategy Notes keyed by task id
  const [strategyNotes, setStrategyNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/planner/overview?date=${selectedDate}`);
      if (res.status === 401) {
        setAuthRequired(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      if (data.success) {
        setAuthRequired(false);
        setEntry(data.entry);
        setTransactions(data.transactions || []);
        setCashflow(data.financial_summary);
        setTasks(data.tasks || []);
        setPendingCarryForward(data.pending_carry_forward || []);
        setEmailLogs(data.email_logs || []);
        if (data.settings) setSettings(data.settings);

        if (data.entry) {
          setCallsReceived(data.entry.calls_received || 0);
          setCallsNotes(data.entry.calls_notes || "");
          setMessagesReceived(data.entry.messages_received || 0);
          setMessagesNotes(data.entry.messages_notes || "");
          setMeetingsCount(data.entry.meetings_count || 0);
          setCodingHours(String(data.entry.coding_hours ?? 0));
          setFamilyHours(String(data.entry.family_time_hours ?? 0));
          setFamilyNotes(data.entry.family_notes || "");
          setHealthNotes(data.entry.health_rest_notes || "");
          setEnergyScore(data.entry.energy_mood_score ?? 7);
          setSummaryNotes(data.entry.daily_summary_notes || "");
        }

        const noteMap: Record<number, string> = {};
        for (const t of data.pending_carry_forward || []) {
          noteMap[t.id] = t.finish_strategy_note || "";
        }
        setStrategyNotes(noteMap);
      } else {
        setToast({ type: "err", text: data.error || "Failed to load planner." });
      }
    } catch (err: any) {
      setToast({ type: "err", text: err?.message || "Network error" });
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (!mounted) return;
    if (!currentUser || currentUser.role !== "admin") {
      setAuthRequired(true);
      setLoading(false);
      return;
    }
    loadOverview();
  }, [mounted, currentUser, loadOverview]);

  const showMessage = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 5000);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/planner/entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry_date: selectedDate,
          calls_received: Number(callsReceived) || 0,
          calls_notes: callsNotes,
          messages_received: Number(messagesReceived) || 0,
          messages_notes: messagesNotes,
          meetings_count: Number(meetingsCount) || 0,
          coding_hours: Number(codingHours) || 0,
          family_time_hours: Number(familyHours) || 0,
          family_notes: familyNotes,
          health_rest_notes: healthNotes,
          energy_mood_score: Number(energyScore) || 7,
          daily_summary_notes: summaryNotes,
        }),
      });
      const json = await res.json();
      if (json.success) {
        showMessage("ok", json.message);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to save daily log.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!txTitle || !txAmount) return;
    setBusy(true);
    try {
      const res = await fetch("/api/planner/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entry_date: selectedDate,
          type: txType,
          title: txTitle,
          category: txCategory,
          amount: Number(txAmount),
          notes: txNotes,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTxTitle("");
        setTxAmount("");
        setTxNotes("");
        showMessage("ok", json.message);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to add transaction.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle) return;
    setBusy(true);
    try {
      const res = await fetch("/api/planner/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          task_date: selectedDate,
          title: taskTitle,
          description: taskDesc,
          priority: taskPriority,
          target_time: taskTime,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setTaskTitle("");
        setTaskDesc("");
        showMessage("ok", json.message);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to create task.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleClearTask = async (taskId: number) => {
    setBusy(true);
    try {
      const res = await fetch("/api/planner/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear", id: taskId }),
      });
      const json = await res.json();
      if (json.success) {
        showMessage("ok", json.message);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to clear task.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCarryForward = async (task: DailyPlannerTaskRecord) => {
    setBusy(true);
    try {
      const res = await fetch("/api/planner/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "carry_forward",
          id: task.id,
          title: task.title,
          priority: task.priority,
          target_date: shiftDate(selectedDate, 1),
          finish_strategy_note: strategyNotes[task.id] || "",
        }),
      });
      const json = await res.json();
      if (json.success) {
        showMessage("ok", json.message);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to carry forward task.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/planner/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient_email: settings.recipient_email,
          morning_email_time: settings.morning_email_time,
          evening_email_time: settings.evening_email_time,
          timezone: settings.timezone,
          enable_task_clear_emails: settings.enable_task_clear_emails,
          ai_provider: settings.ai_provider,
        }),
      });
      const json = await res.json();
      if (json.success) {
        showMessage("ok", json.message);
        setShowSettings(false);
        await loadOverview();
      } else {
        showMessage("err", json.error || "Failed to save settings.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAiCoachRefresh = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/planner/ai-review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entry_date: selectedDate }),
      });
      if (res.status === 404) {
        showMessage("err", "AI Coach endpoint activates in Stage 4.");
        return;
      }
      const json = await res.json();
      if (json.success) {
        showMessage("ok", json.message || "AI Growth Review updated!");
        await loadOverview();
      } else {
        showMessage("err", json.error || "AI review failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-200 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
      </div>
    );
  }

  // Strict Auth Lock Screen
  if (authRequired || !currentUser || currentUser.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#070b18] border border-blue-900/60 shadow-2xl text-center space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center mx-auto text-blue-400">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-blue-400 font-bold bg-blue-950/80 px-3 py-1 rounded-full border border-blue-800">
              Founder Private Vault
            </span>
            <h1 className="text-2xl font-bold text-white">Daily Routine & Cashflow Locked</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              This private command center contains personal routines, client call notes, and financial cashflow. Admin/Founder 2FA login is required.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/admin/login"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <span>Authenticate via Admin Gateway</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-300">
              ← Back to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#030611] text-slate-100 pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <header className="rounded-3xl bg-gradient-to-r from-slate-900 via-blue-950/60 to-slate-900 border border-blue-500/30 p-6 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[11px] font-bold uppercase tracking-wider">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Founder Command Center • {currentUser.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Daily Routine, Cashflow & AI Growth Coach
            </h1>
            <p className="text-xs text-slate-400">
              IST Schedule: Morning Plan ({settings.morning_email_time}) • Evening AI Review ({settings.evening_email_time}) → {settings.recipient_email}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDate(d, -1))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 cursor-pointer"
              title="Previous Day"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs font-mono text-white focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setSelectedDate((d) => shiftDate(d, 1))}
              className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 cursor-pointer"
              title="Next Day"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowSettings((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Email Settings</span>
            </button>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-300 text-xs font-semibold hover:bg-blue-600/30"
            >
              <span>Admin Panel</span>
            </Link>
          </div>
        </header>

        {toast && (
          <div
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              toast.type === "ok"
                ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-200"
                : "bg-rose-500/15 border-rose-500/40 text-rose-200"
            }`}
          >
            <span>{toast.text}</span>
            <button onClick={() => setToast(null)} className="cursor-pointer">×</button>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <form
            onSubmit={handleSaveSettings}
            className="p-6 rounded-2xl bg-slate-900/95 border border-indigo-500/40 space-y-4"
          >
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400" />
              <span>Automated SMTP Notification Settings (Asia/Kolkata IST)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <input
                type="email"
                value={settings.recipient_email}
                onChange={(e) => setSettings({ ...settings, recipient_email: e.target.value })}
                placeholder="Recipient Email"
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white sm:col-span-2"
                required
              />
              <input
                type="time"
                value={settings.morning_email_time}
                onChange={(e) => setSettings({ ...settings, morning_email_time: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
              <input
                type="time"
                value={settings.evening_email_time}
                onChange={(e) => setSettings({ ...settings, evening_email_time: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
              />
              <button
                type="submit"
                disabled={busy}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
              >
                Save Settings
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={settings.enable_task_clear_emails}
                onChange={(e) => setSettings({ ...settings, enable_task_clear_emails: e.target.checked })}
              />
              <span>Send instant motivational SMTP email whenever I click &quot;Clear&quot; on a task</span>
            </label>
          </form>
        )}

        {/* AI Growth Coach & Single Daily #1 Goal Box */}
        <section className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-slate-900 to-emerald-950/40 border border-indigo-500/30 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Target className="w-4 h-4" />
              <span>Today&apos;s AI-Assigned #1 Focus Goal</span>
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleAiCoachRefresh}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate / Refresh AI Review</span>
            </button>
          </div>
          <div className="text-lg font-extrabold text-white">
            {entry?.ai_one_goal ||
              "Log today's calls, cashflow, and tasks, then click 'Generate / Refresh AI Review' (activates in Stage 4)."}
          </div>
          {(entry?.ai_income_advice || entry?.ai_work_advice) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-xs">
              {entry?.ai_income_advice && (
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-emerald-500/30 text-slate-200">
                  <div className="font-bold text-emerald-400 mb-1">Income Growth Advice</div>
                  {entry.ai_income_advice}
                </div>
              )}
              {entry?.ai_work_advice && (
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-slate-200">
                  <div className="font-bold text-cyan-400 mb-1">Work Efficiency Advice</div>
                  {entry.ai_work_advice}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Cashflow Summary Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 flex justify-between">
              <span>Daily Income</span>
              <IndianRupee className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">₹{cashflow.daily_income.toLocaleString("en-IN")}</div>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 flex justify-between">
              <span>Daily Expenses</span>
              <DollarSign className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-rose-400">₹{cashflow.daily_expense.toLocaleString("en-IN")}</div>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 flex justify-between">
              <span>Net Daily Savings</span>
              <TrendingUp className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white">₹{cashflow.daily_net_savings.toLocaleString("en-IN")}</div>
          </div>
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1">
            <div className="text-xs text-slate-400 flex justify-between">
              <span>Monthly Net Savings</span>
              <Calendar className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-300">₹{cashflow.monthly_net_savings.toLocaleString("en-IN")}</div>
            <div className="text-[11px] text-slate-400">
              In: ₹{cashflow.monthly_income.toLocaleString("en-IN")} • Out: ₹{cashflow.monthly_expense.toLocaleString("en-IN")}
            </div>
          </div>
        </section>

        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading daily command center...</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: Daily Routine & Life Log + Financial Ledger (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              <form
                onSubmit={handleSaveEntry}
                className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-blue-400" />
                    <span>Daily Routine & Work / Family Log ({selectedDate})</span>
                  </h2>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Routine Log</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Calls Received</label>
                    <input
                      type="number"
                      min={0}
                      value={callsReceived}
                      onChange={(e) => setCallsReceived(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Messages / WA</label>
                    <input
                      type="number"
                      min={0}
                      value={messagesReceived}
                      onChange={(e) => setMessagesReceived(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Coding Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={24}
                      value={codingHours}
                      onChange={(e) => setCodingHours(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">Family Hours</label>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={24}
                      value={familyHours}
                      onChange={(e) => setFamilyHours(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-400 block mb-1">Key Caller & Client Notes</label>
                    <textarea
                      rows={2}
                      value={callsNotes}
                      onChange={(e) => setCallsNotes(e.target.value)}
                      placeholder="Who called, budget, follow-up promised..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">WhatsApp / Inquiry Notes</label>
                    <textarea
                      rows={2}
                      value={messagesNotes}
                      onChange={(e) => setMessagesNotes(e.target.value)}
                      placeholder="New leads, client requests, support items..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1 flex items-center gap-1">
                      <Heart className="w-3 h-3 text-rose-400" /> Family & Personal Notes
                    </label>
                    <input
                      type="text"
                      value={familyNotes}
                      onChange={(e) => setFamilyNotes(e.target.value)}
                      placeholder="Dinner, kids, family walk..."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-400 block mb-1">
                      Health / Rest & Energy Mood ({energyScore}/10)
                    </label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={energyScore}
                        onChange={(e) => setEnergyScore(Number(e.target.value))}
                        className="w-24"
                      />
                      <input
                        type="text"
                        value={healthNotes}
                        onChange={(e) => setHealthNotes(e.target.value)}
                        placeholder="Sleep, workout..."
                        className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-slate-400 block mb-1">End-of-Day Reflection & Meetings ({meetingsCount} meetings)</label>
                  <div className="flex gap-3">
                    <input
                      type="number"
                      min={0}
                      value={meetingsCount}
                      onChange={(e) => setMeetingsCount(Number(e.target.value))}
                      className="w-24 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      title="Meetings count"
                    />
                    <input
                      type="text"
                      value={summaryNotes}
                      onChange={(e) => setSummaryNotes(e.target.value)}
                      placeholder="Key win today, blockers, mindset..."
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>
              </form>

              {/* Daily Cashflow Ledger */}
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-emerald-400" />
                  <span>Daily Income & Expense Ledger</span>
                </h2>
                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  <select
                    value={txType}
                    onChange={(e) => setTxType(e.target.value as "INCOME" | "EXPENSE")}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
                  >
                    <option value="INCOME">INCOME (+)</option>
                    <option value="EXPENSE">EXPENSE (-)</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Title / Client"
                    value={txTitle}
                    onChange={(e) => setTxTitle(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    required
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={txCategory}
                    onChange={(e) => setTxCategory(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    required
                  />
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="Amount ₹"
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    required
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer"
                  >
                    + Add Entry
                  </button>
                </form>

                <div className="space-y-2">
                  {transactions.length === 0 ? (
                    <p className="text-xs text-slate-500">No income or expense entries logged for {selectedDate}.</p>
                  ) : (
                    transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span
                            className={`px-2 py-0.5 rounded font-bold mr-2 ${
                              tx.type === "INCOME"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : "bg-rose-500/20 text-rose-300"
                            }`}
                          >
                            {tx.type}
                          </span>
                          <span className="font-bold text-white">{tx.title}</span>{" "}
                          <span className="text-slate-400">({tx.category})</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono font-bold ${
                              tx.type === "INCOME" ? "text-emerald-400" : "text-rose-400"
                            }`}
                          >
                            {tx.type === "INCOME" ? "+" : "-"}₹{tx.amount.toLocaleString("en-IN")}
                          </span>
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(`/api/planner/transactions?id=${tx.id}`, { method: "DELETE" });
                              await loadOverview();
                            }}
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT: Task Manager ("Clear" Workflow) & Pending Carry-Forward Card (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Task Manager */}
              <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Daily Tasks & One-Click &quot;Clear&quot;</span>
                </h2>

                <form onSubmit={handleAddTask} className="space-y-2 text-xs">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="New high-leverage task..."
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                      required
                    />
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                      className="px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    >
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Optional details..."
                      value={taskDesc}
                      onChange={(e) => setTaskDesc(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                    <input
                      type="time"
                      value={taskTime}
                      onChange={(e) => setTaskTime(e.target.value)}
                      className="px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {tasks.length === 0 ? (
                    <p className="text-xs text-slate-500">No tasks scheduled for {selectedDate} yet.</p>
                  ) : (
                    tasks.map((task) => (
                      <div
                        key={task.id}
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          task.status === "CLEARED"
                            ? "bg-emerald-950/20 border-emerald-500/30 opacity-75"
                            : task.status === "CARRIED_OVER"
                            ? "bg-slate-950 border-slate-800 opacity-60"
                            : "bg-slate-950 border-slate-700"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold mr-1.5 ${
                                task.priority === "High"
                                  ? "bg-rose-500/20 text-rose-300"
                                  : task.priority === "Medium"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-slate-700 text-slate-300"
                              }`}
                            >
                              {task.priority}
                            </span>
                            <span
                              className={`font-bold ${
                                task.status === "CLEARED" ? "line-through text-emerald-300" : "text-white"
                              }`}
                            >
                              {task.title}
                            </span>
                            {task.target_time && (
                              <span className="ml-2 text-[10px] text-slate-400 font-mono">@{task.target_time}</span>
                            )}
                          </div>
                          {task.status === "PENDING" ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleClearTask(task.id)}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] shrink-0 cursor-pointer shadow-lg shadow-emerald-600/20"
                            >
                              Clear ✓
                            </button>
                          ) : (
                            <span className="text-[10px] font-bold uppercase text-emerald-400 shrink-0">
                              {task.status}
                            </span>
                          )}
                        </div>
                        {task.ai_execution_tips && task.status === "PENDING" && (
                          <div className="text-[11px] text-cyan-300/90 bg-cyan-950/30 border border-cyan-500/20 rounded-lg p-2">
                            {task.ai_execution_tips}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Pending Tasks Action Card (Carry-Forward) */}
              <div className="p-6 rounded-2xl bg-amber-950/20 border border-amber-500/40 space-y-3">
                <h2 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>Pending Tasks Action Card ({pendingCarryForward.length})</span>
                </h2>
                <p className="text-xs text-slate-300">
                  How do you plan to finish unfinished tasks from yesterday/today? Add your execution plan and move them to tomorrow in one click.
                </p>

                {pendingCarryForward.length === 0 ? (
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300">
                    All pending tasks are cleared! Zero carry-forward backlog.
                  </div>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {pendingCarryForward.map((pt) => (
                      <div key={pt.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white">{pt.title}</span>
                          <span className="text-[10px] font-mono text-amber-300">{pt.task_date}</span>
                        </div>
                        {pt.ai_execution_tips && (
                          <div className="text-[11px] text-slate-400">{pt.ai_execution_tips}</div>
                        )}
                        <input
                          type="text"
                          value={strategyNotes[pt.id] || ""}
                          onChange={(e) => setStrategyNotes({ ...strategyNotes, [pt.id]: e.target.value })}
                          placeholder="How will you finish this fast tomorrow?"
                          className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleCarryForward(pt)}
                            className="flex-1 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Move to Tomorrow&apos;s Plan →
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleClearTask(pt.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] cursor-pointer"
                          >
                            Clear Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Email Dispatch Logs */}
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-400" />
                    <span>Planner SMTP Logs</span>
                  </h3>
                  <button onClick={loadOverview} className="text-slate-400 hover:text-white cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1.5 max-h-40 overflow-y-auto text-[11px]">
                  {emailLogs.length === 0 ? (
                    <div className="text-slate-500">No planner emails dispatched yet.</div>
                  ) : (
                    emailLogs.map((log) => (
                      <div key={log.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex justify-between gap-2">
                        <span className="truncate text-slate-300">
                          <b className={log.status === "SENT" ? "text-emerald-400" : "text-rose-400"}>{log.status}</b> • {log.subject}
                        </span>
                        <span className="text-slate-500 shrink-0">{log.reference_date}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
