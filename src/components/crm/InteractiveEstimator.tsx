"use client";

import React, { useState } from "react";
import {
  BrainCircuit,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Clock,
  TrendingUp,
  DollarSign,
  MessageCircle,
  Building2,
  RefreshCw,
  Server,
  Database,
  Lock,
} from "lucide-react";
import { RecommendedArchitecture, RoiProjection } from "@/types/crm";
import { trackConversion } from "@/lib/seo-conversion-tracker";

const INDUSTRIES = [
  { id: "Healthcare/Pharmacy", label: "Healthcare & Pharmacy", icon: "🏥", desc: "Batch inventory, GST billing, HIPAA compliance" },
  { id: "Manufacturing", label: "Manufacturing & Supply", icon: "🏭", desc: "Assembly line tracking, ERP, supplier reconciliation" },
  { id: "Retail & E-commerce", label: "Retail & E-Commerce", icon: "🛒", desc: "Omnichannel inventory, high-concurrency cart, payments" },
  { id: "FinTech & Banking", label: "FinTech & Banking", icon: "💳", desc: "Multi-currency settlement, KYC, PCI-DSS compliance" },
  { id: "Logistics & Fleet", label: "Logistics & Fleet", icon: "🚚", desc: "Real-time GPS telemetry, dispatch automation, proof of delivery" },
  { id: "SaaS & Enterprise", label: "SaaS & Enterprise", icon: "🚀", desc: "Multi-tenant architecture, subscription billing, RBAC" },
  { id: "EdTech & Learning", label: "EdTech & Training", icon: "🎓", desc: "Interactive student portals, AI assessments, video streaming" },
  { id: "Other", label: "Other Industry", icon: "⚡", desc: "Custom software engineering tailored to your workflow" },
];

const SOLUTION_TYPES = [
  {
    id: "Autonomous Agentic AI",
    title: "Autonomous Agentic AI & Workflows",
    desc: "Self-directed AI agents executing multi-step business operations, OCR extraction, and ERP mutations.",
    badge: "High ROI",
  },
  {
    id: "Custom Next.js Web & Mobile App",
    title: "Custom Next.js Web & Mobile Applications",
    desc: "Sub-400ms loading speeds, reactive UI, clean API architecture, and cross-platform mobile apps.",
    badge: "Popular",
  },
  {
    id: "Pharmacy & Business Cloud ERP",
    title: "Pharmacy & Business Cloud ERP",
    desc: "Multi-branch inventory synchronization, automated GST e-invoicing, and expiry quarantine locks.",
    badge: "Enterprise",
  },
  {
    id: "Enterprise RAG & AI Knowledge Base",
    title: "Enterprise RAG & AI Knowledge Base",
    desc: "Context-grounded semantic search over 100,000+ proprietary PDFs, contracts, and documents.",
    badge: "Proprietary",
  },
  {
    id: "Cloud DevOps, SRE & AMC Support",
    title: "Cloud Infrastructure, DevOps & 24/7 AMC",
    desc: "High-availability Docker/Kubernetes clusters, Cloudflare WAF, and automated zero-downtime CI/CD.",
    badge: "Infrastructure",
  },
];

const FEATURE_OPTIONS = [
  { id: "Autonomous Multi-Agent Task Delegation", label: "Autonomous Agent Delegation", category: "AI & Workflow" },
  { id: "Context-Grounded Vector RAG Knowledge Base", label: "Vector Search / RAG Engine", category: "AI & Workflow" },
  { id: "Enterprise Role-Based Access Control (RBAC)", label: "Granular RBAC & Permissions", category: "Security" },
  { id: "Cryptographic Audit Trail of All Mutations", label: "Cryptographic Audit Logging", category: "Security" },
  { id: "Automated GST E-Invoicing & E-Way Bill", label: "GST E-Invoicing & Accounting", category: "Integrations" },
  { id: "WhatsApp Bot & Automated Client Alerts", label: "WhatsApp Bot Notifications", category: "Integrations" },
  { id: "Real-Time Telemetry & Geo-Fencing GPS", label: "Real-Time Telemetry / GPS", category: "Mobile & IoT" },
  { id: "Offline Sync & Progressive Web App (PWA)", label: "Offline PWA Synchronization", category: "Mobile & IoT" },
  { id: "High-Concurrency Redis Caching (<10ms)", label: "Redis Micro-Caching Layer", category: "Performance" },
  { id: "Automated Database Backups with Point-in-Time Recovery", label: "Point-in-Time DB Recovery", category: "Performance" },
];

