import React, { Suspense } from "react";
import type { Metadata } from "next";
import { HelpCircle, Sparkles } from "lucide-react";
import { generateSeoMetadata } from "@/lib/seo-metadata";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactDirectory } from "@/components/contact/ContactDirectory";
import { generateWebPageSchema, JsonLd } from "@/lib/seo-schema";

export async function generateMetadata(): Promise<Metadata> {
  return generateSeoMetadata({
    pageKey: "contact",
    locale: "en",
    path: "/contact",
    fallbackTitle: "Contact Software Engineers | Xpert Web Solution",
    fallbackDescription:
      "Contact Software Engineers at Xpert Web Solution (+91 84888 99089) for technical discovery, project scoping, and custom AI or ERP quotes.",
    keywords: ["Contact Software Engineers", "Request Software Quote", "AI Architecture Consultation"],
  });
}

const FAQS = [
  {
    q: "Do you sign Non-Disclosure Agreements (NDAs)?",
    a: "Yes. Before any technical discovery call or exchange of proprietary documentation, we provide a mutual NDA to ensure your intellectual property remains strictly confidential.",
  },
  {
    q: "Who owns the code and intellectual property?",
    a: "Your organization retains 100% ownership of all developed source code, architecture blueprints, data models, and deployment configurations from day one. There are zero hidden licensing or seat fees.",
  },
  {
    q: "What engagement models do you support?",
    a: "We support milestone-based fixed-scope projects for clearly defined deliverables, as well as dedicated senior engineering pods working in bi-weekly agile sprints.",
  },
  {
    q: "What post-launch support and warranty do you provide?",
    a: "All custom deployments include a complimentary 30-to-90 day technical warranty covering bug fixes and performance tuning, with optional ongoing SLA maintenance agreements.",
  },
];

export default function ContactPage() {
  const pageSchema = generateWebPageSchema({
    name: "Contact Us & Project Architecture Consultation | XPERT WEB SOLUTION",
    description:
      "Get in touch with XPERT WEB SOLUTION engineering leadership. Call +91 84888 99089 or submit project specifications.",
    url: "/contact",
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "Contact", url: "/contact" },
    ],
  });

  return (
    <div className="relative pt-28 pb-20 md:pt-32 md:pb-28 bg-transparent text-slate-100 overflow-hidden">
      <JsonLd data={pageSchema} />
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4 mb-14 md:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Direct Technical Inquiry</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Let’s Build Something Exceptional
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            Connect directly with our engineering team to evaluate technical feasibility, estimate development milestones, and schedule an architecture review.
          </p>
        </div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Form */}
          <div className="lg:col-span-7">
            <Suspense fallback={<div className="p-8 text-center text-slate-500">Loading form...</div>}>
              <ContactForm />
            </Suspense>
          </div>

          {/* Right Column: Direct Info (All Hotlines & Contact Person Names) & FAQs */}
          <div className="lg:col-span-5 space-y-8">
            <ContactDirectory />

            {/* Client FAQs */}
            <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl backdrop-blur-md">
              <div className="flex items-center gap-2 text-sm font-bold text-white mb-2">
                <HelpCircle className="w-4 h-4 text-blue-400" />
                <span>Frequently Asked Questions</span>
              </div>

              <div className="space-y-4">
                {FAQS.map((faq, idx) => (
                  <div key={idx} className="space-y-1.5 pb-3 border-b border-slate-800 last:border-0 last:pb-0">
                    <h4 className="text-xs sm:text-sm font-bold text-white">
                      {faq.q}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
