"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  X,
  CheckCircle2,
  ArrowRight,
  Headphones,
  Users2,
  Sparkles,
  ShieldCheck,
  Award,
  Zap,
  Clock,
  ExternalLink,
} from "lucide-react";

export function AsymmetricShowcase() {
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const openVideoModal = () => {
    setIsVideoModalOpen(true);
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    }, 100);
  };

  const closeVideoModal = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setIsVideoModalOpen(false);
  };

  return (
    <section className="py-20 lg:py-28 bg-white relative overflow-hidden border-b border-slate-200/80">
      {/* Decorative ambient background accents */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-b from-blue-50/70 to-indigo-50/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-gradient-to-t from-amber-50/80 to-transparent rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* ========================================================================= */}
        {/* TOP ROW: MeemWebHub Elementor Section c9f5f88 Replication */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 shadow-xl shadow-slate-200/60 rounded-[32px] overflow-hidden border border-slate-200/90 bg-white">
          
          {/* COLUMN 1: Soft Peach Background Card with Top-Left Asymmetric Curve */}
          <div className="lg:col-span-3 bg-[#FEDFCB] p-6 sm:p-8 flex flex-col items-center justify-end relative overflow-hidden group">
            {/* Ambient pattern / decorative badge */}
            <div className="absolute top-6 left-6 z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-bold text-slate-800 shadow-sm border border-amber-200/60">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                Senior Tech Pod
              </span>
            </div>

            {/* Engineer Cutout / Portrait */}
            <div className="relative w-full max-w-[280px] h-[380px] sm:h-[440px] flex items-end justify-center transition-transform duration-500 group-hover:scale-105">
              <Image
                src="/images/meem-showcase/image-33.webp"
                alt="Xpert Web Solution Engineering Specialist"
                fill
                priority
                className="object-contain object-bottom drop-shadow-lg"
                sizes="(max-width: 768px) 100vw, 30vw"
              />
            </div>

            {/* Bottom floating badge */}
            <div className="w-full mt-3 text-center bg-white/80 backdrop-blur-md rounded-2xl py-2 px-3 border border-white shadow-sm z-10">
              <p className="text-xs font-bold text-slate-900 tracking-tight">100% In-House Engineers</p>
              <p className="text-[11px] text-slate-600">Offshore & Onsite Delivery</p>
            </div>
          </div>

          {/* COLUMN 2: Center Headline, Subtitle, Copy & CTAs */}
          <div className="lg:col-span-5 p-8 sm:p-12 lg:p-14 flex flex-col justify-center bg-white border-y lg:border-y-0 lg:border-r border-slate-200/80">
            {/* Sub-style badge with horizontal line (exact style of MeemWebHub) */}
            <div className="inline-flex items-center gap-3 mb-4">
              <span className="w-8 h-[3px] bg-blue-600 rounded-full" />
              <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-blue-700">
                Why Choose Us
              </span>
            </div>

            {/* Main Headline */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] font-black text-slate-900 tracking-tight leading-[1.2] mb-5">
              Unlocking Your Business Potential with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                Intelligent Software & AI Solutions
              </span>
            </h2>

            {/* Description */}
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6">
              Our team combines deep software engineering expertise, cloud-native scalability, and data-driven AI systems to drive exponential growth, elevate your brand, and achieve lasting digital success.
            </p>

            {/* Feature Points */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
              <div className="flex items-center gap-2.5 text-slate-800 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Enterprise AI & Agentic RAG</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-800 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Sub-Second Performance</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-800 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>100% Code & IP Ownership</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-800 text-sm font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>24/7 SLA Mission Critical</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-lg shadow-blue-500/25 transition-all duration-200 hover:-translate-y-0.5"
              >
                <span>Get Free Consultation</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all duration-200"
              >
                <span>Explore Capabilities</span>
              </Link>
            </div>
          </div>

          {/* COLUMN 3: Right Skewed Visual Image with Top-Right Asymmetric Curve */}
          <div className="lg:col-span-4 relative h-[360px] sm:h-[420px] lg:h-full min-h-[440px] overflow-hidden group">
            <Image
              src="/images/meem-showcase/moin-conversion.jpeg"
              alt="High-Conversion Enterprise Cloud & Software Platform"
              fill
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 35vw"
            />
            {/* Sleek Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

            {/* Bottom floating badge inside image */}
            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-white/10 text-white">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs uppercase tracking-wider font-semibold text-blue-400">
                  Scale & Conversion
                </span>
                <span className="flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Platform
                </span>
              </div>
              <p className="text-sm font-bold text-white">High-Speed Modern Architecture</p>
              <p className="text-xs text-slate-300">Engineered for sub-second responses and fault-tolerant cloud scale.</p>
            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* BOTTOM ROW: MeemWebHub Elementor Section a4a449a Replication */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 mt-6 shadow-xl shadow-slate-200/60 rounded-[32px] overflow-hidden border border-slate-200/90 bg-white">
          
          {/* VIDEO PLAYER CARD (video-player-style4 with Ripple Animation) */}
          <div className="lg:col-span-4 relative h-[280px] sm:h-[320px] lg:h-auto min-h-[290px] overflow-hidden group">
            <Image
              src="/images/meem-showcase/video-thumb.webp"
              alt="Watch Xpert Web Solution Company Introduction"
              fill
              className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 35vw"
            />
            <div className="absolute inset-0 bg-slate-950/40 backdrop-brightness-90 transition-colors group-hover:bg-slate-950/30" />

            {/* Center Triple-Ripple Video Button */}
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <button
                onClick={openVideoModal}
                aria-label="Play Introduction Video"
                className="relative flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white text-blue-600 shadow-2xl transition-transform duration-300 hover:scale-110 cursor-pointer"
              >
                {/* 3 Concentric Expanding Ripple Waves */}
                <span className="absolute inset-0 rounded-full border-2 border-white/80 animate-video-ripple-1 pointer-events-none" />
                <span className="absolute inset-0 rounded-full border-2 border-white/60 animate-video-ripple-2 pointer-events-none" />
                <span className="absolute inset-0 rounded-full border-2 border-white/40 animate-video-ripple-3 pointer-events-none" />
                
                <Play className="w-6 h-6 sm:w-8 sm:h-8 fill-current ml-1 text-blue-600" />
              </button>

              <div className="mt-4 bg-slate-950/75 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20">
                <span className="text-xs sm:text-sm font-bold text-white tracking-wide">
                  Watch 2-Min Introduction Video
                </span>
              </div>
            </div>
          </div>

          {/* DUAL FEATURE CARDS (Fancy Box Layout 25 Replication) */}
          <div className="lg:col-span-8 p-6 sm:p-10 lg:p-12 bg-slate-50/50 flex flex-col justify-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              
              {/* Feature 1: Dedicated Team */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1 group">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#FEDFCB] flex items-center justify-center flex-shrink-0 text-slate-900 shadow-sm group-hover:scale-105 transition-transform">
                    <Users2 className="w-7 h-7 text-amber-900" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                      Dedicated Team
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      We have a passionate team committed to delivering tailored solutions that meet your unique business needs.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 2: 24/7 Hours Support */}
              <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all duration-200 hover:-translate-y-1 group">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
                    <Headphones className="w-7 h-7 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                      24/7 Hours Support
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      We are providing round-the-clock support to ensure your business stays ahead without interruptions.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* STATS COUNTER STRIP: MeemWebHub Section 9c0c56a Replication */}
        {/* ========================================================================= */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 text-center hover:bg-white hover:shadow-sm transition-all">
            <p className="text-3xl sm:text-4xl font-extrabold text-blue-600 tracking-tight">10+</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 uppercase tracking-wider">Years of Experience</p>
          </div>
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 text-center hover:bg-white hover:shadow-sm transition-all">
            <p className="text-3xl sm:text-4xl font-extrabold text-indigo-600 tracking-tight">120+</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 uppercase tracking-wider">Projects Worldwide</p>
          </div>
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 text-center hover:bg-white hover:shadow-sm transition-all">
            <p className="text-3xl sm:text-4xl font-extrabold text-purple-600 tracking-tight">45+</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 uppercase tracking-wider">Team Members</p>
          </div>
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 sm:p-6 text-center hover:bg-white hover:shadow-sm transition-all">
            <p className="text-3xl sm:text-4xl font-extrabold text-emerald-600 tracking-tight">99.9%</p>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 mt-1 uppercase tracking-wider">Cloud Uptime SLA</p>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* VIDEO LIGHTBOX MODAL */}
      {/* ========================================================================= */}
      {isVideoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="relative w-full max-w-5xl bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-400" />
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Xpert Web Solution • Official Company Introduction
                </h3>
              </div>
              <button
                onClick={closeVideoModal}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Element */}
            <div className="relative aspect-video w-full bg-black">
              <video
                ref={videoRef}
                src="/xpertwebsolution-introduction.mp4"
                controls
                autoPlay
                className="w-full h-full object-contain"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
