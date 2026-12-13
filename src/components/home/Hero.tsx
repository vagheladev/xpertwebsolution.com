"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  Brain,
  Zap,
  ShieldCheck,
  Workflow,
  Network,
  Activity,
  Radio,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type MeshNodeId = "swarm" | "rag" | "tools" | "shield";

interface HeroHeadlineVariation {
  id: number;
  badge_text: string;
  title_prefix: string;
  title_highlight: string;
  subtitle: string;
  cta_primary_text?: string;
  cta_primary_link?: string;
  cta_secondary_text?: string;
  cta_secondary_link?: string;
}

const DEFAULT_HERO_VARIATION: HeroHeadlineVariation = {
  id: 1,
  badge_text: "Next-Gen AI & Enterprise Software Engineering • High-Speed Web Hosting",
  title_prefix: "Building Intelligent ",
  title_highlight: "Digital Solutions for Tomorrow.",
  subtitle:
    "We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering and business automation.",
  cta_primary_text: "Explore AI Engineering",
  cta_primary_link: "/ai-solutions",
  cta_secondary_text: "Discuss Your Project",
  cta_secondary_link: "/contact",
};

interface MeshNodeSpec {
  id: MeshNodeId;
  title: string;
  subtitle: string;
  liveAction: string;
  latencyMs: number;
  throughput: string;
  accentHex: string;
  borderActive: string;
  iconBg: string;
  dotColor: string;
  pathD: string;
  reversePathD: string;
  positionClass: string;
  icon: React.ElementType;
}

const MESH_NODES: MeshNodeSpec[] = [
  {
    id: "swarm",
    title: "Multi-Agent Swarm",
    subtitle: "Cooperative Workflows",
    liveAction: "Coordinating 4 parallel reasoning agents",
    latencyMs: 124,
    throughput: "312 tasks/m",
    accentHex: "#3b82f6",
    borderActive: "border-blue-400/80 ring-2 ring-blue-500/35 shadow-[0_0_28px_rgba(59,130,246,0.35)]",
    iconBg: "bg-blue-500/20 text-blue-300 border border-blue-400/30",
    dotColor: "bg-blue-400",
    pathD: "M 92 62 C 145 78, 165 135, 200 170",
    reversePathD: "M 200 170 C 165 135, 145 78, 92 62",
    positionClass: "top-2 left-2 sm:left-3",
    icon: Network,
  },
  {
    id: "rag",
    title: "Enterprise RAG",
    subtitle: "Zero Hallucination",
    liveAction: "Indexing private vector embeddings",
    latencyMs: 112,
    throughput: "1.8M vec/s",
    accentHex: "#8b5cf6",
    borderActive: "border-violet-400/80 ring-2 ring-violet-500/35 shadow-[0_0_28px_rgba(139,92,246,0.35)]",
    iconBg: "bg-violet-500/20 text-violet-300 border border-violet-400/30",
    dotColor: "bg-violet-400",
    pathD: "M 308 62 C 255 78, 235 135, 200 170",
    reversePathD: "M 200 170 C 235 135, 255 78, 308 62",
    positionClass: "top-2 right-2 sm:right-3",
    icon: Zap,
  },
  {
    id: "tools",
    title: "Tool Invocation",
    subtitle: "Automated Actions",
    liveAction: "Executing ERP & API webhooks securely",
    latencyMs: 138,
    throughput: "8 Pillars",
    accentHex: "#10b981",
    borderActive: "border-emerald-400/80 ring-2 ring-emerald-500/35 shadow-[0_0_28px_rgba(16,185,129,0.35)]",
    iconBg: "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30",
    dotColor: "bg-emerald-400",
    pathD: "M 92 278 C 145 262, 165 205, 200 170",
    reversePathD: "M 200 170 C 165 205, 145 262, 92 278",
    positionClass: "bottom-2 left-2 sm:left-3",
    icon: Workflow,
  },
  {
    id: "shield",
    title: "Enterprise Shield",
    subtitle: "End-to-End Encrypted",
    liveAction: "Verifying zero-trust TLS & policy guardrails",
    latencyMs: 119,
    throughput: "99.98% SLA",
    accentHex: "#06b6d4",
    borderActive: "border-cyan-400/80 ring-2 ring-cyan-500/35 shadow-[0_0_28px_rgba(6,182,212,0.35)]",
    iconBg: "bg-cyan-500/20 text-cyan-300 border border-cyan-400/30",
    dotColor: "bg-cyan-400",
    pathD: "M 308 278 C 255 262, 235 205, 200 170",
    reversePathD: "M 200 170 C 235 205, 255 262, 308 278",
    positionClass: "bottom-2 right-2 sm:right-3",
    icon: ShieldCheck,
  },
];

