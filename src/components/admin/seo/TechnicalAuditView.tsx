"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  Search,
  Activity,
  Layers,
  Filter,
} from "lucide-react";
import { SeoAuditIssue, SeoAuditRun } from "@/types/seo";

export function TechnicalAuditView() {
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState<number>(100);
  const [lastAuditRun, setLastAuditRun] = useState<SeoAuditRun | null>(null);
  const [issues, setIssues] = useState<SeoAuditIssue[]>([]);
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  async function loadLatestAudit() {
    try {
      setLoading(true);
      const res = await fetch("/api/seo/audit");
      const data = await res.json();
      if (data.success && data.latestRun) {
        setLastAuditRun(data.latestRun);
        setScore(data.latestRun.score);
        setIssues(data.issues || []);
      }
    } catch (err) {
      console.error("Failed to load audit results:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLatestAudit();
  }, []);

  async function handleRunAudit() {
    setRunning(true);
    setToastMessage(null);
    try {
      const res = await fetch("/api/seo/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminUserName: "SEO Admin" }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setScore(data.result.score);
        setToastMessage(`Audit completed with Health Score: ${data.result.score}/100`);
        loadLatestAudit();
        setTimeout(() => setToastMessage(null), 5000);
      }
    } catch (err: any) {
      alert("Audit execution failed: " + err.message);
    } finally {
      setRunning(false);
    }
  }

  const criticalCount = lastAuditRun?.critical_count ?? issues.filter((i) => i.severity === "critical").length;
  const warningsCount = lastAuditRun?.warnings_count ?? issues.filter((i) => i.severity === "warning").length;
  const passedChecksCount = lastAuditRun?.passed_checks ?? 18;

  const filteredIssues = issues.filter((i) => {
    if (severityFilter === "all") return true;
    return i.severity === severityFilter;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Technical SEO Audit Engine</span>
          </h3>
          <p className="text-xs text-slate-400">
            Real-time crawler verifying meta tags, canonicals, redirects, schema, and multilingual consistency across all published routes.
          </p>
        </div>

        <button
          onClick={handleRunAudit}
          disabled={running}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-black font-semibold text-xs shadow-lg shadow-blue-500/20 disabled:opacity-50 transition-all cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${running ? "animate-spin" : ""}`} />
          <span>{running ? "Crawling Site & Running Audit..." : "Run Fresh Technical Audit"}</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Audit Score Card */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-4">
          <div
            className={`w-14 h-14 rounded-2xl border flex items-center justify-center font-black text-xl ${
              score >= 90
                ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400"
                : score >= 75
                ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
                : "bg-rose-500/15 border-rose-500/30 text-rose-400"
            }`}
          >
            {score}
          </div>
          <div>
            <div className="text-xs text-slate-400">Health Score</div>
            <div className="text-sm font-bold text-black">
              {score >= 90 ? "Excellent (A+)" : score >= 75 ? "Good (B)" : "Needs Attention"}
            </div>
            <div className="text-[10px] text-slate-500">
              {lastAuditRun ? new Date(lastAuditRun.run_timestamp).toLocaleDateString() : "Pending First Run"}
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
          <div>
            <div className="text-2xl font-bold text-black">{passedChecksCount}</div>
            <div className="text-xs text-slate-400">Checks Passed</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
          <AlertTriangle className="w-8 h-8 text-amber-400 shrink-0" />
          <div>
            <div className="text-2xl font-bold text-black">{warningsCount}</div>
            <div className="text-xs text-slate-400">Warnings</div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center gap-3">
          <XCircle className="w-8 h-8 text-rose-500 shrink-0" />
          <div>
            <div className="text-2xl font-bold text-black">{criticalCount}</div>
            <div className="text-xs text-slate-400">Critical Errors</div>
          </div>
        </div>
      </div>

      {/* Filter and Findings Table */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Audit Findings & Health Checks ({filteredIssues.length})
          </h4>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">Severity:</span>
            {["all", "critical", "warning", "recommendation"].map((sev) => (
              <button
                key={sev}
                onClick={() => setSeverityFilter(sev)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                  severityFilter === sev
                    ? "bg-blue-600 text-black"
                    : "bg-slate-950 text-slate-400 hover:text-black border border-slate-800"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>

        {filteredIssues.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            {issues.length === 0
              ? "No issues recorded. Click 'Run Fresh Technical Audit' to crawl all pages."
              : "No issues match the selected severity filter."}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredIssues.map((issue) => (
              <div
                key={issue.id || Math.random()}
                className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  {issue.severity === "critical" ? (
                    <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  ) : issue.severity === "warning" ? (
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-sm font-semibold text-black flex items-center gap-2">
                      <span>{issue.issue_type?.replace(/_/g, " ").toUpperCase()}</span>
                      <span className="text-xs font-mono text-cyan-400 font-normal">({issue.page_url})</span>
                    </div>
                    <div className="text-xs text-slate-300 mt-1">{issue.description}</div>
                    {issue.recommendation && (
                      <div className="text-xs text-emerald-400 mt-1 font-medium">
                        💡 Recommendation: {issue.recommendation}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase shrink-0 ${
                    issue.severity === "critical"
                      ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                      : issue.severity === "warning"
                      ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                      : "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                  }`}
                >
                  {issue.severity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
