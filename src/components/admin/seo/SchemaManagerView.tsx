"use client";

import React, { useState, useEffect } from "react";
import {
  FileCode,
  CheckCircle2,
  AlertTriangle,
  Play,
  Copy,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

export function SchemaManagerView() {
  const [schemas, setSchemas] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testInput, setTestInput] = useState("");
  const [validationResult, setValidationResult] = useState<any>(null);
  const [validating, setValidating] = useState(false);
  const [activeSchemaTab, setActiveSchemaTab] = useState("organization");

  useEffect(() => {
    async function loadSchemas() {
      setLoading(true);
      try {
        const res = await fetch("/api/seo/schema");
        const data = await res.json();
        if (data.success && data.schemas) {
          setSchemas(data.schemas);
          setTestInput(JSON.stringify(data.schemas.organization, null, 2));
        }
      } catch (err) {
        console.error("Failed to load schema templates:", err);
      } finally {
        setLoading(false);
      }
    }
    loadSchemas();
  }, []);

  async function handleValidate() {
    setValidating(true);
    setValidationResult(null);
    try {
      let parsed;
      try {
        parsed = JSON.parse(testInput);
      } catch (e: any) {
        setValidationResult({
          valid: false,
          issues: ["Invalid JSON syntax: " + e.message],
          warnings: [],
        });
        return;
      }

      const res = await fetch("/api/seo/schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schema: parsed }),
      });
      const data = await res.json();
      setValidationResult(data);
    } catch (err: any) {
      setValidationResult({
        valid: false,
        issues: [err.message || "Validation failed"],
        warnings: [],
      });
    } finally {
      setValidating(false);
    }
  }

  function handleSelectSchema(key: string) {
    setActiveSchemaTab(key);
    if (schemas && schemas[key]) {
      setTestInput(JSON.stringify(schemas[key], null, 2));
      setValidationResult(null);
    }
  }

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-black flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-400" />
            <span>Structured Data (JSON-LD) Schema Manager</span>
          </h3>
          <p className="text-xs text-slate-400">
            Validated Schema.org structured data generators for Organization, WebSite, Service, SoftwareApplication, and Article.
          </p>
        </div>

        <a
          href="https://validator.schema.org/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all self-start"
        >
          <span>Official Schema.org Validator</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Schema Templates */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Production Schema Templates
            </h4>
            <div className="space-y-2">
              {[
                { key: "organization", label: "Organization (Global Identity)", type: "Organization" },
                { key: "website", label: "WebSite (Search Action)", type: "WebSite" },
                { key: "sampleService", label: "Service (Agentic AI)", type: "Service" },
                { key: "sampleProduct", label: "SoftwareApplication (School ERP)", type: "SoftwareApplication" },
                { key: "sampleArticle", label: "Article (Tech Insights)", type: "Article" },
              ].map((item) => (
                <button
                  key={item.key}
                  onClick={() => handleSelectSchema(item.key)}
                  className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                    activeSchemaTab === item.key
                      ? "bg-blue-600/15 border-blue-500/50 text-black"
                      : "bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                  }`}
                >
                  <div>
                    <div className="font-semibold text-black">{item.label}</div>
                    <div className="text-[11px] text-slate-500 font-mono">@type: {item.type}</div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Live
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Schema Validator */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                JSON-LD Live Schema Inspector & Validator
              </h4>
              <button
                onClick={handleValidate}
                disabled={validating}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-black font-semibold text-xs transition-all shadow-md shadow-blue-500/20 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{validating ? "Validating..." : "Validate Schema"}</span>
              </button>
            </div>

            <textarea
              rows={14}
              value={testInput}
              onChange={(e) => setTestInput(e.target.value)}
              className="w-full p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 focus:outline-none focus:border-blue-500 leading-relaxed"
            />

            {validationResult && (
              <div
                className={`p-4 rounded-xl border text-xs space-y-2 ${
                  validationResult.valid
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-rose-500/10 border-rose-500/30 text-rose-300"
                }`}
              >
                <div className="flex items-center gap-2 font-bold">
                  {validationResult.valid ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Schema Valid — Schema.org & Google Guidelines Passed!</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span>Validation Issues Detected</span>
                    </>
                  )}
                </div>

                {validationResult.issues?.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-rose-200">
                    {validationResult.issues.map((iss: string, i: number) => (
                      <li key={i}>{iss}</li>
                    ))}
                  </ul>
                )}

                {validationResult.warnings?.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-300">
                    {validationResult.warnings.map((warn: string, i: number) => (
                      <li key={i}>{warn}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