const TIMELINE_OPTIONS = [
  { id: "Rapid MVP (< 4 Weeks)", title: "Rapid MVP Sprint", duration: "3 - 4 Weeks", desc: "Fastest path to production with prioritized core features." },
  { id: "Standard Production (1 - 3 Months)", title: "Standard Production", duration: "6 - 10 Weeks", desc: "Comprehensive architecture, full testing suite, and hypercare warranty." },
  { id: "Enterprise Phased (3 - 6 Months)", title: "Enterprise Phased", duration: "12 - 20 Weeks", desc: "Multi-system legacy migration, high-compliance audit, and phased rollout." },
];

export function InteractiveEstimator({ embedMode = false }: { embedMode?: boolean }) {
  const [step, setStep] = useState(1);
  const [industry, setIndustry] = useState("Healthcare/Pharmacy");
  const [solutionType, setSolutionType] = useState("Autonomous Agentic AI");
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    "Autonomous Multi-Agent Task Delegation",
    "Enterprise Role-Based Access Control (RBAC)",
    "WhatsApp Bot & Automated Client Alerts",
  ]);
  const [timeline, setTimeline] = useState("Standard Production (1 - 3 Months)");

  // Contact Form Inputs
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Result state
  const [result, setResult] = useState<{
    leadNumber: string;
    architecture: RecommendedArchitecture;
    roi: RoiProjection;
    ballparkCostMin: number;
    ballparkCostMax: number;
    currency: string;
    timelineText: string;
  } | null>(null);

  const toggleFeature = (feature: string) => {
    if (selectedFeatures.includes(feature)) {
      setSelectedFeatures(selectedFeatures.filter((f) => f !== feature));
    } else {
      setSelectedFeatures([...selectedFeatures, feature]);
    }
  };

  const handleNext = () => {
    setError(null);
    if (step < 5) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    setError(null);
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmitEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim() || !email.includes("@")) return setError("Please enter a valid work email.");
    if (!phone.trim() || phone.length < 8) return setError("Please enter a valid phone number.");

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/estimator/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          industry,
          solutionType,
          features: selectedFeatures,
          timeline,
          name,
          email,
          phone,
          company,
          message,
          landingPage: typeof window !== "undefined" ? window.location.pathname : "/get-a-quote",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to calculate estimate.");
      }

      setResult({
        leadNumber: data.leadNumber,
        architecture: data.architecture,
        roi: data.roi,
        ballparkCostMin: data.ballparkCostMin,
        ballparkCostMax: data.ballparkCostMax,
        currency: data.currency,
        timelineText: data.timelineText,
      });

      trackConversion("estimator_submission", {
        solutionType,
        industry,
        ballparkMin: data.ballparkCostMin,
        ballparkMax: data.ballparkCostMax,
      });

      setStep(6);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative w-full rounded-3xl bg-[#090E1A] border border-slate-800 shadow-2xl overflow-hidden ${
        embedMode ? "p-6 sm:p-8" : "p-6 sm:p-10 lg:p-12"
      }`}
    >
      {/* Background glow effects */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Progress Bar Header */}
      {step < 6 && (
        <div className="relative z-10 mb-8 pb-6 border-b border-slate-800/80">
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-mono text-blue-400 font-bold uppercase tracking-wider">
              Step {step} of 5 &bull; {step === 1 && "Target Industry"}
              {step === 2 && "Solution Architecture"}
              {step === 3 && "Key Capabilities"}
              {step === 4 && "Timeline & Scale"}
              {step === 5 && "Unlock Architecture Scope"}
            </span>
            <span className="text-slate-400 font-mono">{step * 20}% Completed</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-all duration-300 rounded-full"
              style={{ width: `${step * 20}%` }}
            />
          </div>
        </div>
      )}

      {/* STEP 1: INDUSTRY SELECTOR */}
      {step === 1 && (
        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400 uppercase tracking-wider">
              Domain Context
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Which industry defines your business?
            </h2>
            <p className="text-sm text-slate-400">
              Our architectural patterns, compliance modules, and database schemas dynamically adapt to your domain.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-2">
            {INDUSTRIES.map((ind) => {
              const isSelected = industry === ind.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => setIndustry(ind.id)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-200 group flex flex-col justify-between ${
                    isSelected
                      ? "bg-blue-600/15 border-blue-500 shadow-lg shadow-blue-500/10 ring-1 ring-blue-500"
                      : "bg-[#0F172A] border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{ind.icon}</span>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected
                          ? "border-blue-500 bg-blue-500"
                          : "border-slate-700 group-hover:border-slate-500"
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-sm text-white">{ind.label}</div>
                    <div className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {ind.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all"
            >
              Continue to Solution Type <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SOLUTION TYPE SELECTOR */}
      {step === 2 && (
        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 uppercase tracking-wider">
              Engineering Scope
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              What type of solution do you need engineered?
            </h2>
            <p className="text-sm text-slate-400">
              Select the core technical objective. We support hybrid and phased implementations.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            {SOLUTION_TYPES.map((sol) => {
              const isSelected = solutionType === sol.id;
              return (
                <button
                  key={sol.id}
                  type="button"
                  onClick={() => setSolutionType(sol.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 ${
                    isSelected
                      ? "bg-indigo-600/15 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500"
                      : "bg-[#0F172A] border-slate-800 hover:border-slate-700 hover:bg-slate-900/60"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base text-white">{sol.title}</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                        {sol.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">{sol.desc}</p>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full border flex-shrink-0 flex items-center justify-center ${
                      isSelected ? "border-indigo-500 bg-indigo-500" : "border-slate-700"
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-semibold transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all"
            >
              Select Capabilities <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: FEATURE CHIPS */}
      {step === 3 && (
        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/10 border border-violet-500/30 text-violet-400 uppercase tracking-wider">
              Capabilities & Integrations
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Select specific capabilities required
            </h2>
            <p className="text-sm text-slate-400">
              Toggle the features you anticipate needing. You can adjust or expand these during architectural review.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {FEATURE_OPTIONS.map((feat) => {
              const isChecked = selectedFeatures.includes(feat.id);
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => toggleFeature(feat.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all duration-200 flex items-center justify-between gap-3 ${
                    isChecked
                      ? "bg-violet-600/15 border-violet-500 shadow-sm"
                      : "bg-[#0F172A] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">
                      {feat.category}
                    </span>
                    <div className="font-semibold text-xs text-white mt-0.5">{feat.label}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                      isChecked
                        ? "bg-violet-600 border-violet-500 text-white"
                        : "border-slate-700 bg-slate-800/50"
                    }`}
                  >
                    {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-semibold transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all"
            >
              Target Timeline <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: TIMELINE & SCALE */}
      {step === 4 && (
        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 uppercase tracking-wider">
              Deployment Velocity
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              What is your target launch timeframe?
            </h2>
            <p className="text-sm text-slate-400">
              We allocate dedicated engineering teams based on your release milestones.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
            {TIMELINE_OPTIONS.map((t) => {
              const isSelected = timeline === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTimeline(t.id)}
                  className={`text-left p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                    isSelected
                      ? "bg-emerald-600/15 border-emerald-500 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500"
                      : "bg-[#0F172A] border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="space-y-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">{t.duration}</span>
                    <div className="font-bold text-base text-white">{t.title}</div>
                    <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-800 flex justify-end">
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected ? "border-emerald-500 bg-emerald-500" : "border-slate-700"
                      }`}
                    >
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-semibold transition-all"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm shadow-lg shadow-blue-600/25 transition-all"
            >
              Unlock Estimate & Blueprint <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 5: CONTACT INFORMATION FORM */}
      {step === 5 && (
        <form onSubmit={handleSubmitEstimate} className="relative z-10 space-y-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400 uppercase tracking-wider">
              Instant Generation
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Where should we send your full Architecture Scope?
            </h2>
            <p className="text-sm text-slate-400">
              Provide your contact details to instantly unlock the architecture breakdown, ballpark cost range, and ROI calculations.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajesh Singhania"
                className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Work Email <span className="text-rose-400">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rajesh@pharmaenterprise.com"
                className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                WhatsApp / Phone Number <span className="text-rose-400">*</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98250 12345"
                className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Company / Organization Name
              </label>
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Singhania HealthCare Ltd"
                className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Additional Requirements or Legacy System Constraints (Optional)
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. We have an on-premise Oracle ERP that needs to synchronize with our new agentic pipeline..."
              className="w-full px-4 py-3 rounded-xl bg-[#0F172A] border border-slate-800 text-white text-sm focus:border-blue-500 focus:outline-none resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-sm font-semibold transition-all disabled:opacity-50"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white font-extrabold text-sm shadow-xl shadow-blue-600/25 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Formulating Architecture...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Generate Architecture & Ballpark Estimate &rarr;
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 6: DYNAMIC RESULT REVEAL */}
      {step === 6 && result && (
        <div className="relative z-10 space-y-8 animate-fadeIn">
          {/* Header Summary */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 mb-2">
                <CheckCircle2 className="w-3.5 h-3.5" /> Scope Formulated Successfully
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {result.architecture.blueprintTitle}
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-1">
                Lead Reference: <strong className="text-blue-400">{result.leadNumber}</strong> &bull; Client: {name} ({company || "Direct"})
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/918488899089?text=${encodeURIComponent(
                  `Hi Devsinh, I just generated an architecture scope on xpertwebsolution.com for ${result.architecture.blueprintTitle} (Ref: ${result.leadNumber}). Let's discuss kickoff.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all"
              >
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp &rarr;
              </a>
            </div>
          </div>

          {/* Investment & Timeline Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-950/40 to-slate-900 border border-blue-500/30">
              <div className="text-xs uppercase font-bold tracking-wider text-blue-400 flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" /> Estimated Investment
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                ₹{(result.ballparkCostMin / 100000).toFixed(1)}L - ₹{(result.ballparkCostMax / 100000).toFixed(1)}L
              </div>
              <div className="text-xs text-slate-400 mt-1 font-mono">
                ~${result.architecture.estimatedCostUsd.min.toLocaleString()} - ${result.architecture.estimatedCostUsd.max.toLocaleString()} USD
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-500/30">
              <div className="text-xs uppercase font-bold tracking-wider text-indigo-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Projected Timeline
              </div>
              <div className="text-2xl sm:text-3xl font-black text-white mt-2">
                {result.timelineText}
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Phased milestones with weekly staging sprints
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/30">
              <div className="text-xs uppercase font-bold tracking-wider text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Projected ROI Savings
              </div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-300 mt-2">
                ~{result.roi.weeklyHoursSaved} hrs/wk
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Payback period: ~{result.roi.paybackPeriodMonths} months
              </div>
            </div>
          </div>

          {/* Architectural Layers */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" /> Recommended Architectural Blueprint
            </h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              {result.architecture.summary}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {result.architecture.layers.map((layer, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 font-mono text-xs font-bold flex items-center justify-center">
                      {idx + 1}
                    </div>
                    <div className="font-bold text-sm text-white">{layer.layer}</div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {layer.technologies.map((t, tidx) => (
                      <span
                        key={tidx}
                        className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed pt-1">{layer.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Phased Milestones */}
          <div className="space-y-4 pt-2">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" /> Phased Engineering Milestones
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {result.architecture.devMilestones.map((m, idx) => (
                <div key={idx} className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-indigo-400">{m.weeks}</span>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      Sprint {idx + 1}
                    </span>
                  </div>
                  <div className="font-bold text-sm text-white">{m.phase}</div>
                  <ul className="space-y-1 pt-1">
                    {m.deliverables.map((d, didx) => (
                      <li key={didx} className="text-xs text-slate-400 flex items-start gap-1.5 leading-relaxed">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Call to action banner */}
          <div className="p-6 rounded-2xl bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-slate-900 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-bold text-base text-white">
                Ready to review this architecture with Lead Architect Devsinh Vaghela?
              </div>
              <p className="text-xs text-slate-400 mt-1">
                A copy of this scope has been dispatched to <strong>{email}</strong>. We provide a complimentary 30-minute system design review.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setResult(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Configure Another
              </button>
              <a
                href={`https://wa.me/918488899089?text=${encodeURIComponent(
                  `Hi Devsinh, I am ready to review the architecture scope for ${result.architecture.blueprintTitle} (Ref: ${result.leadNumber}).`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/25"
              >
                Schedule Kickoff &rarr;
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
