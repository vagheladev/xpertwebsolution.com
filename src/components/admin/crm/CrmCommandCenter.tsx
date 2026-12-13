"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Kanban,
  Table as TableIcon,
  Search,
  RefreshCw,
  Flame,
  DollarSign,
  Clock,
  AlertTriangle,
  UserCheck,
  Filter,
  CheckCircle2,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { Lead, LeadStage, LeadScore } from "@/types/crm";
import { LeadKanbanView } from "./LeadKanbanView";
import { LeadTableView } from "./LeadTableView";
import { LeadDetailModal } from "./LeadDetailModal";

interface CrmCommandCenterProps {
  actorName?: string;
  actorId?: number;
}

export function CrmCommandCenter({ actorName = "Devsinh Vaghela" }: CrmCommandCenterProps) {
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);

  // Filters
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // KPI Metrics
  const [metrics, setMetrics] = useState({
    totalLeads: 0,
    hotCount: 0,
    warmCount: 0,
    coldCount: 0,
    pipelineValueInr: 0,
    uncontactedCount: 0,
    overdueCount: 0,
    stageCounts: {
      new: 0,
      qualified: 0,
      proposal_sent: 0,
      negotiation: 0,
      converted: 0,
      lost: 0,
    },
  });

  // Selected Lead for Detail Modal
  const [selectedLeadId, setSelectedLeadId] = useState<number | null>(null);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (stageFilter !== "all") params.set("stage", stageFilter);
      if (scoreFilter !== "all") params.set("score", scoreFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      params.set("limit", "150");

      const res = await fetch(`/api/crm/leads?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads || []);
        setTotal(data.total || 0);
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch (err) {
      console.error("Failed to fetch CRM leads:", err);
    } finally {
      setLoading(false);
    }
  }, [stageFilter, scoreFilter, searchQuery]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleUpdateStage = async (leadId: number, newStage: LeadStage) => {
    try {
      const res = await fetch(`/api/crm/leads/${leadId}/stage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: newStage,
          performedBy: actorName,
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchLeads();
      }
    } catch (err) {
      console.error("Failed to update stage:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Detail Modal */}
      {selectedLeadId && (
        <LeadDetailModal
          leadId={selectedLeadId}
          onClose={() => setSelectedLeadId(null)}
          onLeadUpdated={fetchLeads}
          actorName={actorName}
        />
      )}

      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400">
              <UserCheck className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-black">
              Customer Enquiries & Sales CRM Pipeline
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Track full lifecycle inbound leads from the AI Project Scope Estimator, contact forms, pharmacy demos, and speed audits.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center bg-[#090E1A] border border-slate-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode("kanban")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "kanban"
                  ? "bg-blue-600 text-black shadow-sm"
                  : "text-slate-400 hover:text-black"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" /> Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === "table"
                  ? "bg-blue-600 text-black shadow-sm"
                  : "text-slate-400 hover:text-black"
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" /> Table
            </button>
          </div>

          <button
            type="button"
            onClick={fetchLeads}
            disabled={loading}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-black transition-colors"
            title="Refresh Leads"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-blue-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total Inbound Leads */}
        <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Total Inbound Leads
          </span>
          <div className="text-2xl font-black text-black mt-1.5">{metrics.totalLeads}</div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5">
            <span className="text-rose-400 font-bold">{metrics.hotCount} Hot</span> &bull;{" "}
            <span className="text-amber-400 font-bold">{metrics.warmCount} Warm</span>
          </div>
        </div>

        {/* Active Pipeline Value */}
        <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Active Pipeline Value
          </span>
          <div className="text-2xl font-black text-blue-400 mt-1.5">
            ₹{(metrics.pipelineValueInr / 100000).toFixed(1)} Lakhs
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            ~${Math.round(metrics.pipelineValueInr / 86).toLocaleString()} USD
          </div>
        </div>

        {/* Qualified Opportunities */}
        <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            In Active Sprints
          </span>
          <div className="text-2xl font-black text-indigo-400 mt-1.5">
            {metrics.stageCounts.qualified + metrics.stageCounts.proposal_sent + metrics.stageCounts.negotiation}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            {metrics.stageCounts.converted} Won &bull; {metrics.stageCounts.lost} Closed
          </div>
        </div>

        {/* Uncontacted Leads Alert */}
        <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Uncontacted (&gt;2h SLA)
          </span>
          <div className="text-2xl font-black text-amber-400 mt-1.5 flex items-center gap-2">
            <span>{metrics.uncontactedCount}</span>
            {metrics.uncontactedCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Require immediate WhatsApp/call</div>
        </div>

        {/* Overdue Follow-ups */}
        <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800">
          <span className="text-[11px] uppercase tracking-wider font-bold text-slate-500">
            Overdue Follow-ups
          </span>
          <div className="text-2xl font-black text-rose-400 mt-1.5 flex items-center gap-2">
            <span>{metrics.overdueCount}</span>
            {metrics.overdueCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            )}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">Scheduled reminders past due</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-[#090E1A] border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search leads by name, company, email, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0F172A] border border-slate-800 text-xs text-black placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Stage Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Stage:</span>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#0F172A] border border-slate-800 text-xs text-black focus:outline-none"
            >
              <option value="all">All Stages</option>
              <option value="new">New Inbound</option>
              <option value="qualified">Qualified</option>
              <option value="proposal_sent">Proposal Sent</option>
              <option value="negotiation">Negotiation</option>
              <option value="converted">Converted</option>
              <option value="lost">Lost</option>
            </select>
          </div>

          {/* Score Filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Score:</span>
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#0F172A] border border-slate-800 text-xs text-black focus:outline-none"
            >
              <option value="all">All Scores</option>
              <option value="hot">🔥 Hot Leads</option>
              <option value="warm">⚡ Warm Leads</option>
              <option value="cold">❄️ Cold Leads</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main CRM View: Kanban or Table */}
      {viewMode === "kanban" ? (
        <LeadKanbanView
          leads={leads}
          onSelectLead={(id) => setSelectedLeadId(id)}
          onUpdateStage={handleUpdateStage}
        />
      ) : (
        <LeadTableView
          leads={leads}
          onSelectLead={(id) => setSelectedLeadId(id)}
          onUpdateStage={handleUpdateStage}
        />
      )}
    </div>
  );
}
