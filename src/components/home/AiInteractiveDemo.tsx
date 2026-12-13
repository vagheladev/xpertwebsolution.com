"use client";

import React, { useState } from "react";
import { BrainCircuit, Cpu, Database, Server, CheckCircle2, Play, RefreshCw, Sparkles, Terminal } from "lucide-react";

interface PipelineStep {
  name: string;
  role: string;
  status: "idle" | "processing" | "completed";
  latency: string;
  detail: string;
  icon: any;
}

export function AiInteractiveDemo() {
  const [activePreset, setActivePreset] = useState<"rag" | "agent" | "enterprise">("rag");
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(2); // default completed view

  const presets = {
    rag: {
      title: "Enterprise RAG Pipeline",
      subtitle: "Retrieval-Augmented Generation with strict hallucination safeguards",
      steps: [
        { name: "Input Ingestion", role: "OCR & Document Chunking", status: "completed", latency: "18ms", detail: "Semantic boundary chunking into 512-token segments with metadata tags.", icon: Terminal },
        { name: "Vector Index", role: "Hybrid Vector + BM25 Query", status: "completed", latency: "24ms", detail: "Cosine distance ranking across Qdrant vector store with tenant filters.", icon: Database },
        { name: "Neural Inference", role: "Reasoning & Context Injection", status: "completed", latency: "142ms", detail: "Claude 3.5 Sonnet synthesis grounded strictly on retrieved chunks.", icon: BrainCircuit },
        { name: "Output Gate", role: "Hallucination & Policy Guard", status: "completed", latency: "12ms", detail: "Validated against enterprise PII rules and JSON schema contract.", icon: CheckCircle2 },
      ],
      metrics: {
        throughput: "240 req/sec",
        precision: "99.2%",
        avgLatency: "196ms",
      },
    },
    agent: {
      title: "Autonomous Agent Tool Orchestration",
      subtitle: "Multi-step tool calling, state management & human approval checkpoints",
      steps: [
        { name: "Intent Classification", role: "Task Deconstruction", status: "completed", latency: "32ms", detail: "Breakdown into sub-goals: Fetch inventory, verify pricing, trigger ERP PO.", icon: BrainCircuit },
        { name: "Tool Execution", role: "REST & Database API Invocations", status: "completed", latency: "88ms", detail: "Parallel asynchronous calls to SAP ERP and warehouse microservices.", icon: Server },
        { name: "State Reconcile", role: "Conflict & Discrepancy Check", status: "completed", latency: "45ms", detail: "Automated discrepancy check against credit limit and inventory buffers.", icon: Cpu },
        { name: "Action Finalize", role: "Webhook Dispatch & Audit Log", status: "completed", latency: "15ms", detail: "Immutable audit log entry written to PostgreSQL; notification sent.", icon: CheckCircle2 },
      ],
      metrics: {
        throughput: "85 tasks/sec",
        precision: "99.8%",
        avgLatency: "180ms",
      },
    },
    enterprise: {
      title: "Next.js High-Throughput Edge Architecture",
      subtitle: "Sub-second streaming SSR, edge caching & resilient API federation",
      steps: [
        { name: "Global Edge DNS", role: "Anycast Latency Routing", status: "completed", latency: "8ms", detail: "Request routed to nearest regional edge point of presence (PoP).", icon: Server },
        { name: "Edge Middleware", role: "JWT Auth & Bot Protection", status: "completed", latency: "4ms", detail: "Edge token verification and rate-limit evaluation before origin hit.", icon: Cpu },
        { name: "Streaming SSR", role: "React Server Components", status: "completed", latency: "65ms", detail: "Progressive HTML streaming with Suspense boundaries for zero client wait.", icon: Sparkles },
        { name: "Client Rehydration", role: "Selective Island Hydration", status: "completed", latency: "19ms", detail: "Minimal JS footprint with instant interactive time to interactive (TTI).", icon: CheckCircle2 },
      ],
      metrics: {
        throughput: "50,000+ req/s",
        precision: "100%",
        avgLatency: "96ms",
      },
    },
  };

  const currentPresetData = presets[activePreset];

  const handleRunSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setCurrentStepIndex(0);

    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev >= 3) {
          clearInterval(interval);
          setIsSimulating(false);
          return 3;
        }
        return prev + 1;
      });
    }, 450);
  };

  return (
    <div className="w-full rounded-2xl bg-gradient-to-b from-[#0F172A]/90 to-[#0B1120]/95 border border-slate-700/60 shadow-2xl p-4 sm:p-6 backdrop-blur-xl relative overflow-hidden">
      {/* Background ambient light */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header controls & tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <span className="text-xs font-mono text-slate-400 ml-2">
            architecture-pipeline.engine
          </span>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-lg border border-slate-800 self-start sm:self-auto overflow-x-auto max-w-full">
          <button
            onClick={() => {
              setActivePreset("rag");
              setCurrentStepIndex(3);
            }}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-all whitespace-nowrap ${
              activePreset === "rag"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            AI / RAG Pipeline
          </button>
          <button
            onClick={() => {
              setActivePreset("agent");
              setCurrentStepIndex(3);
            }}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-all whitespace-nowrap ${
              activePreset === "agent"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Autonomous Agents
          </button>
          <button
            onClick={() => {
              setActivePreset("enterprise");
              setCurrentStepIndex(3);
            }}
            className={`px-3 py-1.5 text-xs rounded-md font-medium transition-all whitespace-nowrap ${
              activePreset === "enterprise"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Edge Web Arch
          </button>
        </div>
      </div>

      {/* Preset Title & Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h4 className="text-base font-semibold text-white flex items-center gap-2">
            <span>{currentPresetData.title}</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
              LIVE ARCHITECTURE
            </span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">{currentPresetData.subtitle}</p>
        </div>

        <button
          onClick={handleRunSimulation}
          disabled={isSimulating}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 transition-colors disabled:opacity-50 shrink-0 self-start sm:self-auto"
        >
          {isSimulating ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400" />
              <span>Simulating Trace...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>Simulate Trace</span>
            </>
          )}
        </button>
      </div>

      {/* 4 Pipeline Step Nodes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        {currentPresetData.steps.map((step, idx) => {
          const StepIcon = step.icon;
          const isActive = isSimulating ? currentStepIndex === idx : true;
          const isPassed = isSimulating ? currentStepIndex > idx : true;

          return (
            <div
              key={step.name}
              className={`p-3.5 rounded-xl border transition-all duration-300 relative ${
                isActive
                  ? "bg-slate-800/90 border-blue-500/70 shadow-[0_0_15px_rgba(59,130,246,0.25)] ring-1 ring-blue-500/50"
                  : isPassed
                  ? "bg-slate-900/70 border-slate-800 text-slate-300"
                  : "bg-slate-950/40 border-slate-800/50 text-slate-500 opacity-60"
              }`}
            >
              {/* Connector pulse line */}
              <div className="flex items-center justify-between mb-2">
                <div className="w-7 h-7 rounded-lg bg-blue-950/80 border border-blue-800/50 flex items-center justify-center">
                  <StepIcon className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/60">
                  {step.latency}
                </span>
              </div>
              <div className="text-xs font-semibold text-white mb-0.5">{step.name}</div>
              <div className="text-[11px] text-blue-300 font-medium mb-1.5">{step.role}</div>
              <p className="text-[10px] text-slate-400 leading-normal line-clamp-2">{step.detail}</p>
            </div>
          );
        })}
      </div>

      {/* Real-time telemetry metrics */}
      <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-center font-mono">
        <div>
          <div className="text-[10px] uppercase text-slate-500 tracking-wider">Avg Latency</div>
          <div className="text-xs sm:text-sm font-semibold text-emerald-400">{currentPresetData.metrics.avgLatency}</div>
        </div>
        <div className="border-x border-slate-800">
          <div className="text-[10px] uppercase text-slate-500 tracking-wider">System Throughput</div>
          <div className="text-xs sm:text-sm font-semibold text-blue-400">{currentPresetData.metrics.throughput}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase text-slate-500 tracking-wider">Precision Rate</div>
          <div className="text-xs sm:text-sm font-semibold text-indigo-400">{currentPresetData.metrics.precision}</div>
        </div>
      </div>
    </div>
  );
}
