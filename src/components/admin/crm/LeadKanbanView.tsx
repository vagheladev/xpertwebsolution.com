"use client";

import React from "react";
import {
  MessageCircle,
  Clock,
  ArrowRight,
  ArrowLeft,
  Flame,
  Zap,
  Snowflake,
  AlertCircle,
  Building2,
  DollarSign,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { Lead, LeadStage } from "@/types/crm";
import { generateAdminWhatsAppLink } from "@/lib/crm-client-utils";

interface LeadKanbanViewProps {
  leads: Lead[];
  onSelectLead: (leadId: number) => void;
  onUpdateStage: (leadId: number, newStage: LeadStage) => void;
}

const STAGES: { id: LeadStage; title: string; color: string; border: string; bg: string }[] = [
  { id: "new", title: "New Inbound", color: "text-blue-400", border: "border-blue-500/30", bg: "bg-blue-500/10" },
  { id: "qualified", title: "Qualified Scope", color: "text-indigo-400", border: "border-indigo-500/30", bg: "bg-indigo-500/10" },
  { id: "proposal_sent", title: "Proposal Sent", color: "text-purple-400", border: "border-purple-500/30", bg: "bg-purple-500/10" },
  { id: "negotiation", title: "Negotiation", color: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/10" },
  { id: "converted", title: "Converted & Won", color: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10" },
  { id: "lost", title: "Closed / Lost", color: "text-rose-400", border: "border-rose-500/30", bg: "bg-rose-500/10" },
];

export function LeadKanbanView({ leads, onSelectLead, onUpdateStage }: LeadKanbanViewProps) {
  const getNextStage = (curr: LeadStage): LeadStage | null => {
    const order: LeadStage[] = ["new", "qualified", "proposal_sent", "negotiation", "converted"];
    const idx = order.indexOf(curr);
    return idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
  };

  const getPrevStage = (curr: LeadStage): LeadStage | null => {
    const order: LeadStage[] = ["new", "qualified", "proposal_sent", "negotiation", "converted"];
    const idx = order.indexOf(curr);
    return idx > 0 ? order[idx - 1] : null;
  };

  return (
    <div className="w-full overflow-x-auto pb-6">
      <div className="flex gap-4 min-w-[1300px]">
        {STAGES.map((col) => {
          const colLeads = leads.filter((l) => l.stage === col.id);
          const colValue = colLeads.reduce((acc, l) => acc + (Number(l.estimated_cost_min) || 0), 0);

          return (
            <div
              key={col.id}
              className="flex-1 min-w-[240px] max-w-[280px] rounded-2xl bg-[#090E1A] border border-slate-800 flex flex-col max-h-[75vh]"
            >
              {/* Column Header */}
              <div className={`p-3.5 border-b border-slate-800 flex items-center justify-between ${col.bg} rounded-t-2xl`}>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${col.color}`}>{col.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-slate-900 text-slate-300 border border-slate-700">
                    {colLeads.length}
                  </span>
                </div>
                {colValue > 0 && (
                  <span className="text-[10px] font-mono font-semibold text-slate-400">
                    ₹{(colValue / 100000).toFixed(1)}L
                  </span>
                )}
              </div>

              {/* Cards Container */}
              <div className="p-3 space-y-3 overflow-y-auto flex-1">
                {colLeads.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-slate-600 font-mono">
                    Empty Stage
                  </div>
                ) : (
                  colLeads.map((lead) => {
                    const isHot = lead.score === "hot";
                    const isCold = lead.score === "cold";
                    const next = getNextStage(lead.stage);
                    const prev = getPrevStage(lead.stage);

                    return (
                      <div
                        key={lead.id}
                        className={`p-3.5 rounded-xl bg-[#0F172A] border transition-all duration-200 hover:border-slate-600 hover:shadow-lg space-y-2.5 ${
                          isHot
                            ? "border-rose-500/30"
                            : "border-slate-800/90"
                        }`}
                      >
                        {/* Top Meta */}
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] text-slate-400">
                            {lead.lead_number}
                          </span>

                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 ${
                              isHot
                                ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                : isCold
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {isHot && <Flame className="w-2.5 h-2.5" />}
                            {!isHot && !isCold && <Zap className="w-2.5 h-2.5" />}
                            {isCold && <Snowflake className="w-2.5 h-2.5" />}
                            <span>{lead.score}</span>
                          </span>
                        </div>

                        {/* Client Info */}
                        <div
                          onClick={() => onSelectLead(lead.id)}
                          className="cursor-pointer group"
                        >
                          <div className="font-bold text-xs text-black group-hover:text-blue-400 transition-colors">
                            {lead.name}
                          </div>
                          {lead.company && (
                            <div className="text-[11px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                              <Building2 className="w-3 h-3 text-slate-500" />
                              <span>{lead.company}</span>
                            </div>
                          )}
                        </div>

                        {/* Solution & Budget */}
                        <div className="pt-1 text-[11px] space-y-1">
                          <div className="text-slate-300 font-medium truncate">
                            {lead.solution_type || "Software Consulting"}
                          </div>
                          <div className="font-mono font-bold text-blue-400 text-xs">
                            {lead.budget_range || "Quote Pending"}
                          </div>
                        </div>

                        {/* Bottom Actions Bar */}
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                          <a
                            href={generateAdminWhatsAppLink(lead)}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors"
                            title="WhatsApp Client"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>

                          <div className="flex items-center gap-1">
                            {prev && (
                              <button
                                type="button"
                                onClick={() => onUpdateStage(lead.id, prev)}
                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                                title={`Move to ${prev}`}
                              >
                                <ChevronLeft className="w-3 h-3" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onSelectLead(lead.id)}
                              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-semibold text-slate-200"
                            >
                              Details
                            </button>
                            {next && (
                              <button
                                type="button"
                                onClick={() => onUpdateStage(lead.id, next)}
                                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                                title={`Move to ${next}`}
                              >
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