export function Hero() {
  const { t } = useLanguage();
  const [headlines, setHeadlines] = useState<HeroHeadlineVariation[]>([DEFAULT_HERO_VARIATION]);
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const [headlineVisible, setHeadlineVisible] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredNode, setHoveredNode] = useState<MeshNodeId | null>(null);
  const [pulseCount, setPulseCount] = useState(1420);

  // Load Hero Headline Variations from Admin Backend
  useEffect(() => {
    let mounted = true;
    fetch("/api/hero-headlines")
      .then((res) => res.json())
      .then((data) => {
        if (mounted && data.success && Array.isArray(data.headlines) && data.headlines.length > 0) {
          setHeadlines(data.headlines);
          setHeadlineIndex(0);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Rotate Hero Headline & Description every 10 seconds with smooth slide/fade effect
  useEffect(() => {
    if (headlines.length <= 1) return;
    let swapTimeout: number | undefined;
    const rotateTimer = window.setInterval(() => {
      setHeadlineVisible(false);
      swapTimeout = window.setTimeout(() => {
        setHeadlineIndex((prev) => (prev + 1) % headlines.length);
        setHeadlineVisible(true);
      }, 320);
    }, 10000);

    return () => {
      window.clearInterval(rotateTimer);
      if (swapTimeout) window.clearTimeout(swapTimeout);
    };
  }, [headlines.length]);

  const handleSelectHeadline = (idx: number) => {
    if (idx === headlineIndex) return;
    setHeadlineVisible(false);
    window.setTimeout(() => {
      setHeadlineIndex(idx);
      setHeadlineVisible(true);
    }, 240);
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % MESH_NODES.length);
      setPulseCount((prev) => prev + Math.floor(Math.random() * 5) + 1);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  const currentHeadline = headlines[headlineIndex] || DEFAULT_HERO_VARIATION;
  const currentNode =
    MESH_NODES.find((n) => n.id === hoveredNode) || MESH_NODES[activeIndex];

  return (
    <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden bg-transparent text-slate-100 pt-28 pb-16 lg:py-24">
      {/* Dynamic Background Mesh Gradients */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `radial-gradient(rgba(0, 102, 255, 0.25) 1px, transparent 1px), radial-gradient(rgba(124, 58, 237, 0.2) 1px, transparent 1px)`,
            backgroundSize: "40px 40px",
            backgroundPosition: "0 0, 20px 20px",
          }}
        />
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/15 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[550px] h-[550px] bg-violet-600/15 rounded-full blur-[140px]" />
        <div className="absolute top-10 right-10 w-[350px] h-[350px] bg-cyan-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 w-full z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Hero Content (Live 10-Second Admin Variations with Transition Effect) */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            <div
              className={`transition-all duration-500 ease-out space-y-6 ${
                headlineVisible
                  ? "opacity-100 translate-y-0 blur-0"
                  : "opacity-0 -translate-y-2 blur-[2px]"
              }`}
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs sm:text-sm font-semibold tracking-wide backdrop-blur-md shadow-lg shadow-blue-500/10">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500" />
                </span>
                <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{currentHeadline.badge_text || t.hero.badge}</span>
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] text-white">
                {currentHeadline.title_prefix}{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-500">
                  {currentHeadline.title_highlight}
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-300 max-w-2xl leading-relaxed mx-auto lg:mx-0 font-normal">
                {currentHeadline.subtitle}
              </p>
            </div>

            {/* Interactive 10s Rotation Indicator Dots */}
            {headlines.length > 1 && (
              <div className="flex items-center justify-center lg:justify-start gap-2">
                {headlines.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => handleSelectHeadline(idx)}
                    title={`${item.title_prefix}${item.title_highlight}`}
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      idx === headlineIndex
                        ? "w-8 bg-gradient-to-r from-cyan-400 to-blue-500 shadow-sm shadow-cyan-400/50"
                        : "w-2.5 bg-slate-700 hover:bg-slate-500"
                    }`}
                  />
                ))}
                <span className="ml-2 text-[11px] font-mono text-slate-400">
                  {headlineIndex + 1}/{headlines.length} • 10s live cycle
                </span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
              <Link
                href={currentHeadline.cta_primary_link || "/ai-solutions"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold text-base shadow-xl shadow-blue-600/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] group"
              >
                <span>{currentHeadline.cta_primary_text || t.hero.exploreBtn}</span>
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href={currentHeadline.cta_secondary_link || "/contact"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 hover:text-white font-semibold text-base border border-slate-700/80 hover:border-blue-500/50 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>{currentHeadline.cta_secondary_text || t.hero.discussBtn}</span>
                <Sparkles className="w-4 h-4 text-violet-400" />
              </Link>
            </div>

            {/* Verified Trust Stats Strip */}
            <div className="pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center lg:text-left">
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/60 backdrop-blur-sm">
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center justify-center lg:justify-start gap-1">
                  <span>12+</span>
                  <span className="text-blue-400 text-lg">Years</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">{t.hero.statsYears}</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/60 backdrop-blur-sm">
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center justify-center lg:justify-start gap-1">
                  <span>150+</span>
                  <span className="text-cyan-400 text-lg">Deployed</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">{t.hero.statsProjects}</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/60 backdrop-blur-sm">
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center justify-center lg:justify-start gap-1">
                  <span>99.9%</span>
                  <span className="text-emerald-400 text-lg">Uptime</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">{t.hero.statsUptime}</div>
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800/60 backdrop-blur-sm">
                <div className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center justify-center lg:justify-start gap-1">
                  <span>10+</span>
                  <span className="text-violet-400 text-lg">Countries</span>
                </div>
                <div className="text-xs text-slate-400 mt-1">{t.hero.statsGlobal}</div>
              </div>
            </div>
          </div>

          {/* Right Column: Live Interconnected AI Agent Mesh & Core Brain */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-xl lg:max-w-none">
              <div className="relative p-5 sm:p-7 rounded-3xl bg-gradient-to-b from-[#0C1530] via-[#091024] to-[#060A18] border border-cyan-500/25 ring-1 ring-white/10 backdrop-blur-xl shadow-[0_28px_80px_-15px_rgba(37,99,235,0.45)] overflow-hidden">
                {/* Ambient mesh glow */}
                <div
                  className="absolute inset-0 pointer-events-none opacity-40 transition-colors duration-700"
                  style={{
                    background: `radial-gradient(circle at 50% 48%, ${currentNode.accentHex}24 0%, transparent 65%)`,
                  }}
                />

                {/* Top Terminal Bar */}
                <div className="relative z-10 flex items-center justify-between pb-3.5 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-[11px] sm:text-xs text-slate-300 font-mono ml-1.5">
                      xpert-agent-mesh <span className="text-cyan-400">// live</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-300 bg-emerald-500/15 px-2.5 py-1 rounded-full border border-emerald-400/30 shadow-sm">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span>AUTONOMOUS LIVE</span>
                  </div>
                </div>

                {/* Live Neural Mesh Canvas */}
                <div className="my-4 relative h-[340px] sm:h-[360px] flex items-center justify-center select-none">
                  {/* Rotating Orbital Halos */}
                  <div
                    className="absolute w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-dashed border-cyan-400/25 pointer-events-none animate-spin"
                    style={{ animationDuration: "24s" }}
                  />
                  <div
                    className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full border border-indigo-400/15 pointer-events-none animate-spin"
                    style={{ animationDuration: "36s", animationDirection: "reverse" }}
                  />
                  <div className="absolute w-44 h-44 rounded-full bg-blue-500/10 blur-2xl animate-pulse pointer-events-none" />

                  {/* SVG Synapses Joining All 4 Nodes Directly With Core Brain */}
                  <svg
                    viewBox="0 0 400 340"
                    className="absolute inset-0 w-full h-full pointer-events-none z-0"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      {MESH_NODES.map((node) => (
                        <radialGradient key={`grad-${node.id}`} id={`nodeGlow-${node.id}`}>
                          <stop offset="0%" stopColor={node.accentHex} stopOpacity="1" />
                          <stop offset="100%" stopColor={node.accentHex} stopOpacity="0" />
                        </radialGradient>
                      ))}
                    </defs>

                    {MESH_NODES.map((node, i) => {
                      const isActive = currentNode.id === node.id;
                      const pathId = `synapse-${node.id}`;
                      const revPathId = `synapse-rev-${node.id}`;
                      return (
                        <g key={node.id}>
                          {/* Invisible reference paths */}
                          <path id={pathId} d={node.pathD} fill="none" />
                          <path id={revPathId} d={node.reversePathD} fill="none" />

                          {/* Outer soft aura on active synapse */}
                          <path
                            d={node.pathD}
                            fill="none"
                            stroke={node.accentHex}
                            strokeWidth={isActive ? 6 : 2}
                            strokeOpacity={isActive ? 0.25 : 0.08}
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          />

                          {/* Core neural filament */}
                          <path
                            d={node.pathD}
                            fill="none"
                            stroke={node.accentHex}
                            strokeWidth={isActive ? 2.6 : 1.4}
                            strokeOpacity={isActive ? 0.95 : 0.35}
                            strokeDasharray="6 5"
                            strokeLinecap="round"
                            className="transition-all duration-500"
                          >
                            <animate
                              attributeName="stroke-dashoffset"
                              from="22"
                              to="0"
                              dur={isActive ? "1.1s" : "2.6s"}
                              repeatCount="indefinite"
                            />
                          </path>

                          {/* Live Traveling Data Pulse Packet (Node -> Core Brain) */}
                          <circle r={isActive ? 4.5 : 2.8} fill={node.accentHex}>
                            <animateMotion
                              dur={isActive ? "1.35s" : `${2.2 + i * 0.35}s`}
                              repeatCount="indefinite"
                            >
                              <mpath href={`#${pathId}`} />
                            </animateMotion>
                          </circle>

                          {/* Return Signal Pulse Packet (Core Brain -> Node) */}
                          <circle
                            r={isActive ? 3.5 : 2}
                            fill="#ffffff"
                            opacity={isActive ? 0.95 : 0.45}
                          >
                            <animateMotion
                              dur={isActive ? "1.6s" : `${2.8 + i * 0.3}s`}
                              begin="0.5s"
                              repeatCount="indefinite"
                            >
                              <mpath href={`#${revPathId}`} />
                            </animateMotion>
                          </circle>
                        </g>
                      );
                    })}
                  </svg>

                  {/* Center Core Brain Orchestrator Hub */}
                  <button
                    type="button"
                    onClick={() => setHoveredNode(null)}
                    className="relative z-20 flex flex-col items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 shadow-[0_0_40px_rgba(59,130,246,0.55)] border-2 border-cyan-300/70 transition-transform duration-300 hover:scale-105 focus:outline-none"
                  >
                    <span
                      className="absolute -inset-1.5 rounded-3xl border border-cyan-400/40 animate-pulse pointer-events-none"
                    />
                    <Brain className="w-9 h-9 sm:w-10 sm:h-10 text-white drop-shadow-[0_0_12px_rgba(255,255,255,0.65)]" />
                    <span className="text-[11px] font-extrabold text-white uppercase tracking-wider mt-1.5">
                      Core Brain
                    </span>
                    <span className="text-[9px] font-mono text-cyan-200 flex items-center gap-1 mt-0.5">
                      <Radio className="w-2.5 h-2.5 animate-pulse text-emerald-300" />
                      <span>RAG Sync</span>
                    </span>
                  </button>

                  {/* 4 Interactive Connected Satellite Nodes */}
                  {MESH_NODES.map((node) => {
                    const Icon = node.icon;
                    const isActive = currentNode.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onMouseEnter={() => setHoveredNode(node.id)}
                        onMouseLeave={() => setHoveredNode(null)}
                        onClick={() => setHoveredNode(node.id)}
                        className={`absolute ${node.positionClass} z-10 flex items-center gap-2 sm:gap-2.5 p-2 sm:p-2.5 rounded-xl bg-[#0D1631]/95 backdrop-blur-md border transition-all duration-300 text-left max-w-[162px] sm:max-w-[195px] cursor-pointer ${
                          isActive
                            ? `${node.borderActive} scale-[1.04]`
                            : "border-slate-700/80 hover:border-slate-500 shadow-lg opacity-90"
                        }`}
                      >
                        <div className={`p-1.5 sm:p-2 rounded-lg shrink-0 ${node.iconBg}`}>
                          <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] sm:text-xs font-bold text-white truncate">
                              {node.title}
                            </span>
                            {isActive && (
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${node.dotColor} animate-ping shrink-0`}
                              />
                            )}
                          </div>
                          <div className="text-[9px] sm:text-[10px] text-slate-400 truncate">
                            {node.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Live Synapse Stream Bar */}
                <div className="relative z-10 mb-3 px-3 py-2 rounded-xl bg-slate-950/80 border border-cyan-500/20 flex items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-2 min-w-0">
                    <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0 animate-pulse" />
                    <span className="text-cyan-300 font-semibold truncate">
                      Core Brain ↔ {currentNode.title}:
                    </span>
                    <span className="text-slate-300 truncate hidden sm:inline">
                      {currentNode.liveAction}
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold shrink-0">
                    #{pulseCount}
                  </span>
                </div>

                {/* Live Real-Time Telemetry Bar */}
                <div className="relative z-10 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded-xl bg-slate-950/75 border border-slate-800/80">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Avg Response</div>
                    <div className="text-sm font-bold font-mono text-emerald-400 tabular-nums">
                      {currentNode.latencyMs} ms
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/75 border border-slate-800/80">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Active Stream</div>
                    <div className="text-xs sm:text-sm font-bold font-mono text-blue-400 truncate">
                      {currentNode.throughput}
                    </div>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-950/75 border border-slate-800/80">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">SLA Target</div>
                    <div className="text-sm font-bold font-mono text-violet-400">99.98%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
