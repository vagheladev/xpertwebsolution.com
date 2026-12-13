import React from "react";
import type { Metadata } from "next";
import { InteractiveEstimator } from "@/components/crm/InteractiveEstimator";
import { ShieldCheck, Cpu, BrainCircuit, Sparkles, CheckCircle2, Clock, Users, ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "AI & Software Scope Cost Estimator | Xpert Web Solution",
  },
  description:
    "Calculate custom Agentic AI, ERP & Next.js project architecture, delivery milestones, and ballpark cost in 2 minutes with Xpert Web Solution.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/get-a-quote",
  },
  openGraph: {
    title: "AI & Software Scope Cost Estimator | Xpert Web Solution",
    description:
      "Calculate custom Agentic AI, ERP & Next.js project architecture, delivery milestones, and ballpark cost in 2 minutes with Xpert Web Solution.",
    url: "https://www.xpertwebsolution.com/get-a-quote",
    siteName: "Xpert Web Solution",
    images: [
      {
        url: "https://www.xpertwebsolution.com/images/hero-share.png",
        width: 1200,
        height: 630,
        alt: "Xpert Web Solution AI Estimator",
      },
    ],
    type: "website",
  },
};

const FAQS = [
  {
    q: "How accurate is the preliminary architecture and cost estimate?",
    a: "Our estimator engine is calibrated using real-world delivery data from over 100 enterprise engineering projects across India, North America, and Europe. It accounts for architectural layers, third-party integrations, compliance constraints, and sprint velocity. While preliminary, it provides an accurate investment baseline prior to detailed technical discovery.",
  },
  {
    q: "What happens after I generate an architecture scope?",
    a: "A technical specification summary is immediately dispatched to your email. Our Lead Architect, Devsinh Vaghela, personally reviews your configuration and prepares a complimentary 30-minute system design review session via Google Meet or WhatsApp.",
  },
  {
    q: "Do you sign a Mutual Non-Disclosure Agreement (NDA)?",
    a: "Yes, absolutely. We enforce strict data confidentiality. Before code access or proprietary document ingestion, we execute bilateral NDAs to protect your intellectual property.",
  },
  {
    q: "What tech stack will be used for my enterprise solution?",
    a: "Depending on your selection, we engineer with Next.js 15, TypeScript, Tailwind CSS, Python FastAPI / Node.js, LangGraph for agentic reasoning, MySQL 8.0 / PostgreSQL with pgvector, and Cloudflare WAF enterprise infrastructure.",
  },
];

export default function GetAQuotePage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* FAQ Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero Header */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-blue-500/10 border border-blue-500/30 text-blue-400">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Interactive AI & Software Engineering Estimator</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight max-w-4xl mx-auto">
          Formulate Your Project Architecture &{" "}
          <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent">
            Ballpark Investment
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Select your business industry, solution type, and required capabilities. Our rule & AI engine configures an immediate architectural blueprint, estimated delivery timeline, and ROI projection.
        </p>

        {/* Trust Badges Bar */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 pt-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>100% Confidential & Bull; Mutual NDA</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <span>2-Minute Interactive Setup</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>100+ Enterprise Deployments</span>
          </div>
        </div>
      </section>

      {/* Main Interactive Wizard */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <InteractiveEstimator />
      </section>

      {/* Why Choose XWS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Enterprise Rigor. Zero Technical Debt.
          </h2>
          <p className="text-sm text-slate-400">
            Every quote generated is backed by our production-tested engineering methodology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#090E1A] border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-base text-white">First-Principles Architecture</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We design modular, low-coupling systems using clean repository patterns, typed contracts, and ACID-compliant transaction flows.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#090E1A] border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-base text-white">AI with Measurable Purpose</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              We avoid superficial AI wrappers. We build autonomous agentic workflows that solve concrete data entry, reconciliation, and customer operations.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#090E1A] border border-slate-800 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/30 text-violet-400 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-base text-white">Founder-Led Engineering</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every system is personally reviewed by Lead Architect Devsinh Vaghela, ensuring code quality, security compliance, and long-term maintainability.
            </p>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-slate-800/80">
        <div className="text-center space-y-2 mb-10">
          <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">
            Transparency & Process
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-[#090E1A] border border-slate-800 space-y-2">
              <h3 className="font-bold text-base text-white">{faq.q}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Direct Contact Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-blue-900/40 via-indigo-900/30 to-[#090E1A] border border-blue-500/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-white">Prefer to talk directly right now?</h3>
            <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
              Our technical team is available Monday through Saturday on WhatsApp and phone at{" "}
              <strong className="text-white">+91 84888 99089</strong>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://wa.me/918488899089?text=Hello%20Devsinh,%20I%20would%20like%20to%20discuss%20a%20new%20software%20project."
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 transition-all"
            >
              WhatsApp Support &rarr;
            </a>
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl border border-slate-700 hover:border-slate-500 text-white font-bold text-xs transition-all"
            >
              Standard Contact Form
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
