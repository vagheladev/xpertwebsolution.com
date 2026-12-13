"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Pause,
  Maximize2,
  X,
  Sparkles,
  ArrowRight,
  Instagram,
  Heart,
  ExternalLink,
  Users,
  Briefcase,
  Compass,
} from "lucide-react";

interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  tag?: string;
}

const GALLERY_IMAGES: GalleryImage[] = [
  {
    src: "/images/xm-gallery/xm-image-4.webp",
    alt: "Collaborative software engineering discussions",
    caption: "Collaborative Agile Pods & Architecture Sessions",
    tag: "Engineering",
  },
  {
    src: "/images/xm-gallery/xm-image-1.webp",
    alt: "Ergonomic workspace and development environment",
    caption: "High-Performance Workstations & Developer Spaces",
    tag: "Workspace",
  },
  {
    src: "/images/xm-gallery/xm-image-8.webp",
    alt: "Engineering team brainstorm and product design",
    caption: "Brainstorming AI & RAG Solutions",
    tag: "Innovation",
  },
  {
    src: "/images/xm-gallery/xm-image-10.webp",
    alt: "Company events and team celebration",
    caption: "Celebrating Milestones & Tech Releases",
    tag: "Culture",
  },
  {
    src: "/images/xm-gallery/xm-image-6.webp",
    alt: "Breakout lounge and collaborative discussion",
    caption: "Creative Breakout & Discussion Spaces",
    tag: "Community",
  },
  {
    src: "/images/xm-gallery/xm-image-3.webp",
    alt: "Knowledge sharing and tech talks",
    caption: "Internal Tech Talks & Skill Elevation",
    tag: "Learning",
  },
  {
    src: "/images/xm-gallery/xm-image-5.webp",
    alt: "Senior engineering leadership and mentoring",
    caption: "Mentorship, Leadership & Autonomous Pods",
    tag: "Leadership",
  },
];

