import React from "react";
import { DEVELOPMENT_PROCESS } from "@/data/company";
import { CheckCircle2, Sparkles } from "lucide-react";

export function ProcessSection() {
  return (
    <section className="py-20 lg:py-28 bg-white border-t border-slate-200/80 relative overflow-hidden">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Engineering Lifecycle & Methodology</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            From First Architectural Blueprint to Production Scale
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Our disciplined development framework guarantees transparency, high code quality, and predictable milestone delivery with zero scope drift.
          </p>
        </div>

        {/* Process Steps */}
        <div className="space-y-6 max-w-4xl mx-auto">
          {DEVELOPMENT_PROCESS.map((proc) => (
            <div
              key={proc.step}
              className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300 relative group"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6">
                {/* Step Number Bubble */}
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 font-mono font-extrabold text-xl shrink-0 group-hover:scale-105 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all shadow-sm">
                  {proc.step}
                </div>

                {/* Content */}
                <div className="space-y-3 flex-1">
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight">
                    {proc.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {proc.description}
                  </p>

                  {/* Deliverables */}
                  <div className="pt-3 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">Key Deliverables:</span>
                    {proc.deliverables.map((del, dIdx) => (
                      <span
                        key={dIdx}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-50 text-xs font-mono font-medium text-slate-700 border border-slate-200"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{del}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
