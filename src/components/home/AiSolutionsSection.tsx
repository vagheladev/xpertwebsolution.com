"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Brain,
  Cpu,
  Database,
  FileText,
  Network,
  Sparkles,
  Workflow,
  ArrowRight,
  CheckCircle2,
  Zap,
  Terminal,
  Activity,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

interface AiPillar {
  id: string;
  name: string;
  badge: string;
  icon: React.ElementType;
  gradient: string;
  tagline: string;
  practicalUseCase: string;
  businessImpact: string;
  architectureHighlights: string[];
  samplePayload: {
    input: string;
    agentAction: string;
    output: string;
  };
}

const AI_PILLARS: AiPillar[] = [
  {
    id: "agents",
    name: "AI Agents",
    badge: "Autonomous Goal Execution",
    icon: Bot,
    gradient: "from-blue-600 via-indigo-600 to-cyan-500",
    tagline: "Autonomous entities with tool-calling capabilities that break goals into action steps.",
    practicalUseCase:
      "Customer support agent that receives a return request, validates receipt against database, generates return shipping label via Courier API, and updates CRM status without human involvement.",
    businessImpact: "70% reduction in tier-1 ticket resolution time with zero manual data entry errors.",
    architectureHighlights: [
      "Dynamic tool selection & JSON Schema validation",
      "Persistent session memory & state rollback",
      "Strict safety guardrails & credential sandboxing",
    ],
    samplePayload: {
      input: "Customer #4092 wants to reschedule delivery to Saturday 10 AM.",
      agentAction: "Agent checks Courier API -> calls rescheduleShipment() -> sends WhatsApp confirmation.",
      output: "Delivery confirmed for Sat 10:00 AM. Ticket #4092 marked RESOLVED.",
    },
  },
  {
    id: "multi-agent",
    name: "Multi-Agent Systems",
    badge: "Collaborative Agent Swarms",
    icon: Network,
    gradient: "from-violet-600 via-purple-600 to-indigo-500",
    tagline: "Specialized agent collectives that divide complex enterprise projects into discrete roles.",
    practicalUseCase:
      "Automated procurement audit: Ingestion Agent reads supplier invoices, Forensic Agent compares with purchase orders, Compliance Agent verifies tax rates, and Coordinator Agent flags discrepancies to the CFO.",
    businessImpact: "Audit hundreds of vendor invoices in seconds instead of 4 business days.",
    architectureHighlights: [
      "Role-based worker orchestration (Researcher, Coder, Auditor)",
      "Shared message board & consensus protocols",
      "Asynchronous fan-out and pipeline stages",
    ],
    samplePayload: {
      input: "Monthly vendor batch: 124 invoices totaling $428,000.",
      agentAction: "Ingest -> Reconcile against POs -> 3 mismatched line items escalated to CFO.",
      output: "121 invoices auto-approved for payment; $14,200 in overcharges caught.",
    },
  },
  {
    id: "assistants",
    name: "AI Business Assistants",
    badge: "Copilots for Staff",
    icon: Cpu,
    gradient: "from-cyan-600 via-blue-600 to-teal-500",
    tagline: "Internal copilots embedded into your ERP, sales pipeline, and executive reporting.",
    practicalUseCase:
      "Executive financial copilot that answers plain-English queries like 'Show me regional gross margins compared to Q3 forecast' with live SQL-generated charts.",
    businessImpact: "Eliminate 8 hours/week spent by financial analysts compiling routine reports.",
    architectureHighlights: [
      "Text-to-SQL with schema introspection",
      "Role-based access control (RBAC) data masking",
      "Interactive data visualizations and exports",
    ],
    samplePayload: {
      input: "'Which product category had the highest return rate in October?'",
      agentAction: "Query analytical replica DB -> group by category -> compute return ratio.",
      output: "'Industrial Sensors' returned 8.4% due to connector batch defect #104.",
    },
  },
  {
    id: "chatbots",
    name: "AI Chatbots",
    badge: "Omnichannel Conversational",
    icon: Sparkles,
    gradient: "from-emerald-600 via-teal-600 to-cyan-500",
    tagline: "High-empathy, contextual chatbots integrated directly across WhatsApp, Web, and SMS.",
    practicalUseCase:
      "Healthcare patient triage bot that asks symptom assessment questions, identifies urgency, checks doctor availability, and books calendar appointments.",
    businessImpact: "24/7 patient booking with zero dropped inquiries and multilingual support.",
    architectureHighlights: [
      "WhatsApp Cloud API & Web widget integration",
      "Sentiment analysis & human handoff triggers",
      "HIPAA/GDPR-compliant data handling",
    ],
    samplePayload: {
      input: "'I need an urgent appointment with Dr. Sharma for chest tightness.'",
      agentAction: "Urgency flag: High -> Alert on-call physician -> Reserve 11:30 AM slot.",
      output: "'Appointment reserved for 11:30 AM today. Clinic alerted for immediate reception.'",
    },
  },
  {
    id: "rag",
    name: "RAG Applications",
    badge: "Zero-Hallucination Retrieval",
    icon: Database,
    gradient: "from-blue-600 via-sky-600 to-indigo-600",
    tagline: "Retrieval-Augmented Generation that grounds every answer in your verified enterprise files.",
    practicalUseCase:
      "Legal & compliance search: Query 10,000+ contracts and regulatory filings to instantly find clauses, expiration dates, and indemnification limits with exact citation links.",
    businessImpact: "Instant legal lookup with 100% auditable citations and zero hallucinated answers.",
    architectureHighlights: [
      "Hybrid dense vector search (pgvector) + BM25 keyword reranking",
      "Chunk-level source citations with file/page links",
      "Automatic index refreshes on document upload",
    ],
    samplePayload: {
      input: "'What are our liabilities if supplier delivers 14 days late under Master Agreement?'",
      agentAction: "Search pgvector embeddings -> retrieve Section 12.3 of MSA-2024.pdf.",
      output: "'Liquidated damages capped at 0.5% per week, max 5% of contract value (MSA-2024.pdf #P32).'",
    },
  },
  {
    id: "doc-processing",
    name: "AI Document Processing",
    badge: "Intelligent OCR & Parsing",
    icon: FileText,
    gradient: "from-amber-600 via-orange-600 to-rose-600",
    tagline: "Extract structured JSON from scanned PDFs, handwritten forms, bills of lading, and receipts.",
    practicalUseCase:
      "Logistics customs clearance: Automatically ingest multiformat bills of lading, validate HS tariff codes, extract container weights, and fill electronic customs manifests.",
    businessImpact: "Processing time slashed from 45 minutes per shipment to 3 seconds.",
    architectureHighlights: [
      "Multi-modal vision LLMs + layout-aware OCR",
      "Strict JSON Schema validation with confidence scores",
      "Low-confidence human-in-the-loop review queue",
    ],
    samplePayload: {
      input: "Scanned blurry PDF: Bill of Lading #BL-992014 with handwritten seal numbers.",
      agentAction: "Vision extraction -> identify seal 'SL-8841' with 98.6% confidence -> emit JSON.",
      output: "{ bolNumber: 'BL-992014', seal: 'SL-8841', weightKg: 14200, status: 'VALID' }",
    },
  },
  {
    id: "workflow-automation",
    name: "Workflow Automation",
    badge: "Event-Driven Pipelines",
    icon: Workflow,
    gradient: "from-purple-600 via-violet-600 to-blue-600",
    tagline: "Connect enterprise databases, webhook triggers, and third-party APIs into self-healing flows.",
    practicalUseCase:
      "New employee onboarding: Triggered by HR sign-off, system creates Google Workspace email, provisions GitHub/Slack access, sets up payroll record, and orders equipment.",
    businessImpact: "95% reduction in IT manual setup time; complete onboarding on day one.",
    architectureHighlights: [
      "Fault-tolerant job queues with automatic exponential backoff",
      "Idempotency keys to prevent duplicate execution",
      "Live audit logging with webhook replay capabilities",
    ],
    samplePayload: {
      input: "HR event: 'candidate_accepted_offer' for Senior Engineer.",
      agentAction: "Provision email -> invite to Slack #eng -> create BambooHR profile.",
      output: "All accounts active. Welcome email dispatched with 2FA setup link.",
    },
  },
  {
    id: "custom-integrations",
    name: "Custom AI Integrations",
    badge: "Bespoke Model Tuning",
    icon: Layers,
    gradient: "from-rose-600 via-pink-600 to-purple-600",
    tagline: "Domain-adapted models fine-tuned on your proprietary vocabulary and private infrastructure.",
    practicalUseCase:
      "Manufacturing quality control: High-speed edge vision model deployed on factory floor cameras detecting micro-fractures in automotive components in 15 milliseconds.",
    businessImpact: "99.4% defect detection rate before parts reach assembly lines.",
    architectureHighlights: [
      "LoRA / QLoRA parameter-efficient fine-tuning",
      "On-premise / private cloud hosting for full data privacy",
      "Edge runtime optimization with ONNX / TensorRT",
    ],
    samplePayload: {
      input: "Camera feed frame @ 60 FPS: Steel alloy bearing #B-402.",
      agentAction: "Edge neural model inference in 12ms -> micro-crack detected at angle 44°.",
      output: "Reject signal sent to pneumatic sorter arm. Defect logged to QA database.",
    },
  },
];

