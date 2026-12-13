"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { ArticleFaqItem } from "@/types/insights";

interface ArticleFaqAccordionProps {
  faqs: ArticleFaqItem[];
}

export function ArticleFaqAccordion({ faqs }: ArticleFaqItem[] | any) {
  const faqList: ArticleFaqItem[] = Array.isArray(faqs) ? faqs : [];
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

  if (faqList.length === 0) return null;

  return (
    <div className="space-y-4 pt-4">
      <div className="flex items-center gap-2 text-white font-bold text-lg sm:text-xl border-b border-slate-800 pb-2">
        <HelpCircle className="w-5 h-5 text-indigo-400" />
        <h2>Frequently Asked Questions & Architectural Clarifications</h2>
      </div>

      <div className="space-y-2.5">
        {faqList.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="rounded-2xl bg-slate-900/60 border border-slate-800/80 overflow-hidden transition-colors"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full flex items-center justify-between p-4 sm:p-5 text-left text-sm sm:text-base font-bold text-white hover:text-indigo-400 transition-colors cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-indigo-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-4 pb-5 sm:px-5 sm:pb-6 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/50 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
