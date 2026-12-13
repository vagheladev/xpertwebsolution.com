"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Phone,
  Mail,
  MessageCircle,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Layers,
  Sparkles,
  TrendingUp,
  History,
  Tag,
  DollarSign,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { Lead, LeadActivity, FollowUpReminder, EstimatorSubmission, LeadStage } from "@/types/crm";
import { generateAdminWhatsAppLink } from "@/lib/crm-client-utils";

interface LeadDetailModalProps {
  leadId: number | null;
  onClose: () => void;
  onLeadUpdated: () => void;
  actorName?: string;
}

export function LeadDetailModal({
  leadId,
  onClose,
  onLeadUpdated,
  actorName = "Devsinh Vaghela",
}: LeadDetailModalProps) {
  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState<Lead | null>(null);
  const [estimatorData, setEstimatorData] = useState<EstimatorSubmission | null>(null);
  const [activities, setActivities] = useState<LeadActivity[]>([]);
  const [reminders, setReminders] = useState<FollowUpReminder[]>([]);

  // Activity Form
  const [actType, setActType] = useState<"call" | "whatsapp" | "email" | "note">("call");
  const [actTitle, setActTitle] = useState("");
  const [actDesc, setActDesc] = useState("");
  const [submittingAct, setSubmittingAct] = useState(false);

  // Reminder Form
  const [remDate, setRemDate] = useState("");
  const [remNote, setRemNote] = useState("");
  const [submittingRem, setSubmittingRem] = useState(false);

  // Stage Update
  const [selectedStage, setSelectedStage] = useState<LeadStage>("new");
  const [lostReason, setLostReason] = useState("");

  useEffect(() => {
    if (!leadId) return;
    setLoading(true);
    fetch(`/api/crm/leads/${leadId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setLead(data.lead);
          setSelectedStage(data.lead.stage);
          setLostReason(data.lead.lost_reason || "");
          setEstimatorData(data.estimatorData);
          setActivities(data.activities || []);
          setReminders(data.reminders || []);
        }
      })
      .catch((err) => console.error("Error loading lead:", err))
      .finally(() => setLoading(false));
  }, [leadId]);

  if (!leadId) return null;

  const handleStageChange = async (newStage: LeadStage) => {
    setSelectedStage(newStage);
    try {
      const res = await fetch(`/api/crm/leads/${leadId}/stage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: newStage,
          lostReason: newStage === "lost" ? lostReason : undefined,
          performedBy: actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLead(data.lead);
        onLeadUpdated();
        // Refresh activities
        const actRes = await fetch(`/api/crm/leads/${leadId}`);
        const actData = await actRes.json();
        if (actData.activities) setActivities(actData.activities);
      }
    } catch (err) {
      console.error("Failed to update stage:", err);
    }
  };

  const handleLogActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    setSubmittingAct(true);

    try {
      const res = await fetch(`/api/crm/leads/${leadId}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activityType: actType,
          title: actTitle,
          description: actDesc,
          performedBy: actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setActivities(data.activities);
        setActTitle("");
        setActDesc("");
        onLeadUpdated();
      }
    } catch (err) {
      console.error("Failed to log activity:", err);
    } finally {
      setSubmittingAct(false);
    }
  };

  const handleScheduleReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remDate || !remNote.trim()) return;
    setSubmittingRem(true);

    try {
      const res = await fetch(`/api/crm/leads/${leadId}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          dueAt: remDate,
          reminderNote: remNote,
          reminderType: "scheduled_followup",
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders(data.reminders);
        setRemDate("");
        setRemNote("");
        onLeadUpdated();
      }
    } catch (err) {
      console.error("Failed to schedule reminder:", err);
    } finally {
      setSubmittingRem(false);
    }
  };

  const handleCompleteReminder = async (reminderId: number) => {
    try {
      const res = await fetch(`/api/crm/leads/${leadId}/reminders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "complete",
          reminderId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders(data.reminders);
        onLeadUpdated();
      }
    } catch (err) {
      console.error("Failed to complete reminder:", err);
    }
  };

  const handleMarkContacted = async () => {
    try {
      const res = await fetch(`/api/crm/leads/${leadId}/contacted`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ performedBy: actorName }),
      });
      const data = await res.json();
      if (data.success) {
        setLead(data.lead);
        onLeadUpdated();
      }
    } catch (err) {
      console.error("Failed to mark contacted:", err);
    }
  };

  const scoreBadgeColor =
    lead?.score === "hot"
      ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
      : lead?.score === "warm"
      ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
      : "bg-blue-500/15 border-blue-500/30 text-blue-400";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[92vh] rounded-3xl bg-[#090E1A] border border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold text-blue-400 px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20">
              {lead?.lead_number || "LEAD"}
            </span>
            <div>
              <h2 className="text-lg font-bold text-black flex items-center gap-2">
                <span>{lead?.name}</span>
                {lead?.company && (
                  <span className="text-slate-400 text-sm font-normal">({lead.company})</span>
                )}
              </h2>
              <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span>Source: <strong className="text-slate-300">{lead?.lead_source}</strong></span>
                <span>&bull;</span>
                <span>Created: {lead?.created_at ? new Date(lead.created_at).toLocaleDateString() : ""}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {lead && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${scoreBadgeColor}`}>
                {lead.score.toUpperCase()} ({lead.score_points} pts)
              </span>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {loading || !lead ? (
          <div className="p-12 text-center text-slate-400 text-sm">
            Loading lead profile and activity history...
          </div>
        ) : (
          <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT COLUMN: Lead Profile, Architecture & Attribution (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Quick Actions Bar */}
              <div className="p-4 rounded-2xl bg-[#0F172A] border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <a
                    href={generateAdminWhatsAppLink(lead)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Lead &rarr;
                  </a>
                  <a
                    href={`mailto:${lead.email}?subject=Xpert%20Web%20Solution%20-%20Project%20Consultation%20[${lead.lead_number}]`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                  <a
                    href={`tel:${lead.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </a>
                </div>

                {!lead.is_contacted ? (
                  <button
                    onClick={handleMarkContacted}
                    className="px-3 py-2 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-300 hover:bg-blue-600 hover:text-black text-xs font-bold transition-colors"
                  >
                    Mark Contacted
                  </button>
                ) : (
                  <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> First Contacted
                  </span>
                )}
              </div>

              {/* Stage Transition Selector */}
              <div className="p-4 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Pipeline Stage & Progress
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {(["new", "qualified", "proposal_sent", "negotiation", "converted", "lost"] as LeadStage[]).map(
                    (s) => {
                      const isActive = selectedStage === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => handleStageChange(s)}
                          className={`py-2 px-1 text-[11px] font-bold rounded-xl border text-center transition-all ${
                            isActive
                              ? s === "converted"
                                ? "bg-emerald-600 border-emerald-500 text-black"
                                : s === "lost"
                                ? "bg-rose-600 border-rose-500 text-black"
                                : "bg-blue-600 border-blue-500 text-black"
                              : "bg-slate-800/40 border-slate-800 text-slate-400 hover:text-black"
                          }`}
                        >
                          {s.replace("_", " ").toUpperCase()}
                        </button>
                      );
                    }
                  )}
                </div>

                {selectedStage === "lost" && (
                  <div className="pt-2">
                    <input
                      type="text"
                      placeholder="Reason for loss (e.g. Budget mismatch, built internally, competitor)..."
                      value={lostReason}
                      onChange={(e) => setLostReason(e.target.value)}
                      onBlur={() => handleStageChange("lost")}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-black focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Lead Information Card */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Lead & Solution Scope
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Solution Type</span>
                    <strong className="text-black">{lead.solution_type || "N/A"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Industry</span>
                    <strong className="text-black">{lead.industry || "General Enterprise"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Budget Tier</span>
                    <strong className="text-blue-400 font-mono">{lead.budget_range || "Flexible"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Target Timeline</span>
                    <strong className="text-black">{lead.timeline || "N/A"}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Email Address</span>
                    <strong className="text-slate-200">{lead.email}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Phone / WhatsApp</span>
                    <strong className="text-slate-200 font-mono">{lead.phone}</strong>
                  </div>
                </div>

                {lead.message && (
                  <div className="mt-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800/80 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    <span className="text-slate-500 block font-semibold mb-1">Client Message / Notes:</span>
                    {lead.message}
                  </div>
                )}
              </div>

              {/* Estimator Architecture Breakdown (If Available) */}
              {estimatorData && (
                <div className="p-5 rounded-2xl bg-gradient-to-br from-blue-950/20 to-[#0F172A] border border-blue-500/20 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> AI Estimator Specification
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">
                      {estimatorData.recommended_architecture?.suggestedTimeline}
                    </span>
                  </div>

                  <div className="font-bold text-sm text-black">
                    {estimatorData.recommended_architecture?.blueprintTitle}
                  </div>

                  <div className="space-y-2 pt-1">
                    {estimatorData.recommended_architecture?.layers?.map((l: any, idx: number) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                        <span className="font-bold text-blue-300">{l.layer}:</span>{" "}
                        <span className="text-slate-300 font-mono">{l.technologies.join(", ")}</span>
                      </div>
                    ))}
                  </div>

                  {estimatorData.roi_projection && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-center justify-between">
                      <span>Weekly Hours Saved: ~{estimatorData.roi_projection.weeklyHoursSaved} hrs</span>
                      <span>Payback: ~{estimatorData.roi_projection.paybackPeriodMonths} mos</span>
                    </div>
                  )}
                </div>
              )}

              {/* Lead Attribution Card */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-slate-400" /> Marketing Attribution & Source
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">UTM Source</span>
                    <span className="text-slate-200">{lead.utm_source || "direct"}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">UTM Medium</span>
                    <span className="text-slate-200">{lead.utm_medium || "none"}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-slate-500 block text-[10px]">UTM Campaign</span>
                    <span className="text-slate-200">{lead.utm_campaign || "none"}</span>
                  </div>
                </div>
                {lead.landing_page && (
                  <div className="text-xs text-slate-400">
                    Landing Page: <strong className="text-slate-300">{lead.landing_page}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Activity Timeline & Follow-Up Reminders (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              {/* Follow-Up Reminders Box */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Scheduled Follow-Ups
                  </div>
                  <span className="text-xs font-mono text-slate-400">
                    {reminders.filter((r) => !r.is_completed).length} Pending
                  </span>
                </div>

                {/* Reminder List */}
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {reminders.length === 0 ? (
                    <div className="text-xs text-slate-500 text-center py-2">
                      No follow-up reminders scheduled.
                    </div>
                  ) : (
                    reminders.map((r) => {
                      const isOverdue = !r.is_completed && new Date(r.due_at) <= new Date();
                      return (
                        <div
                          key={r.id}
                          className={`p-2.5 rounded-xl border text-xs flex items-start justify-between gap-2 ${
                            r.is_completed
                              ? "bg-slate-900/40 border-slate-800 text-slate-500 line-through"
                              : isOverdue
                              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                              : "bg-slate-900 border-slate-800 text-slate-200"
                          }`}
                        >
                          <div>
                            <div className="font-semibold">{r.reminder_note}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Due: {new Date(r.due_at).toLocaleString()}
                              {isOverdue && !r.is_completed && (
                                <span className="ml-1.5 font-bold text-rose-400">OVERDUE</span>
                              )}
                            </div>
                          </div>
                          {!r.is_completed && (
                            <button
                              type="button"
                              onClick={() => handleCompleteReminder(r.id)}
                              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold"
                            >
                              Done
                            </button>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Schedule Reminder Form */}
                <form onSubmit={handleScheduleReminder} className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="datetime-local"
                      required
                      value={remDate}
                      onChange={(e) => setRemDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-black focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={submittingRem}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs"
                    >
                      {submittingRem ? "Scheduling..." : "+ Set Reminder"}
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Reminder note (e.g. Call to discuss contract draft)..."
                    value={remNote}
                    onChange={(e) => setRemNote(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-black focus:outline-none"
                  />
                </form>
              </div>

              {/* Activity Timeline Logger */}
              <div className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-blue-400" /> Activity Timeline
                </div>

                {/* Log Activity Form */}
                <form onSubmit={handleLogActivity} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2.5">
                  <div className="flex items-center gap-2">
                    {(["call", "whatsapp", "email", "note"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setActType(t)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${
                          actType === t ? "bg-blue-600 text-black" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <input
                    type="text"
                    required
                    placeholder={`e.g. ${actType === "call" ? "Introductory discovery call with CTO" : "Sent proposal PDF on WhatsApp"}`}
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-black focus:outline-none"
                  />

                  <textarea
                    rows={2}
                    placeholder="Key meeting notes or discussion points..."
                    value={actDesc}
                    onChange={(e) => setActDesc(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-black focus:outline-none resize-none"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={submittingAct}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-bold text-xs"
                    >
                      <Send className="w-3 h-3" /> {submittingAct ? "Saving..." : "Log Activity"}
                    </button>
                  </div>
                </form>

                {/* Timeline Items */}
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-black capitalize flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                          {act.title}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(act.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                      {act.description && (
                        <p className="text-slate-400 text-[11px] leading-relaxed pt-0.5">
                          {act.description}
                        </p>
                      )}
                      <div className="text-[10px] text-slate-500">By {act.performed_by}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