export function CultureGallery() {
  const [activeLightbox, setActiveLightbox] = useState<GalleryImage | null>(null);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const toggleVideo = () => {
    if (!videoRef.current) return;
    if (isPlayingVideo) {
      videoRef.current.pause();
      setIsPlayingVideo(false);
    } else {
      videoRef.current.play();
      setIsPlayingVideo(true);
    }
  };

  return (
    <section className="py-20 lg:py-28 bg-slate-50/70 border-y border-slate-200/80 relative overflow-hidden" id="life-at-xws">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-gradient-to-tr from-blue-100/50 via-indigo-100/40 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-gradient-to-tl from-purple-100/40 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12 lg:mb-16 text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-blue-600" />
          <span>Life at Xpert Web Solution • Culture & Workspace</span>
        </div>
        
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Inside Our Innovation Hub: <br className="hidden sm:inline" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
            Life, Culture & Engineering Excellence
          </span>
        </h2>
        
        <p className="text-slate-600 text-base sm:text-lg max-w-3xl mx-auto mt-4 leading-relaxed">
          Each of our engineering centers is intentionally architected to inspire innovation, fearless problem solving, and a tight-knit developer community.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* XM CAREERS GALLERY GRID (EXACT CLASS PATTERN):
          "mx-auto grid grid-cols-12 lg:grid-cols-9 px-5 md:gap-4 xl:gap-8 xl:container"
      ========================================================================= */}
      <div className="mx-auto grid grid-cols-12 lg:grid-cols-9 px-5 md:gap-4 xl:gap-8 xl:container relative z-10">
        
        {/* ======================================================================= */}
        {/* COLUMN 1: LEFT COLUMN (hidden on mobile, visible on lg:col-span-3) */}
        {/* ======================================================================= */}
        <div className="hidden lg:flex lg:flex-col lg:gap-5 lg:col-span-3">
          {/* Top Image: 45% height */}
          <div
            onClick={() => setActiveLightbox(GALLERY_IMAGES[0])}
            className="w-full h-[45%] flex relative overflow-hidden rounded-2xl group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
          >
            <Image
              src={GALLERY_IMAGES[0].src}
              alt={GALLERY_IMAGES[0].alt}
              fill
              className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
              <span className="text-xs font-semibold text-white bg-slate-900/80 px-2.5 py-1 rounded-full backdrop-blur-sm">
                {GALLERY_IMAGES[0].caption}
              </span>
            </div>
          </div>

          {/* Bottom Image: 55% height */}
          <div
            onClick={() => setActiveLightbox(GALLERY_IMAGES[1])}
            className="w-full h-[55%] flex relative overflow-hidden rounded-2xl group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
          >
            <Image
              src={GALLERY_IMAGES[1].src}
              alt={GALLERY_IMAGES[1].alt}
              fill
              className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
              <span className="text-xs font-semibold text-white bg-slate-900/80 px-2.5 py-1 rounded-full backdrop-blur-sm">
                {GALLERY_IMAGES[1].caption}
              </span>
            </div>
          </div>
        </div>

        {/* ======================================================================= */}
        {/* COLUMN 2: CENTER COLUMN (col-span-12 md:col-span-6 lg:col-span-3) */}
        {/* ======================================================================= */}
        <div className="flex flex-col gap-5 col-span-12 md:col-span-6 lg:col-span-3">
          
          {/* Top Video Player: h-80 */}
          <div className="w-full h-80 flex relative overflow-hidden rounded-2xl border border-slate-200/90 shadow-sm bg-slate-950 group">
            <video
              ref={videoRef}
              src="/xpertwebsolution-introduction.mp4"
              loop
              playsInline
              className="w-full h-full object-cover"
              onPlay={() => setIsPlayingVideo(true)}
              onPause={() => setIsPlayingVideo(false)}
            />
            
            {/* Play/Pause overlay */}
            <div
              onClick={toggleVideo}
              className={`absolute inset-0 flex flex-col items-center justify-center bg-slate-950/40 backdrop-blur-[1px] transition-opacity duration-300 cursor-pointer ${
                isPlayingVideo ? "opacity-0 hover:opacity-100" : "opacity-100"
              }`}
            >
              <div className="w-16 h-16 rounded-full bg-white text-blue-600 flex items-center justify-center shadow-xl transform transition-transform duration-300 group-hover:scale-110">
                {isPlayingVideo ? (
                  <Pause className="w-7 h-7 text-blue-600 fill-current" />
                ) : (
                  <Play className="w-7 h-7 text-blue-600 fill-current ml-1" />
                )}
              </div>
              
              <div className="mt-3 px-3.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-white/20">
                <span className="text-xs font-semibold text-white">
                  {isPlayingVideo ? "Click to Pause" : "Play Culture Tour (XWS)"}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Split Images: min-h-[16.813rem] */}
          <div className="w-full min-h-[16.813rem] flex flex-1 gap-5">
            {/* Left Image in Center Col */}
            <div
              onClick={() => setActiveLightbox(GALLERY_IMAGES[2])}
              className="w-1/2 flex relative overflow-hidden rounded-2xl group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
            >
              <Image
                src={GALLERY_IMAGES[2].src}
                alt={GALLERY_IMAGES[2].alt}
                fill
                className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                <span className="text-[11px] font-semibold text-white bg-slate-900/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {GALLERY_IMAGES[2].caption}
                </span>
              </div>
            </div>

            {/* Right Image in Center Col */}
            <div
              onClick={() => setActiveLightbox(GALLERY_IMAGES[3])}
              className="w-1/2 flex relative overflow-hidden rounded-2xl group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
            >
              <Image
                src={GALLERY_IMAGES[3].src}
                alt={GALLERY_IMAGES[3].alt}
                fill
                className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 768px) 50vw, 20vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                <span className="text-[11px] font-semibold text-white bg-slate-900/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {GALLERY_IMAGES[3].caption}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile-Only Social Banner */}
          <div className="flex w-full md:hidden">
            <div className="w-full bg-slate-900 rounded-2xl flex flex-col justify-center gap-3 text-white pl-5 pr-6 py-[1.125rem] shadow-sm border border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white">
                  <Instagram className="w-5 h-5" />
                </div>
                <p className="font-semibold text-base">Check out our Instagram 🤩</p>
              </div>
              <div className="flex justify-between items-center gap-2">
                <p className="text-slate-300 text-sm">
                  Follow us <span className="text-blue-400 font-medium">@xpertwebsolution</span>
                </p>
                <Link
                  href="/career"
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  Join Us
                </Link>
              </div>
            </div>
          </div>

        </div>

        {/* ======================================================================= */}
        {/* COLUMN 3: RIGHT COLUMN (hidden md:flex md:flex-col md:gap-5 md:col-span-6 lg:col-span-3) */}
        {/* ======================================================================= */}
        <div className="hidden md:flex md:flex-col md:gap-5 md:col-span-6 lg:col-span-3">
          
          {/* Top Two Small Images: h-[8.5625rem] */}
          <div className="flex gap-5 w-full h-[8.5625rem]">
            {/* Sub-image Left */}
            <div
              onClick={() => setActiveLightbox(GALLERY_IMAGES[4])}
              className="flex relative overflow-hidden rounded-2xl w-1/2 group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
            >
              <Image
                src={GALLERY_IMAGES[4].src}
                alt={GALLERY_IMAGES[4].alt}
                fill
                className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 25vw, 15vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5">
                <span className="text-[10px] font-semibold text-white bg-slate-900/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {GALLERY_IMAGES[4].caption}
                </span>
              </div>
            </div>

            {/* Sub-image Right */}
            <div
              onClick={() => setActiveLightbox(GALLERY_IMAGES[5])}
              className="flex relative overflow-hidden rounded-2xl w-1/2 group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
            >
              <Image
                src={GALLERY_IMAGES[5].src}
                alt={GALLERY_IMAGES[5].alt}
                fill
                className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                sizes="(max-width: 1024px) 25vw, 15vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-2.5">
                <span className="text-[10px] font-semibold text-white bg-slate-900/80 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {GALLERY_IMAGES[5].caption}
                </span>
              </div>
            </div>
          </div>

          {/* Middle Big Feature Image: h-80 */}
          <div
            onClick={() => setActiveLightbox(GALLERY_IMAGES[6])}
            className="flex relative overflow-hidden rounded-2xl h-80 group cursor-pointer border border-slate-200/90 shadow-sm bg-slate-100"
          >
            <Image
              src={GALLERY_IMAGES[6].src}
              alt={GALLERY_IMAGES[6].alt}
              fill
              className="object-cover absolute w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 1024px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
              <span className="text-xs font-semibold text-white bg-slate-900/80 px-2.5 py-1 rounded-full backdrop-blur-sm">
                {GALLERY_IMAGES[6].caption}
              </span>
            </div>
          </div>

          {/* Bottom Social / Instagram Banner */}
          <div className="w-full bg-slate-900 rounded-2xl flex flex-col justify-center gap-3 text-white pl-5 pr-6 md:pr-4 xl:pr-5 py-[1.125rem] xl:py-4 shadow-sm border border-slate-800">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
                <Instagram className="w-5 h-5" />
              </div>
              <p className="font-semibold text-base xl:text-lg">Check out our Instagram 🤩</p>
            </div>
            
            <div className="flex justify-between items-center gap-2">
              <p className="text-slate-300 text-sm">
                Follow us <span className="text-blue-400 font-medium">@xpertwebsolution</span>
              </p>
              
              <Link
                href="/career"
                className="group relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors duration-200"
              >
                <span>View Jobs</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* LIGHTBOX MODAL FOR EXPANDED PHOTO VIEW */}
      {/* ========================================================================= */}
      {activeLightbox && (
        <div
          onClick={() => setActiveLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/90 backdrop-blur-md animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          >
            {/* Lightbox header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                  {activeLightbox.tag || "Culture"}
                </span>
                <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                  {activeLightbox.caption}
                </h3>
              </div>
              <button
                onClick={() => setActiveLightbox(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Close photo preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lightbox Image */}
            <div className="relative aspect-[16/10] w-full bg-black">
              <Image
                src={activeLightbox.src}
                alt={activeLightbox.alt}
                fill
                className="object-contain"
                sizes="90vw"
              />
            </div>

            {/* Lightbox Footer */}
            <div className="px-6 py-3 bg-slate-950 flex items-center justify-between text-xs text-slate-400 border-t border-white/5">
              <span>Xpert Web Solution Engineering Delivery Centers</span>
              <Link
                href="/career"
                className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1"
              >
                <span>Join our engineering team</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
