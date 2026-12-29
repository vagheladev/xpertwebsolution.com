"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Bot,
  BarChart3,
  BookOpen,
  Settings,
  MessageSquare,
  Users,
  Mail,
  Shield,
  FileDown,
  Play,
  Pause,
  Square,
  Trash2,
  Edit3,
  RefreshCw,
  Search,
  Volume2,
  Check,
  X,
  Plus,
  Send,
  Loader2,
  Sparkles,
} from "lucide-react";

interface VoiceAssistantAdminPanelProps {
  currentUser: any;
  notify: (msg: string) => void;
}

type SubTab = "dashboard" | "sessions" | "kb" | "leads" | "reports" | "dev_suggestions" | "settings";

export function VoiceAssistantAdminPanel({
  currentUser,
  notify,
}: VoiceAssistantAdminPanelProps) {
  const [subTab, setSubTab] = useState<SubTab>("dashboard");
  const [loading, setLoading] = useState(false);

  // Dashboard
  const [stats, setStats] = useState<any>({});
  const [recentSessions, setRecentSessions] = useState<any[]>([]);

  // Sessions
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionsTotal, setSessionsTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [commFilter, setCommFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [leadOnlyFilter, setLeadOnlyFilter] = useState(false);
  const [page, setPage] = useState(1);

  // Session Detail
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [noteInput, setNoteInput] = useState("");
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [correctedText, setCorrectedText] = useState("");

  // Audio Playback
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [playingMessageId, setPlayingMessageId] = useState<number | null>(null);
  const [isPlayingFull, setIsPlayingFull] = useState(false);
  const [playbackLabel, setPlaybackLabel] = useState("");
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const stopFullRef = useRef(false);

  // Knowledge Base
  const [kbCompany, setKbCompany] = useState<any>(null);
  const [kbOwner, setKbOwner] = useState<any>(null);
  const [kbServices, setKbServices] = useState<any[]>([]);
  const [kbFaqs, setKbFaqs] = useState<any[]>([]);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  // Leads & Reports & Settings
  const [leads, setLeads] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [retentionLogs, setRetentionLogs] = useState<any[]>([]);
  const [devSuggestions, setDevSuggestions] = useState<any[]>([]);
  const [learnedKb, setLearnedKb] = useState<any[]>([]);
  const [geminiKeyInput, setGeminiKeyInput] = useState("");
  const [openaiKeyInput, setOpenaiKeyInput] = useState("");
  const [checkingQuota, setCheckingQuota] = useState(false);

  const userRole = String(currentUser?.role || "admin").toLowerCase();
  const userId = currentUser?.id || null;
  const isSuper = userRole === "super_admin" || userRole === "superadmin" || userRole === "admin";

  const fetchModule = async (mod: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/voice-assistant?module=${mod}`);
      const d = await res.json();
      if (!d.success) return;
      if (mod === "dashboard") {
        setStats(d.stats || {});
        setRecentSessions(d.recentSessions || []);
      } else if (mod === "kb") {
        setKbCompany(d.company || {});
        setKbOwner(d.owner || {});
        setKbServices(d.services || []);
        setKbFaqs(d.faqs || []);
      } else if (mod === "leads") {
        setLeads(d.leads || []);
      } else if (mod === "reports") {
        setReports(d.reports || []);
      } else if (mod === "dev_suggestions") {
        setDevSuggestions(d.suggestions || []);
        setLearnedKb(d.learnedKb || []);
      } else if (mod === "settings") {
        setSettings(d.settings || {});
        setRetentionLogs(d.retentionLogs || []);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async (targetPage = page) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        module: "sessions",
        page: String(targetPage),
        limit: "15",
      });
      if (search.trim()) params.set("search", search.trim());
      if (commFilter) params.set("commType", commFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (leadOnlyFilter) params.set("leadOnly", "1");

      const res = await fetch(`/api/admin/voice-assistant?${params.toString()}`);
      const d = await res.json();
      if (d.success) {
        setSessions(d.sessions || []);
        setSessionsTotal(d.total || 0);
      }
    } finally {
      setLoading(false);
    }
  };

  const openSessionDetail = async (sid: string) => {
    setSelectedSessionId(sid);
    const res = await fetch(`/api/admin/voice-assistant?module=session_detail&sessionId=${encodeURIComponent(sid)}`);
    const d = await res.json();
    if (d.success) {
      setDetail(d);
    }
  };

  useEffect(() => {
    if (subTab === "sessions") fetchSessions(1);
    else fetchModule(subTab);
  }, [subTab]);

  // Playback helpers
  const stopAudioPlayback = () => {
    stopFullRef.current = true;
    try {
      audioElRef.current?.pause();
      audioElRef.current = null;
      window.speechSynthesis?.cancel();
    } catch {}
    setPlayingMessageId(null);
    setIsPlayingFull(false);
    setPlaybackLabel("");
  };

  const playSingleMessage = (msg: any): Promise<void> => {
    return new Promise((resolve) => {
      const matchingAudio = (detail?.audios || []).find((a: any) => a.message_id === msg.id);
      if (matchingAudio) {
        setPlayingMessageId(msg.id);
        setPlaybackLabel(
          `${msg.sender === "visitor" ? "Visitor" : "AI"} (Original Audio)`
        );
        const audio = new Audio(`/api/voice-assistant/audio?audioId=${matchingAudio.id}`);
        audio.playbackRate = playbackSpeed;
        audioElRef.current = audio;
        audio.onended = () => {
          setPlayingMessageId(null);
          resolve();
        };
        audio.onerror = () => {
          setPlayingMessageId(null);
          resolve();
        };
        audio.play().catch(() => resolve());
        return;
      }

      // Fallback: Reconstructed Audio (TTS) clearly labeled
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setPlayingMessageId(msg.id);
        setPlaybackLabel(
          `${msg.sender === "visitor" ? "Visitor" : "AI"} — Reconstructed Audio (TTS)`
        );
        const utter = new SpeechSynthesisUtterance(msg.corrected_transcript || msg.message_text);
        utter.rate = playbackSpeed;
        utter.lang = "en-IN";
        utter.onend = () => {
          setPlayingMessageId(null);
          resolve();
        };
        utter.onerror = () => {
          setPlayingMessageId(null);
          resolve();
        };
        window.speechSynthesis.speak(utter);
      } else {
        resolve();
      }
    });
  };

  const playFullSession = async () => {
    if (!detail?.messages?.length) return;
    stopAudioPlayback();
    stopFullRef.current = false;
    setIsPlayingFull(true);
    for (const msg of detail.messages) {
      if (stopFullRef.current) break;
      await playSingleMessage(msg);
    }
    setIsPlayingFull(false);
    setPlaybackLabel("");
  };

  const postAdminAction = async (payload: any) => {
    const res = await fetch("/api/admin/voice-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, userRole, userId }),
    });
    return res.json();
  };

  const handleDownloadWord = (sid: string) => {
    window.open(`/api/admin/voice-assistant?module=export_docx&sessionId=${encodeURIComponent(sid)}`, "_blank");
  };

  const handleResendEmail = async (sid: string) => {
    const d = await postAdminAction({ action: "resend_email", sessionId: sid });
    notify(d.message || (d.success ? "Email sent" : "Email failed"));
    if (subTab === "reports") fetchModule("reports");
    if (selectedSessionId === sid) openSessionDetail(sid);
  };

  const handleDeleteSession = async (sid: string) => {
    if (!confirm(`Delete session ${sid} and all associated transcripts/audio?`)) return;
    const d = await postAdminAction({ action: "delete_session", sessionId: sid });
    notify(d.message || "Done");
    if (d.success) {
      if (selectedSessionId === sid) {
        setSelectedSessionId(null);
        setDetail(null);
      }
      fetchSessions(page);
    }
  };

  return (
    <div className="space-y-6 text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-600 text-white">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">AI Voice Assistant &amp; Communication Hub</h2>
            <p className="text-xs text-slate-500">
              Two-way voice &amp; text CRM, verified Knowledge Base, audio playback, .DOCX export, and automated SMTP reports
            </p>
          </div>
        </div>
        <button
          onClick={() => (subTab === "sessions" ? fetchSessions(page) : fetchModule(subTab))}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "dashboard", label: "Dashboard", icon: BarChart3 },
          { id: "sessions", label: "Communication Sessions", icon: MessageSquare },
          { id: "kb", label: "Knowledge Base", icon: BookOpen },
          { id: "leads", label: "Customer Leads", icon: Users },
          { id: "reports", label: "Email Reports", icon: Mail },
          { id: "dev_suggestions", label: "Auto-Upgrade & Dev Suggestions", icon: Sparkles },
          { id: "settings", label: "Settings & Privacy", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setSelectedSessionId(null);
                setSubTab(t.id as SubTab);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition ${
                active
                  ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. DASHBOARD */}
      {subTab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Total Sessions", value: stats.totalSessions ?? 0, color: "text-blue-600" },
              { label: "Voice Sessions", value: stats.voiceSessions ?? 0, color: "text-emerald-600" },
              { label: "Text Sessions", value: stats.textSessions ?? 0, color: "text-indigo-600" },
              { label: "Captured Leads", value: stats.totalLeads ?? 0, color: "text-amber-600" },
              { label: "Avg Duration", value: `${stats.avgDurationSeconds ?? 0}s`, color: "text-slate-800" },
            ].map((card) => (
              <div key={card.label} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-xs text-slate-500 font-medium">{card.label}</div>
                <div className={`text-2xl font-extrabold mt-1 ${card.color}`}>{card.value}</div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-slate-800">
              Recent Visitor Conversations
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Session ID</th>
                    <th className="px-4 py-3">Visitor / Lead</th>
                    <th className="px-4 py-3">Location / Device</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Intent</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentSessions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                        No conversations recorded yet. Open the public website and chat with the AI Voice Assistant to test!
                      </td>
                    </tr>
                  ) : (
                    recentSessions.map((s) => (
                      <tr key={s.session_id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-mono font-semibold text-blue-700">{s.session_id}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold">{s.visitor_name || s.visitor_id}</div>
                          <div className="text-[11px] text-slate-500">{s.visitor_email || s.country || ""}</div>
                        </td>
                        <td className="px-4 py-3">{s.country || "Unknown"} • {s.device_type}</td>
                        <td className="px-4 py-3 uppercase font-bold">{s.communication_type}</td>
                        <td className="px-4 py-3">{s.ai_intent || "general_inquiry"}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                            {s.session_status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            onClick={() => {
                              setSubTab("sessions");
                              openSessionDetail(s.session_id);
                            }}
                            className="text-blue-600 hover:underline font-semibold"
                          >
                            View
                          </button>
                          <button
                            onClick={() => handleDownloadWord(s.session_id)}
                            className="text-emerald-600 hover:underline font-semibold"
                          >
                            Word
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. COMMUNICATION SESSIONS */}
      {subTab === "sessions" && !selectedSessionId && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Session ID, visitor, email, country, requirement..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>
            <select
              value={commFilter}
              onChange={(e) => setCommFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            >
              <option value="">All Types</option>
              <option value="voice">Voice Only</option>
              <option value="text">Text Only</option>
              <option value="mixed">Mixed</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="timed_out">Timed Out</option>
            </select>
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={leadOnlyFilter}
                onChange={(e) => setLeadOnlyFilter(e.target.checked)}
              />
              Leads Only
            </label>
            <button
              onClick={() => fetchSessions(1)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Filter
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
                <tr>
                  <th className="px-4 py-3">Session ID</th>
                  <th className="px-4 py-3">Visitor / Lead</th>
                  <th className="px-4 py-3">Country / Device</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Duration / Msgs</th>
                  <th className="px-4 py-3">Consent</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.map((s) => (
                  <tr key={s.session_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-blue-700">{s.session_id}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold">{s.visitor_name || s.visitor_id}</div>
                      <div className="text-[11px] text-slate-500">{s.visitor_email || s.project_type || "-"}</div>
                    </td>
                    <td className="px-4 py-3">{s.country || "-"} / {s.device_type}</td>
                    <td className="px-4 py-3 uppercase font-bold">{s.communication_type}</td>
                    <td className="px-4 py-3">{s.duration_seconds || 0}s ({(s.total_visitor_messages || 0) + (s.total_ai_responses || 0)} msgs)</td>
                    <td className="px-4 py-3">{s.consent_status}</td>
                    <td className="px-4 py-3">{s.session_status}</td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openSessionDetail(s.session_id)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-semibold hover:bg-blue-100"
                      >
                        Listen &amp; View
                      </button>
                      <button
                        onClick={() => handleDownloadWord(s.session_id)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100"
                      >
                        Word
                      </button>
                      {isSuper && (
                        <button
                          onClick={() => handleDeleteSession(s.session_id)}
                          className="px-2 py-1 rounded-lg bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                      No matching sessions found ({sessionsTotal} total).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SESSION DETAIL + VOICE PLAYBACK */}
      {subTab === "sessions" && selectedSessionId && detail && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  stopAudioPlayback();
                  setSelectedSessionId(null);
                  setDetail(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold"
              >
                &larr; Back to Sessions
              </button>
              <div>
                <div className="font-mono font-bold text-sm text-blue-700">{selectedSessionId}</div>
                <div className="text-xs text-slate-500">
                  {detail.lead?.visitor_name || detail.session?.visitor_id} • {detail.session?.country || "Unknown"} • {detail.session?.device_type}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={playbackSpeed}
                onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                title="Playback Speed"
              >
                <option value={0.75}>0.75x</option>
                <option value={1}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
              {!isPlayingFull ? (
                <button
                  onClick={playFullSession}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Listen Full Session
                </button>
              ) : (
                <button
                  onClick={stopAudioPlayback}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Square className="w-3.5 h-3.5" /> Stop Playback
                </button>
              )}
              <button
                onClick={() => handleDownloadWord(selectedSessionId)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <FileDown className="w-3.5 h-3.5" /> Download Word (.docx)
              </button>
              <button
                onClick={() => handleResendEmail(selectedSessionId)}
                className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Send / Resend Email
              </button>
            </div>
          </div>

          {playbackLabel && (
            <div className="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold flex items-center justify-between">
              <span>Now Playing: {playbackLabel}</span>
              <button onClick={stopAudioPlayback} className="text-rose-600 underline">Stop</button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Transcript Column */}
            <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold text-sm text-slate-800">Chronological Conversation Transcript</h3>
              {(detail.messages || []).map((m: any) => {
                const hasOrigAudio = (detail.audios || []).some((a: any) => a.message_id === m.id);
                return (
                  <div
                    key={m.id}
                    className={`p-3.5 rounded-xl border text-xs ${
                      m.sender === "visitor"
                        ? "bg-blue-50/70 border-blue-200"
                        : "bg-emerald-50/60 border-emerald-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold uppercase text-[11px]">
                        #{m.sequence_number} {m.sender === "visitor" ? "Visitor" : "XWS AI"} ({m.message_type})
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500">
                          {new Date(m.message_timestamp).toLocaleString()}
                        </span>
                        <button
                          onClick={() =>
                            playingMessageId === m.id ? stopAudioPlayback() : playSingleMessage(m)
                          }
                          className="px-2 py-0.5 rounded bg-white border border-slate-300 text-[11px] font-semibold flex items-center gap-1"
                        >
                          {playingMessageId === m.id ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          {hasOrigAudio ? "Original" : "Reconstructed Audio"}
                        </button>
                        <button
                          onClick={() => {
                            setEditingMsgId(m.id);
                            setCorrectedText(m.corrected_transcript || m.message_text);
                          }}
                          className="text-slate-600 hover:text-blue-700"
                          title="Add Versioned Transcript Correction"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {editingMsgId === m.id ? (
                      <div className="space-y-2 mt-2">
                        <textarea
                          rows={2}
                          value={correctedText}
                          onChange={(e) => setCorrectedText(e.target.value)}
                          className="w-full p-2 rounded-lg border border-slate-300 bg-white text-xs"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => setEditingMsgId(null)}
                            className="px-2.5 py-1 rounded bg-slate-200 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={async () => {
                              const d = await postAdminAction({
                                action: "correct_transcript",
                                messageId: m.id,
                                correctedText,
                              });
                              notify(d.message);
                              setEditingMsgId(null);
                              openSessionDetail(selectedSessionId);
                            }}
                            className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs font-bold"
                          >
                            Save Correction
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-slate-800 leading-relaxed">
                          {m.corrected_transcript || m.message_text}
                        </p>
                        {m.corrected_transcript && (
                          <p className="text-[11px] text-slate-500 mt-1 italic">
                            Original (immutable): {m.original_transcript}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Metadata & Admin Notes Column */}
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 text-xs space-y-2">
                <h4 className="font-bold text-sm">Session &amp; Lead Summary</h4>
                <div><strong>AI Intent:</strong> {detail.conversation?.ai_intent || "-"}</div>
                <div><strong>Consent:</strong> {detail.session?.consent_status}</div>
                <div><strong>Email Report:</strong> {detail.emailReport?.delivery_status || "Not sent"}</div>
                <div><strong>Visitor Name:</strong> {detail.lead?.visitor_name || "Not Provided"}</div>
                <div><strong>Email:</strong> {detail.lead?.visitor_email || "-"}</div>
                <div><strong>Phone:</strong> {detail.lead?.visitor_phone || "-"}</div>
                <div><strong>Requirement:</strong> {detail.conversation?.requirement_summary || "-"}</div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 text-xs space-y-3">
                <h4 className="font-bold text-sm">Admin Notes</h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="Add internal note..."
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300"
                  />
                  <button
                    onClick={async () => {
                      if (!noteInput.trim()) return;
                      const d = await postAdminAction({
                        action: "add_note",
                        sessionId: selectedSessionId,
                        leadId: detail.lead?.id || null,
                        noteText: noteInput,
                      });
                      notify(d.message);
                      setNoteInput("");
                      openSessionDetail(selectedSessionId);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold"
                  >
                    Add
                  </button>
                </div>
                <div className="space-y-2">
                  {(detail.notes || []).map((n: any) => (
                    <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                      <div>{n.note_text}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {new Date(n.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. KNOWLEDGE BASE */}
      {subTab === "kb" && (
        <div className="space-y-6">
          {kbCompany && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Company Information (AI Grounding Source)</h3>
                <button
                  onClick={async () => {
                    const d = await postAdminAction({ action: "save_company_profile", company: kbCompany });
                    notify(d.message);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold"
                >
                  Save Company Info
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <input
                  value={kbCompany.company_name || ""}
                  onChange={(e) => setKbCompany({ ...kbCompany, company_name: e.target.value })}
                  placeholder="Company Name"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  value={kbCompany.official_emails || ""}
                  onChange={(e) => setKbCompany({ ...kbCompany, official_emails: e.target.value })}
                  placeholder="Official Emails"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <textarea
                  rows={2}
                  value={kbCompany.profile || ""}
                  onChange={(e) => setKbCompany({ ...kbCompany, profile: e.target.value })}
                  placeholder="Company Profile"
                  className="px-3 py-2 rounded-lg border border-slate-300 md:col-span-2"
                />
                <textarea
                  rows={2}
                  value={kbCompany.technologies_used || ""}
                  onChange={(e) => setKbCompany({ ...kbCompany, technologies_used: e.target.value })}
                  placeholder="Technologies Used"
                  className="px-3 py-2 rounded-lg border border-slate-300 md:col-span-2"
                />
              </div>
            </div>
          )}

          {kbOwner && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm">Owner Information (Super Admin Only)</h3>
                {isSuper && (
                  <button
                    onClick={async () => {
                      const d = await postAdminAction({ action: "save_owner_profile", owner: kbOwner });
                      notify(d.message);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                  >
                    Save Owner Info
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <input
                  value={kbOwner.owner_name || ""}
                  onChange={(e) => setKbOwner({ ...kbOwner, owner_name: e.target.value })}
                  placeholder="Owner Name"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <input
                  value={kbOwner.designation || ""}
                  onChange={(e) => setKbOwner({ ...kbOwner, designation: e.target.value })}
                  placeholder="Designation"
                  className="px-3 py-2 rounded-lg border border-slate-300"
                />
                <textarea
                  rows={2}
                  value={kbOwner.approved_biography || ""}
                  onChange={(e) => setKbOwner({ ...kbOwner, approved_biography: e.target.value })}
                  placeholder="Approved Biography"
                  className="px-3 py-2 rounded-lg border border-slate-300 md:col-span-2"
                />
              </div>
            </div>
          )}

          {/* FAQs */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h3 className="font-bold text-sm">Verified FAQs ({kbFaqs.length}) &amp; Services ({kbServices.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              <input
                value={newFaqQ}
                onChange={(e) => setNewFaqQ(e.target.value)}
                placeholder="New FAQ Question"
                className="px-3 py-2 rounded-lg border border-slate-300"
              />
              <input
                value={newFaqA}
                onChange={(e) => setNewFaqA(e.target.value)}
                placeholder="Verified Answer"
                className="px-3 py-2 rounded-lg border border-slate-300"
              />
              <button
                onClick={async () => {
                  if (!newFaqQ.trim() || !newFaqA.trim()) return;
                  const d = await postAdminAction({ action: "save_faq", faq: { question: newFaqQ, answer: newFaqA } });
                  notify(d.message);
                  setNewFaqQ("");
                  setNewFaqA("");
                  fetchModule("kb");
                }}
                className="px-3 py-2 rounded-lg bg-emerald-600 text-white font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
            <div className="space-y-2">
              {kbFaqs.map((f) => (
                <div key={f.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold">{f.question}</div>
                    <div className="text-slate-600 mt-0.5">{f.answer}</div>
                  </div>
                  <button
                    onClick={async () => {
                      await postAdminAction({ action: "delete_faq", id: f.id });
                      fetchModule("kb");
                    }}
                    className="text-rose-600 hover:text-rose-800 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. LEADS */}
      {subTab === "leads" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">Name / Company</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Project Type</th>
                <th className="px-4 py-3">Timeline / Notes</th>
                <th className="px-4 py-3">Follow-Up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {leads.map((l) => (
                <tr key={l.id}>
                  <td className="px-4 py-3 font-mono text-blue-700">{l.session_id}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold">{l.visitor_name || "-"}</div>
                    <div className="text-[11px] text-slate-500">{l.company_name || ""}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{l.visitor_email || "-"}</div>
                    <div className="text-[11px] text-slate-500">{l.visitor_phone || ""}</div>
                  </td>
                  <td className="px-4 py-3">{l.project_type || "-"}</td>
                  <td className="px-4 py-3">{l.expected_timeline || l.budget_notes || "-"}</td>
                  <td className="px-4 py-3">
                    <select
                      value={l.follow_up_status || "pending"}
                      onChange={async (e) => {
                        await postAdminAction({
                          action: "update_lead",
                          lead: { ...l, follow_up_status: e.target.value },
                        });
                        notify("Lead follow-up status updated");
                        fetchModule("leads");
                      }}
                      className="px-2 py-1 rounded border border-slate-300 text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="contacted">Contacted</option>
                      <option value="qualified">Qualified</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No customer leads captured yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. EMAIL REPORTS */}
      {subTab === "reports" && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">Recipient</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Attempts / Error</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-mono font-bold text-blue-700">{r.session_id}</td>
                  <td className="px-4 py-3">{r.recipient_email}</td>
                  <td className="px-4 py-3">{r.send_mode}</td>
                  <td className="px-4 py-3 font-bold">{r.delivery_status}</td>
                  <td className="px-4 py-3">{r.attempt_count} {r.last_error ? `(${r.last_error})` : ""}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={() => handleDownloadWord(r.session_id)}
                      className="text-emerald-600 font-semibold hover:underline"
                    >
                      Word
                    </button>
                    <button
                      onClick={() => handleResendEmail(r.session_id)}
                      className="text-blue-600 font-semibold hover:underline"
                    >
                      Resend
                    </button>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                    No email reports logged yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. SETTINGS & PRIVACY */}
      {subTab === "settings" && settings && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-5 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base">Voice Assistant, Email &amp; Retention Settings</h3>
            <button
              onClick={async () => {
                const d = await postAdminAction({
                  action: "save_settings",
                  settings,
                  geminiApiKey: geminiKeyInput.trim() || undefined,
                  openaiApiKey: openaiKeyInput.trim() || undefined,
                });
                notify(d.message);
                setGeminiKeyInput("");
                setOpenaiKeyInput("");
                fetchModule("settings");
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
            >
              Save Settings
            </button>
          </div>

          {/* AI Provider Keys (Gemini Live Google Search Grounding + OpenAI) */}
          <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm text-indigo-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  AI Provider Keys (Stored in Database, Server-Side Only)
                </div>
                <p className="text-[11px] text-indigo-800/80">
                  Manage your <strong>GEMINI_API_KEY</strong> (Live Google Search Grounding) and <strong>OPENAI_API_KEY</strong>, toggle Active/Inactive, and check live account quota.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href="https://aistudio.google.com/rate-limit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 font-bold text-[11px] hover:bg-indigo-100"
                >
                  Open AI Studio Rate Limits
                </a>
                <button
                  type="button"
                  disabled={checkingQuota}
                  onClick={async () => {
                    setCheckingQuota(true);
                    try {
                      const d = await postAdminAction({ action: "check_ai_quota" });
                      notify(d.message || "Quota check finished");
                      fetchModule("settings");
                    } finally {
                      setCheckingQuota(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-[11px]"
                >
                  {checkingQuota ? "Checking Quota..." : "Check Current Quota"}
                </button>
              </div>
            </div>

            {settings.lastQuotaCheck && (
              <div
                className={`p-3 rounded-xl border text-[11px] ${
                  settings.lastQuotaCheck.status === "active_ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-amber-50 border-amber-200 text-amber-900"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
                  <span>
                    Gemini Quota Status:{" "}
                    {settings.lastQuotaCheck.status === "active_ok"
                      ? "ACTIVE / AVAILABLE"
                      : settings.lastQuotaCheck.status === "quota_exceeded"
                      ? "QUOTA EXCEEDED (HTTP 429)"
                      : `ERROR (HTTP ${settings.lastQuotaCheck.httpCode || "-"})`}
                    {settings.lastQuotaCheck.modelsCount ? ` • ${settings.lastQuotaCheck.modelsCount} Models` : ""}
                  </span>
                  <span className="text-[10px] opacity-75">
                    Checked: {new Date(settings.lastQuotaCheck.checkedAt).toLocaleString()}
                  </span>
                </div>
                <div className="mt-1">{settings.lastQuotaCheck.message}</div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <label className="font-bold text-slate-800">Gemini API Key</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = settings.geminiEnabled === false;
                        const d = await postAdminAction({ action: "save_settings", settings, geminiEnabled: next });
                        notify(next ? "Gemini API Key set to Active" : "Gemini API Key set to Inactive");
                        fetchModule("settings");
                      }}
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        settings.geminiEnabled !== false
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {settings.geminiEnabled !== false ? "Active" : "Inactive"}
                    </button>
                    {settings.hasGeminiKey ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                        {settings.geminiKeyMasked}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-bold text-[10px]">
                        Not Set
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={geminiKeyInput}
                    onChange={(e) => setGeminiKeyInput(e.target.value)}
                    placeholder={settings.hasGeminiKey ? "Enter new key to replace existing..." : "Paste Gemini API key"}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                  />
                  {settings.geminiKeySource === "admin_ui" && (
                    <button
                      type="button"
                      onClick={async () => {
                        const d = await postAdminAction({ action: "save_settings", settings, clearGeminiKey: true });
                        notify(d.message);
                        fetchModule("settings");
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-700 font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <label className="font-bold text-slate-800">OpenAI API Key (Optional)</label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = settings.openaiEnabled === false;
                        await postAdminAction({ action: "save_settings", settings, openaiEnabled: next });
                        notify(next ? "OpenAI API Key set to Active" : "OpenAI API Key set to Inactive");
                        fetchModule("settings");
                      }}
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        settings.openaiEnabled !== false
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {settings.openaiEnabled !== false ? "Active" : "Inactive"}
                    </button>
                    {settings.hasOpenAiKey ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                        {settings.openAiKeyMasked}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 font-bold text-[10px]">
                        Optional
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={openaiKeyInput}
                    onChange={(e) => setOpenaiKeyInput(e.target.value)}
                    placeholder={settings.hasOpenAiKey ? "Enter new key to replace existing..." : "Paste sk-... OpenAI API key"}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white font-mono"
                  />
                  {settings.openAiKeySource === "admin_ui" && (
                    <button
                      type="button"
                      onClick={async () => {
                        const d = await postAdminAction({ action: "save_settings", settings, clearOpenAiKey: true });
                        notify(d.message);
                        fetchModule("settings");
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-100 text-rose-700 font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["ai_enabled", "AI Assistant Enabled"],
              ["voice_enabled", "Voice Enabled"],
              ["text_enabled", "Text Chat Enabled"],
              ["auto_welcome_display", "Auto Welcome Display"],
              ["enable_lead_collection", "Lead Collection"],
              ["enable_audio_recording", "Audio Recording"],
              ["enable_email_reports", "Auto Email Reports"],
              ["enable_word_export", "Word (.docx) Export"],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(settings[key])}
                  onChange={(e) => setSettings({ ...settings, [key]: e.target.checked ? 1 : 0 })}
                />
                {label}
              </label>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold mb-1">Default Email Recipient</label>
              <input
                value={settings.default_email_recipient || ""}
                onChange={(e) => setSettings({ ...settings, default_email_recipient: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Audio Retention (Days)</label>
              <input
                type="number"
                value={settings.audio_retention_days ?? 90}
                onChange={(e) => setSettings({ ...settings, audio_retention_days: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Conversation Retention (Days)</label>
              <input
                type="number"
                value={settings.conversation_retention_days ?? 365}
                onChange={(e) => setSettings({ ...settings, conversation_retention_days: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Welcome Message</label>
            <textarea
              rows={3}
              value={settings.welcome_message || ""}
              onChange={(e) => setSettings({ ...settings, welcome_message: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-slate-300"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
            <div>
              <div className="font-bold flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-600" />
                Privacy &amp; Data Retention Cleanup
              </div>
              <div className="text-slate-500">Purge expired audio files and aged sessions per retention settings.</div>
            </div>
            <button
              onClick={async () => {
                const d = await postAdminAction({ action: "run_retention_cleanup" });
                notify(d.message);
                fetchModule("settings");
              }}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold"
            >
              Run Retention Cleanup Now
            </button>
          </div>
        </div>
      )}

      {/* 7. AUTO-UPGRADE & DEV SUGGESTIONS */}
      {subTab === "dev_suggestions" && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Self-Upgrading Knowledge Base &amp; Daily Suggestions for Dev
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Automatically learns from visitor questions, identifies knowledge gaps &amp; Google trends, and recommends improvements for Dev.
              </p>
            </div>
            <button
              onClick={async () => {
                const d = await postAdminAction({ action: "run_self_upgrade" });
                notify(d.message || "Self-upgrade complete");
                fetchModule("dev_suggestions");
              }}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shrink-0"
            >
              Run Auto-Learn &amp; Upgrade Now
            </button>
          </div>

          {/* Dev Suggestions List */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-sm text-slate-800">
              Actionable Suggestions for Dev ({devSuggestions.length})
            </h4>
            {devSuggestions.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No suggestions yet. Click &ldquo;Run Auto-Learn &amp; Upgrade Now&rdquo; to analyze visitor conversations.
              </p>
            ) : (
              <div className="space-y-2.5">
                {devSuggestions.map((sug) => (
                  <div
                    key={sug.id}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                            sug.priority === "high"
                              ? "bg-rose-100 text-rose-700"
                              : sug.priority === "medium"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {sug.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-[10px]">
                          {sug.category}
                        </span>
                        <span className="font-bold text-slate-900">{sug.title}</span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{sug.description}</p>
                    </div>
                    <select
                      value={sug.status || "new"}
                      onChange={async (e) => {
                        await postAdminAction({
                          action: "update_suggestion_status",
                          id: sug.id,
                          status: e.target.value,
                        });
                        notify("Suggestion status updated");
                        fetchModule("dev_suggestions");
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold shrink-0"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="implemented">Implemented</option>
                      <option value="dismissed">Dismissed</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Auto-Learned Knowledge Base Entries */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-bold text-sm text-slate-800">
              Auto-Learned Knowledge Base ({learnedKb.length})
            </h4>
            {learnedKb.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No auto-learned Q&amp;As yet. Visitor conversations automatically populate this Knowledge Base.
              </p>
            ) : (
              <div className="space-y-2">
                {learnedKb.map((k) => (
                  <div
                    key={k.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900">{k.title}</div>
                      <div className="text-slate-600">{k.content}</div>
                      {k.keywords && (
                        <div className="text-[10px] text-slate-400 font-mono">Keywords: {k.keywords}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={async () => {
                          await postAdminAction({
                            action: "toggle_kb_item",
                            id: k.id,
                            is_active: !k.is_active,
                          });
                          fetchModule("dev_suggestions");
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                          k.is_active
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {k.is_active ? "Active" : "Paused"}
                      </button>
                      <button
                        onClick={async () => {
                          await postAdminAction({ action: "delete_kb_item", id: k.id });
                          fetchModule("dev_suggestions");
                        }}
                        className="text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
