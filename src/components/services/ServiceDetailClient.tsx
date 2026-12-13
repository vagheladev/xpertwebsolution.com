"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Code,
  GitBranch,
  ShieldCheck,
  CheckCircle2,
  Zap,
  FileText,
  Layers,
  Sparkles,
  Workflow,
  Cpu,
  Boxes,
  Database,
  ShieldAlert,
  Calendar,
  ShoppingCart,
  FileCheck,
  Building,
  Calculator,
  Users,
  BarChart,
  BookOpen,
  MessageSquare,
  Globe,
  Code2,
  Server,
  Brain,
  Cloud,
  Monitor,
  Layout,
  CreditCard,
  Search,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  MessageCircle,
  ExternalLink,
  Shield,
  Clock,
  Sparkle,
} from "lucide-react";
import { SeoServiceItem } from "@/data/seo-services";
import { trackConversion } from "@/lib/seo-conversion-tracker";

const ICON_MAP: Record<string, any> = {
  Bot,
  Code,
  GitBranch,
  ShieldCheck,
  CheckCircle2,
  Zap,
  FileText,
  Layers,
  Sparkles,
  Workflow,
  Cpu,
  Boxes,
  Database,
  ShieldAlert,
  Calendar,
  ShoppingCart,
  FileCheck,
  Building,
  Calculator,
  Users,
  BarChart,
  BookOpen,
  MessageSquare,
  Globe,
  Code2,
  Server,
  Brain,
  Cloud,
  Monitor,
  Layout,
  CreditCard,
  Search,
};

interface ServiceDetailClientProps {
  service: SeoServiceItem;
}

export function ServiceDetailClient({ service }: ServiceDetailClientProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [projectBrief, setProjectBrief] = useState("");

  const whatsappMessage = encodeURIComponent(
    `Hello Xpert Web Solution team, I am interested in your ${service.title} services. Could we schedule a discovery call?`
  );
  const whatsappUrl = `https://wa.me/918488899089?text=${whatsappMessage}`;

  const handleWhatsAppClick = () => {
    trackConversion("whatsapp_click", {
      service: service.slug,
      channel: "whatsapp_direct",
      destination: whatsappUrl,
    });
  };

  const handleDirectInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone) {
      alert("Please fill in your name, email, and phone number.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: clientName,
          email: clientEmail,
          phone: clientPhone,
          projectType: service.title,
          message: projectBrief || `Inquiry from dedicated landing page: ${service.title}`,
        }),
      }).then((r) => r.json());

      if (res.success) {
        setFormSubmitted(true);
        trackConversion("request_quote", {
          service: service.slug,
          serviceTitle: service.title,
        });
      } else {
        alert(res.message || "Failed to submit inquiry. Please try again.");
      }
    } catch (err: any) {
      alert("Network error. Please try again or reach out on WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-100">
      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <nav className="flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-blue-400 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <Link href="/services" className="hover:text-blue-400 transition-colors">
            Services
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          <span className="text-cyan-400 font-medium truncate">{service.title}</span>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-8 pb-16 lg:pb-24 border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{service.heroBadge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
              {service.headline}
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
              {service.subheadline}
            </p>

            {/* Quick Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <a
                href="#inquiry-form"
                onClick={() =>
                  trackConversion("contact_intent", {
                    service: service.slug,
                    action: "hero_cta_scroll",
                  })
                }
                className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm shadow-xl shadow-blue-500/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>{service.ctaText}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={handleWhatsAppClick}
                className="px-5 py-3.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Instant WhatsApp Consultation</span>
              </a>
            </div>

            {/* Focus Keywords Pills */}
            <div className="pt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
              <span className="font-semibold text-slate-300">Target Focus:</span>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-cyan-300 font-mono">
                {service.focusKeyword}
              </span>
              {service.secondaryKeywords.map((kw, i) => (
                <span
                  key={i}
                  className="px-2.5 py-0.5 rounded-md bg-slate-900/60 border border-slate-800 text-slate-400 font-mono"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Strategic Overview & Pillars */}
      <section className="py-16 bg-slate-950/60 border-b border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400">
                Architectural Scoping & Blueprint
              </h2>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                Engineered for Reliability, Scalability & Enterprise Governance
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {service.overview}
              </p>
            </div>

            <div className="lg:col-span-6 space-y-4">
              {service.pillars.map((pillar, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <h4 className="text-sm font-bold text-white">{pillar.title}</h4>
                  </div>
                  <p className="text-xs text-slate-400 pl-6 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Core Technical Capabilities Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            Technical Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
            What We Deliver in This Practice
          </h2>
          <p className="text-sm text-slate-400">
            Battle-tested engineering competencies delivered with production-ready code, automated CI/CD tests, and complete documentation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {service.capabilities.map((cap, idx) => {
            const Icon = ICON_MAP[cap.icon] || Cpu;
            return (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/40 hover:bg-slate-900 transition-all space-y-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {cap.title}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technology Stack Grid */}
      <section className="py-16 bg-slate-950/80 border-y border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
              Technology Ecosystem
            </span>
            <h3 className="text-2xl font-bold text-white mt-1">
              Production Architecture & Frameworks
            </h3>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 max-w-3xl mx-auto">
            {service.techStack.map((tech, idx) => (
              <span
                key={idx}
                className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-mono font-medium shadow-md hover:border-slate-700 transition-colors"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl font-extrabold text-white">
            Architecture, Delivery & Engagement
          </h2>
        </div>

        <div className="space-y-4">
          {service.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-slate-900/90 border border-slate-800 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="text-sm font-bold text-white">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      isOpen ? "rotate-180 text-blue-400" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Conversion Form Section */}
      <section id="inquiry-form" className="py-20 bg-slate-950 border-t border-slate-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Direct Engineering Engagement
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                Request a Proposal for {service.title}
              </h3>
              <p className="text-xs text-slate-400">
                Direct engagement with senior solutions architects. We respond within 24 hours with an initial architectural roadmap and project quote.
              </p>
            </div>

            {formSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-lg font-bold text-white">Proposal Request Received</h4>
                <p className="text-xs text-slate-300 max-w-md mx-auto">
                  Thank you! Our engineering team will review your specifications and reach out with architectural recommendations.
                </p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleWhatsAppClick}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-all mt-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Reach out immediately on WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleDirectInquiry} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Your Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="e.g. Alexander Vance"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Work Email <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="alex@enterprise.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">
                      Phone / WhatsApp <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+1 (555) 000-0000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">
                    Project Requirements & Architectural Objectives
                  </label>
                  <textarea
                    rows={4}
                    value={projectBrief}
                    onChange={(e) => setProjectBrief(e.target.value)}
                    placeholder="Briefly describe your existing infrastructure, data sources, user scale, and key functional requirements..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Protected by bilateral NDA. Zero spam, ever.</span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-xl shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? "Transmitting..." : "Submit Proposal Request"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
