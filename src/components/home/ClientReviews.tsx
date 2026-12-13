"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  ChevronLeft,
  ChevronRight,
  Quote,
  ShieldCheck,
  Sparkles,
  MapPin,
  CheckCircle2,
  TrendingUp,
  Award,
  Building2,
  ExternalLink,
} from "lucide-react";
import { CLIENT_REVIEWS } from "@/data/reviews";

const ENTERPRISE_METRICS = [
  { label: "Overall Client Rating", value: "4.98 / 5.0", subtext: "Across 120+ Deliveries" },
  { label: "Client Retention Rate", value: "99.4%", subtext: "Multi-Year Engagements" },
  { label: "On-Time Delivery SLA", value: "100%", subtext: "Milestone-Backed Contracts" },
  { label: "Cloud Uptime Record", value: "99.99%", subtext: "Zero-Downtime Deployments" },
];

export function ClientReviews() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const total = CLIENT_REVIEWS.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % total);
    }, 6000);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const activeReview = CLIENT_REVIEWS[currentIndex];

  return (
    <section
      id="reviews"
      className="py-20 lg:py-28 bg-gradient-to-b from-white via-slate-50 to-white border-t border-slate-200/80 relative w-full overflow-hidden"
    >
      {/* Decorative ambient background glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-r from-blue-100/50 via-indigo-100/40 to-emerald-100/40 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-gradient-to-tl from-blue-50 to-transparent rounded-full blur-2xl pointer-events-none -z-10" />

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* ===================================================================== */}
        {/* SECTION HEADER: ATTRACTIVE & HIGH-IMPACT */}
        {/* ===================================================================== */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 gap-8">
          <div className="space-y-4 max-w-3xl">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Verified Client Testimonials & Outcomes</span>
            </div>

            {/* Main Headline */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 leading-[1.18]">
              Trusted by{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600">
                Engineering Leaders
              </span>{" "}
              & Enterprises
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Read direct feedback and proven outcomes from Chief Technology Officers, Engineering Directors, and Enterprise Founders who partnered with Xpert Web Solution to build fault-tolerant systems.
            </p>
          </div>

          {/* Stepper Controls & Live Counter */}
          <div className="flex items-center gap-3 self-start lg:self-auto shrink-0 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm">
            <button
              onClick={handlePrev}
              className="p-3 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              aria-label="Previous Review"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="px-3 py-1.5 text-xs font-mono font-bold text-slate-900 bg-slate-100 rounded-xl flex items-center gap-1.5">
              <span className="text-blue-600">{currentIndex + 1}</span>
              <span className="text-slate-400">/</span>
              <span>{total}</span>
            </div>

            <button
              onClick={handleNext}
              className="p-3 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              aria-label="Next Review"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* ENTERPRISE METRICS STRIP */}
        {/* ===================================================================== */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {ENTERPRISE_METRICS.map((metric, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {metric.label}
                </span>
                <TrendingUp className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition-transform" />
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                {metric.value}
              </p>
              <p className="text-xs text-slate-500 mt-1 font-medium">{metric.subtext}</p>
            </div>
          ))}
        </div>

        {/* ===================================================================== */}
        {/* FEATURED SPOTLIGHT CARD */}
        {/* ===================================================================== */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="rounded-[32px] bg-white border border-slate-200/90 shadow-xl shadow-slate-200/60 p-8 sm:p-12 lg:p-16 relative overflow-hidden mb-12 transition-all duration-500"
        >
          {/* Subtle Accent Glow Border */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500" />
          
          {/* Giant Decorative Background Quote */}
          <div className="absolute top-6 right-8 text-blue-50 pointer-events-none select-none">
            <Quote className="w-36 h-36 rotate-180" />
          </div>

          <div className="max-w-4xl space-y-6 relative z-10">
            {/* Top Row: Stars + Verified Badge */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200">
                5.0 / 5.0 VERIFIED RATING
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Verified Client Delivery
              </span>
            </div>

            {/* Testimonial Quote */}
            <p className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900 leading-snug tracking-tight">
              &ldquo;{activeReview.comment}&rdquo;
            </p>

            {/* Delivered Project Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 border border-blue-200/80 text-xs sm:text-sm font-semibold text-blue-700 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Engineered Solution: {activeReview.projectDelivered}</span>
            </div>

            {/* Client Profile Row */}
            <div className="flex items-center gap-4 pt-6 border-t border-slate-100">
              <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-blue-200 shadow-md shrink-0 bg-slate-100">
                <Image
                  src={activeReview.avatar}
                  alt={activeReview.clientName}
                  fill
                  className="object-cover"
                />
              </div>

              <div>
                <h4 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>{activeReview.clientName}</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" title="Active Client Partner" />
                </h4>
                <div className="text-xs sm:text-sm text-slate-600 font-medium">
                  {activeReview.designation} • <strong className="text-slate-900 font-bold">{activeReview.company}</strong>
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-2 mt-1">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{activeReview.location}</span>
                  </span>
                  <span>•</span>
                  <span>{activeReview.date}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