export function AiSolutionsSection() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>("agents");

  const activePillar = AI_PILLARS.find((p) => p.id === activeTab) || AI_PILLARS[0];
  const ActiveIcon = activePillar.icon;

  return (
    <section id="ai-solutions" className="relative py-20 lg:py-28 bg-[#070c1e] text-slate-100 overflow-hidden border-t border-slate-800/80">
      {/* Decorative Background Lighting */}
      <div className="absolute top-1/4 right-1/4 w-[700px] h-[400px] bg-blue-600/10 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[600px] h-[350px] bg-violet-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t.aiSolutions.badge}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            {t.aiSolutions.title}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t.aiSolutions.subtitle}
          </p>
        </div>

        {/* 8 Core Pillars Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
          {AI_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            const isActive = pillar.id === activeTab;
            return (
              <button
                key={pillar.id}
                onClick={() => setActiveTab(pillar.id)}
                className={`p-3.5 rounded-2xl flex flex-col items-center text-center gap-2 transition-all duration-300 border ${
                  isActive
                    ? "bg-slate-900 border-blue-500 shadow-lg shadow-blue-500/20 scale-[1.03]"
                    : "bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 hover:border-slate-700 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    isActive
                      ? `bg-gradient-to-br ${pillar.gradient} text-white shadow-md`
                      : "bg-slate-900 text-slate-400"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-semibold leading-tight ${isActive ? "text-white" : ""}`}>
                  {pillar.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Interactive Pillar In-Depth Display */}
        <div className="rounded-3xl bg-slate-900/90 border border-slate-800 backdrop-blur-xl p-6 sm:p-10 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left 7 cols: Pillar Overview & Architecture */}
            <div className="lg:col-span-7 space-y-6">
              
              <div className="flex flex-wrap items-center gap-3">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${activePillar.gradient} text-white shadow-lg`}>
                  <ActiveIcon className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-mono uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-md border border-blue-500/20">
                    {activePillar.badge}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                    {activePillar.name}
                  </h3>
                </div>
              </div>

              <p className="text-base sm:text-lg text-slate-300 font-medium">
                {activePillar.tagline}
              </p>

              {/* Practical Business Use Case */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Real Enterprise Use Case</span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {activePillar.practicalUseCase}
                </p>
                <div className="pt-2 flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Business Impact: {activePillar.businessImpact}</span>
                </div>
              </div>

              {/* Architecture Highlights */}
              <div className="space-y-2.5">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Technical Architecture
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activePillar.architectureHighlights.map((hl, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-300">
                      <Zap className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/ai-solutions"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-lg shadow-blue-600/30 transition-all hover:scale-105"
                >
                  <span>{t.aiSolutions.explorePillars}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/contact?subject=AI%20Consultation"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-semibold text-sm border border-slate-700 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-violet-400" />
                  <span>{t.aiSolutions.consultBtn}</span>
                </Link>
              </div>

            </div>

            {/* Right 5 cols: Live Telemetry / Execution Simulator */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-inner font-mono text-xs space-y-4">
                
                {/* Simulated Terminal Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-slate-400">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    <span>runtime://execution-trace</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    PASSING 100%
                  </span>
                </div>

                {/* Input Step */}
                <div className="space-y-1">
                  <div className="text-slate-500 uppercase text-[10px] tracking-wider">&gt; Trigger / Input Event</div>
                  <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
                    {activePillar.samplePayload.input}
                  </div>
                </div>

                {/* Agent Action Step */}
                <div className="space-y-1">
                  <div className="text-blue-400 uppercase text-[10px] tracking-wider flex items-center gap-1">
                    <Activity className="w-3 h-3 animate-spin" />
                    <span>&gt; Autonomous Reasoning & Tool Calls</span>
                  </div>
                  <div className="p-3 rounded-lg bg-blue-950/40 border border-blue-500/30 text-blue-200">
                    {activePillar.samplePayload.agentAction}
                  </div>
                </div>

                {/* Output Step */}
                <div className="space-y-1">
                  <div className="text-emerald-400 uppercase text-[10px] tracking-wider">&gt; Output Resolution</div>
                  <div className="p-3 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-200">
                    {activePillar.samplePayload.output}
                  </div>
                </div>

                {/* Telemetry Metric Strip */}
                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Latency: <strong className="text-slate-200">92ms</strong></span>
                  <span>Deterministic: <strong className="text-emerald-400">YES</strong></span>
                  <span>Safety Check: <strong className="text-blue-400">VERIFIED</strong></span>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
