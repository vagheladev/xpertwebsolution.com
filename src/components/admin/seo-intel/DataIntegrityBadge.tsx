"use client";

import React, { useState } from "react";
import { Info, ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";
import type { ConfidenceLevel, DataClassification } from "@/types/seo-intel";

interface DataIntegrityBadgeProps {
  classification: DataClassification;
  confidence: ConfidenceLevel;
  sourceProvider: string;
  collectedAt?: string | null;
  calculationFormula?: string | null;
  staleWarning?: boolean;
  staleReason?: string | null;
}

const CLASS_COLORS: Record<DataClassification, string> = {
  ACTUAL: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  OBSERVED: "bg-cyan-500/15 text-cyan-300 border-cyan-500/40",
  CALCULATED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/40",
  ESTIMATED: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  UNVERIFIED: "bg-rose-500/15 text-rose-300 border-rose-500/40",
};

const CONF_COLORS: Record<ConfidenceLevel, string> = {
  HIGH: "text-emerald-400",
  MEDIUM: "text-amber-400",
  LOW: "text-orange-400",
  UNVERIFIED: "text-rose-400",
};

export function DataIntegrityBadge({
  classification,
  confidence,
  sourceProvider,
  collectedAt,
  calculationFormula,
  staleWarning,
  staleReason,
}: DataIntegrityBadgeProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex items-center gap-1.5 flex-wrap">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold tracking-wide uppercase ${CLASS_COLORS[classification]}`}
      >
        {classification === "ACTUAL" ? (
          <CheckCircle2 className="w-3 h-3" />
        ) : classification === "UNVERIFIED" ? (
          <ShieldAlert className="w-3 h-3" />
        ) : null}
        {classification}
      </span>

      <span className={`text-[10px] font-semibold ${CONF_COLORS[confidence]}`}>
        {confidence} CONF
      </span>

      {staleWarning && (
        <span
          title={staleReason || "Data exceeds freshness SLA"}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-semibold"
        >
          <AlertTriangle className="w-3 h-3" />
          STALE
        </span>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-slate-400 hover:text-black transition-colors cursor-pointer"
        title="Inspect Data Source & Provenance"
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {open && (
        <div className="absolute left-0 top-6 z-50 w-72 p-3 rounded-xl bg-slate-950 border border-slate-700 shadow-2xl text-[11px] text-slate-300 space-y-1.5">
          <div className="font-bold text-black border-b border-slate-800 pb-1 flex justify-between">
            <span>Metric Provenance</span>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-black cursor-pointer">
              ×
            </button>
          </div>
          <div>
            <span className="text-slate-400">Source:</span>{" "}
            <span className="font-mono text-cyan-300">{sourceProvider}</span>
          </div>
          <div>
            <span className="text-slate-400">Classification:</span> {classification}
          </div>
          <div>
            <span className="text-slate-400">Confidence:</span> {confidence}
          </div>
          <div>
            <span className="text-slate-400">Collected:</span>{" "}
            {collectedAt ? new Date(collectedAt).toLocaleString() : "Not collected"}
          </div>
          {calculationFormula && (
            <div>
              <span className="text-slate-400">Formula:</span>{" "}
              <span className="font-mono text-indigo-300">{calculationFormula}</span>
            </div>
          )}
          {staleWarning && staleReason && (
            <div className="text-amber-300 pt-1 border-t border-slate-800">{staleReason}</div>
          )}
        </div>
      )}
    </div>
  );
}

export function MissingDataNotice({
  status = "API_CONNECTION_REQUIRED",
  message,
}: {
  status?: string;
  message: string;
}) {
  return (
    <div className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/30 text-amber-200 text-xs flex items-start gap-3">
      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
      <div className="space-y-1">
        <div className="font-bold uppercase tracking-wider text-[10px] text-amber-400">
          {status.replace(/_/g, " ")}
        </div>
        <p className="text-slate-300 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}
