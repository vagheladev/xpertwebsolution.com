"use client";

import React from "react";
import {
  MessageCircle,
  ExternalLink,
  Flame,
  Zap,
  Snowflake,
  Mail,
  Phone,
  Building2,
  Calendar,
} from "lucide-react";
import { Lead, LeadStage } from "@/types/crm";
import { generateAdminWhatsAppLink } from "@/lib/crm-client-utils";

interface LeadTableViewProps {
  leads: Lead[];
  onSelectLead: (leadId: number) => void;
  onUpdateStage: (leadId: number, newStage: LeadStage) => void;
}

export function LeadTableView({ leads, onSelectLead, onUpdateStage }: LeadTableViewProps) {
  return (
    <div className="w-full rounded-2xl bg-[#090E1A] border border-slate-800 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0F172A] border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3.5 px-4">Lead #</th>
              <th className="py-3.5 px-4">Client & Company</th>
              <th className="py-3.5 px-4">Solution & Industry</th>
              <th className="py-3.5 px-4">Budget Range</th>
              <th className="py-3.5 px-4">Score</th>
              <th className="py-3.5 px-4">Stage</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {leads.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-500 font-mono">
                  No matching leads found.
                </td>
              </tr>
            ) : (
              leads.map((lead) => {
                const isHot = lead.score === "hot";
                const isCold = lead.score === "cold";

                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-900/40 transition-colors group"
                  >
                    {/* Lead Number */}
                    <td className="py-3 px-4 font-mono font-bold text-blue-400">
                      {lead.lead_number}
                    </td>

                    {/* Client & Company */}
                    <td className="py-3 px-4">
                      <div
                        onClick={() => onSelectLead(lead.id)}
                        className="font-bold text-black hover:text-blue-400 cursor-pointer transition-colors"
                      >
                        {lead.name}
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        {lead.company && <span>{lead.company}</span>}
                        <span>&bull;</span>
                        <span className="font-mono text-slate-500">{lead.phone}</span>
                      </div>
                    </td>

                    {/* Solution & Industry */}
                    <td className="py-3 px-4">
                      <div className="text-slate-200 font-medium truncate max-w-[200px]">
                        {lead.solution_type || "N/A"}
                      </div>
                      <div className="text-[11px] text-slate-400">{lead.industry || "Enterprise"}</div>
                    </td>

                    {/* Budget */}
                    <td className="py-3 px-4 font-mono font-semibold text-blue-400">
                      {lead.budget_range || "Quote Pending"}
                    </td>

                    {/* Score */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          isHot
                            ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                            : isCold
                            ? "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                            : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {isHot && <Flame className="w-2.5 h-2.5" />}
                        {!isHot && !isCold && <Zap className="w-2.5 h-2.5" />}
                        {isCold && <Snowflake className="w-2.5 h-2.5" />}
                        <span>{lead.score}</span>
                      </span>
                    </td>

                    {/* Stage Dropdown */}
                    <td className="py-3 px-4">
                      <select
                        value={lead.stage}
                        onChange={(e) => onUpdateStage(lead.id, e.target.value as LeadStage)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border focus:outline-none cursor-pointer ${
                          lead.stage === "converted"
                            ? "bg-emerald-950/40 border-emerald-500/40 text-emerald-400"
                            : lead.stage === "lost"
                            ? "bg-rose-950/40 border-rose-500/40 text-rose-400"
                            : lead.stage === "negotiation"
                            ? "bg-amber-950/40 border-amber-500/40 text-amber-400"
                            : "bg-slate-900 border-slate-700 text-slate-300"
                        }`}
                      >
                        <option value="new">NEW</option>
                        <option value="qualified">QUALIFIED</option>
                        <option value="proposal_sent">PROPOSAL SENT</option>
                        <option value="negotiation">NEGOTIATION</option>
                        <option value="converted">CONVERTED</option>
                        <option value="lost">LOST</option>
                      </select>
                    </td>

                    {/* Source */}
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">
                      {lead.lead_source}
                    </td>

                    {/* Created */}
                    <td className="py-3 px-4 text-slate-400 text-[11px] whitespace-nowrap">
                      {new Date(lead.created_at).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={generateAdminWhatsAppLink(lead)}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors"
                          title="WhatsApp Follow-Up"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onSelectLead(lead.id)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                        >
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
