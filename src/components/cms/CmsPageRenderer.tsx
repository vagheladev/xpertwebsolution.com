import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ChevronLeft, HelpCircle, Sparkles } from "lucide-react";

interface CmsPageRendererProps {
  page: any;
}

export function CmsPageRenderer({ page }: CmsPageRendererProps) {
  const sections: any[] = Array.isArray(page.sections) ? page.sections : [];
  const faqs: any[] = Array.isArray(page.faqs) ? page.faqs : [];
  const backHref = page.main_category === "products" ? "/products" : "/ai-solutions";
  const backLabel = page.main_category === "products" ? "All Products" : "All AI Solutions";

  return (
    <div className="min-h-screen bg-[#070c1e] text-slate-100 py-5">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 py-6">
        {/* Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 hover:text-blue-300"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to {backLabel}</span>
          </Link>
          <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/30">
            {page.subcategory_label || page.main_category}
          </span>
        </div>

        {/* Hero */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-[#0B1120] via-[#0f1833] to-[#0B1120] border border-slate-800 space-y-5">
          {page.hero_badge && (
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{page.hero_badge}</span>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight">
            {page.title}
          </h1>
          {page.subtitle && (
            <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
              {page.subtitle}
            </p>
          )}
          {page.short_description && (
            <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
              {page.short_description}
            </p>
          )}
          {page.featured_image && (
            <div className="pt-2">
              <img
                src={page.featured_image}
                alt={page.title}
                className="w-full max-h-96 object-cover rounded-2xl border border-slate-800"
              />
            </div>
          )}
        </div>

        {/* Rich HTML Content */}
        {page.rich_content && (
          <div
            className="prose prose-invert prose-slate max-w-none p-8 rounded-3xl bg-[#0B1120] border border-slate-800"
            dangerouslySetInnerHTML={{ __html: page.rich_content }}
          />
        )}

        {/* Structured Sections */}
        {sections.length > 0 && (
          <div className="space-y-6">
            {sections.map((sec: any, idx: number) => {
              const HeadingTag = sec.headingLevel === "h1" ? "h1" : sec.headingLevel === "h3" ? "h3" : "h2";
              const items: string[] = Array.isArray(sec.items) ? sec.items.filter(Boolean) : [];
              return (
                <section
                  key={sec.id || idx}
                  className="p-7 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-4"
                >
                  {sec.heading && (
                    <HeadingTag className="text-xl sm:text-2xl font-extrabold text-white">
                      {sec.heading}
                    </HeadingTag>
                  )}
                  {sec.body && (
                    <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                      {sec.body}
                    </p>
                  )}
                  {sec.imageUrl && (
                    <img
                      src={sec.imageUrl}
                      alt={sec.heading || page.title}
                      className="w-full max-h-80 object-cover rounded-2xl border border-slate-800"
                    />
                  )}
                  {items.length > 0 && (
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {items.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/70 border border-slate-800/80 text-xs sm:text-sm text-slate-200"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {sec.ctaLabel && sec.ctaUrl && (
                    <div className="pt-2">
                      <Link
                        href={sec.ctaUrl}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                      >
                        <span>{sec.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* FAQs */}
        {faqs.length > 0 && (
          <div className="p-8 rounded-3xl bg-[#0B1120] border border-slate-800 space-y-5">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-blue-400" />
              <h2 className="text-xl font-extrabold text-white">Frequently Asked Questions</h2>
            </div>
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">{faq.question}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CTA Banner */}
        {(page.cta_title || page.cta_button_label) && (
          <div className="p-8 rounded-3xl bg-gradient-to-r from-blue-900/50 via-indigo-900/40 to-slate-900 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-black text-white">
                {page.cta_title || `Get Started with ${page.title}`}
              </h2>
              {page.cta_description && (
                <p className="text-sm text-slate-300">{page.cta_description}</p>
              )}
            </div>
            <Link
              href={page.cta_button_url || "/get-a-quote"}
              className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shrink-0"
            >
              <span>{page.cta_button_label || "Get an AI Estimate"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
