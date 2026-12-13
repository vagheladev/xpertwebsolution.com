import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, Users, Award, Star, ArrowRight, Briefcase } from "lucide-react";
import { TeamSection } from "@/components/team/TeamSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Team | AI Engineers, Architects & Top-Rated Developers | XPERT WEB SOLUTION",
  description:
    "Meet the top-rated engineering leadership, AI engineers, full-stack developers, and UI/UX architects at Xpert Web Solution. Explore verified client ratings, projects, and profiles.",
  keywords: [
    "Xpert Web Solution Team",
    "AI Engineers India",
    "Full Stack Software Architects",
    "Top Rated IT Development Team",
    "Custom Software Engineers Vadodara",
  ],
  alternates: {
    canonical: "https://www.xpertwebsolution.com/our-team",
  },
};

export default function OurTeamPage() {
  return (
    <main className="min-h-screen text-slate-100 relative">
      {/* HERO BANNER */}
      <section className="pt-16 pb-6 lg:pt-24 lg:pb-10 relative overflow-hidden">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-4xl space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-extrabold uppercase tracking-wider">
              <Users className="w-3.5 h-3.5" />
              <span>Xpert Web Solution • Engineering Leadership & AI Pod</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
              Meet Our{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400">
                Top-Rated Engineering Team
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
              Every engineer at Xpert Web Solution brings production mastery across Agentic AI, Next.js, Cloud DevOps,
              and Enterprise ERP—backed by verified client reviews, shipped case studies, and full-stack accountability.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-400/25 text-xs font-bold text-amber-300">
                <Star className="w-4 h-4 fill-amber-400" /> 4.9 / 5.0 Client Review Average
              </div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs font-bold text-emerald-300">
                <Award className="w-4 h-4" /> 150+ Enterprise Shipped Builds
              </div>
              <Link
                href="/career"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-400/30 text-xs font-bold text-indigo-200 transition-colors"
              >
                <Briefcase className="w-4 h-4" /> We Are Hiring — Apply Now <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC TEAM LISTING MODULE */}
      <TeamSection />

      {/* BOTTOM HIRING & PROJECT CTA */}
      <section className="py-16 border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-5 bg-slate-900/65 backdrop-blur-md border border-white/10 rounded-3xl p-8 sm:p-12 shadow-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Build With Us or Join Us
          </div>
          <h2 className="text-2xl sm:text-4xl font-black text-white">
            Ready to Work With Our Engineering Pod?
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Hire a dedicated full-stack or Agentic AI squad for your product roadmap, or explore our open roles to
            become part of our high-growth roster.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/contact"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-sm font-extrabold shadow-lg shadow-sky-500/25 transition-all"
            >
              Start Your Project
            </Link>
            <Link
              href="/career"
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-bold transition-all"
            >
              View Open Vacancies
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
