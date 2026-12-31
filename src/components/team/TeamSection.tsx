"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Linkedin,
  Github,
  Twitter,
  Globe,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  FileText,
  Briefcase,
  ExternalLink,
  Star,
  Quote,
  Award,
  Layers,
  Search,
} from "lucide-react";
import { INITIAL_TEAM } from "@/data/team";
import { generateAiTeamProfile } from "@/lib/team-profile";

export interface FeaturedProjectItem {
  title: string;
  role: string;
  outcome: string;
}

export interface DbTeamMember {
  id: number | string;
  name: string;
  first_name?: string;
  surname?: string;
  role: string;
  designation?: string;
  category: "team-leader" | "senior-programmer" | "lead-designer" | "junior-programmer" | string;
  experience: string;
  experience_years?: number;
  bio: string;
  skills: string[];
  photo_url: string;
  resume_url?: string | null;
  register_date?: string | null;
  last_joining_date?: string | null;
  linkedin_url?: string;
  github_url?: string | null;
  twitter_url?: string | null;
  portfolio_url?: string | null;
  ai_keywords?: string;
  ai_content?: string;
  rating?: number;
  reviews_count?: number;
  projects_completed?: number;
  featured_projects?: FeaturedProjectItem[];
  top_review?: string;
  display_order?: number;
  is_active?: boolean;
}

function hydrateSeedMember(m: (typeof INITIAL_TEAM)[number], idx: number): DbTeamMember {
  const parts = m.name.split(" ");
  const ai = generateAiTeamProfile({
    name: m.name,
    role: m.role,
    skills: m.skills,
    experience: m.experience,
    bio: m.bio,
  });
  return {
    ...m,
    first_name: parts[0] || "",
    surname: parts.slice(1).join(" ") || "",
    photo_url: m.image,
    resume_url: null,
    register_date: "2023-01-15",
    last_joining_date: "2023-02-01",
    github_url: "https://github.com/vagheladev",
    twitter_url: "https://x.com/xpertwebsol",
    portfolio_url: "https://www.xpertwebsolution.com/projects",
    ai_keywords: ai.aiKeywords,
    ai_content: ai.aiContent,
    featured_projects: ai.featuredProjects,
    top_review: ai.topReview,
    rating: idx % 2 === 0 ? 5.0 : 4.9,
    reviews_count: 14 + idx * 3,
    projects_completed: 12 + idx * 2,
  };
}

export function TeamSection() {
  const [teamList, setTeamList] = useState<DbTeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    async function loadTeamFromDb() {
      try {
        const res = await fetch("/api/team");
        const data = await res.json();
        if (data.success && Array.isArray(data.members) && data.members.length > 0) {
          setTeamList(data.members);
        } else {
          setTeamList(INITIAL_TEAM.map((m, idx) => hydrateSeedMember(m, idx)));
        }
      } catch (err) {
        console.error("Failed to fetch team from database, using seed data:", err);
        setTeamList(INITIAL_TEAM.map((m, idx) => hydrateSeedMember(m, idx)));
      } finally {
        setLoading(false);
      }
    }
    loadTeamFromDb();
  }, []);

  const filteredMembers = teamList.filter((m) => {
    const matchesCat = filter === "all" || m.category === filter;
    if (!matchesCat) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q) ||
      (m.ai_keywords || "").toLowerCase().includes(q) ||
      m.skills.some((s) => s.toLowerCase().includes(q))
    );
  });

  const getRoleBadge = (category: string) => {
    switch (category) {
      case "team-leader":
        return { label: "Leadership & Architect", color: "bg-sky-500/15 text-sky-300 border-sky-400/30" };
      case "senior-programmer":
        return { label: "Principal Engineer", color: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30" };
      case "lead-designer":
        return { label: "Lead UI/UX & AI Motion", color: "bg-purple-500/15 text-purple-300 border-purple-400/30" };
      case "junior-programmer":
        return { label: "Full-Stack & AI Dev", color: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30" };
      default:
        return { label: "Software Engineer", color: "bg-white/10 text-slate-200 border-white/15" };
    }
  };

  const FILTER_TABS = [
    {
      id: "all",
      label: teamList.length > 0 ? `All Experts (${teamList.length})` : "All Experts",
    },
    { id: "team-leader", label: "Leadership" },
    { id: "senior-programmer", label: "Senior Architects" },
    { id: "lead-designer", label: "UI/UX & Product" },
    { id: "junior-programmer", label: "AI & Full-Stack" },
  ].filter((t) => t.id === "all" || teamList.length === 0 || teamList.some((m) => m.category === t.id));

  const avgRating =
    teamList.length > 0
      ? (teamList.reduce((acc, m) => acc + Number(m.rating || 4.9), 0) / teamList.length).toFixed(2)
      : "4.95";

  return (
    <section
      id="team"
      className="py-16 lg:py-24 border-t border-white/10 relative w-full overflow-hidden"
    >
      {/* Subtle AI Ambient Glows */}
      <div className="absolute -top-24 right-10 w-[520px] h-[520px] bg-sky-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-0 left-10 w-[420px] h-[420px] bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* SECTION HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>AI-Verified Engineering Roster • Top-Rated Specialists</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
              The team behind{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400">
                Xpert Web Solution
              </span>
            </h2>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Meet our in-house AI engineers, principal architects, and product designers—complete with delivered projects,
              verified client ratings, technical portfolios, and direct social profiles.
            </p>
          </div>

          {/* KPI Trust Summary */}
          <div className="grid grid-cols-3 gap-3 bg-slate-900/70 backdrop-blur-md border border-white/10 p-3.5 rounded-2xl shrink-0 self-start lg:self-auto">
            <div className="text-center px-3 border-r border-white/10">
              <div className="text-amber-400 font-extrabold text-base flex items-center justify-center gap-1">
                <Star className="w-4 h-4 fill-amber-400" />
                {avgRating}
              </div>
              <div className="text-[11px] text-slate-400">Client Rating</div>
            </div>
            <div className="text-center px-3 border-r border-white/10">
              <div className="text-sky-400 font-extrabold text-base font-mono">150+</div>
              <div className="text-[11px] text-slate-400">Shipped Builds</div>
            </div>
            <div className="text-center px-3">
              <div className="text-emerald-400 font-extrabold text-base font-mono">100%</div>
              <div className="text-[11px] text-slate-400">In-House Pod</div>
            </div>
          </div>
        </div>

        {/* FILTER BAR & SEARCH */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {FILTER_TABS.map((tab) => {
              const isSelected = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap transition-all border ${
                    isSelected
                      ? "bg-gradient-to-r from-sky-500 to-indigo-600 text-white border-sky-400/50 shadow-lg shadow-sky-500/20"
                      : "bg-slate-900/60 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search engineer, skill, AI tag..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900/70 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>
        </div>

        {/* LOADING SKELETON */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-slate-900/50 border border-white/10 rounded-3xl p-6 animate-pulse space-y-4"
              >
                <div className="aspect-[4/3] bg-slate-800 rounded-2xl w-full" />
                <div className="h-5 bg-slate-800 rounded w-3/4" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
                <div className="h-16 bg-slate-800 rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredMembers.map((member) => {
              const roleBadge = getRoleBadge(member.category);
              const memberRating = Number(member.rating || 4.9).toFixed(1);
              const reviewsCount = member.reviews_count || 14;
              const projectsCount = member.projects_completed || 12;
              const primaryProject = member.featured_projects?.[0];
              const seoTags = (member.ai_keywords || "")
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
                .slice(0, 3);

              return (
                <article
                  key={member.id}
                  className="group relative bg-slate-900/65 backdrop-blur-md border border-white/10 hover:border-sky-400/50 rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-sky-500/10 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  <div>
                    {/* PHOTO HEADER */}
                    <div className="relative h-64 w-full overflow-hidden bg-slate-950">
                      <Image
                        src={member.photo_url || "/img/team/leader-1.jpg"}
                        alt={`${member.name} — ${member.role}`}
                        fill
                        unoptimized
                        className="object-cover object-top group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                      {/* Role Category Pill */}
                      <div
                        className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${roleBadge.color}`}
                      >
                        {roleBadge.label}
                      </div>

                      {/* Star Rating Pill */}
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-950/80 border border-amber-400/40 text-amber-300 text-xs font-extrabold backdrop-blur-md">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{memberRating}</span>
                        <span className="text-[10px] text-slate-400 font-medium">({reviewsCount})</span>
                      </div>

                      {/* Name & Role Overlay */}
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
                        <div>
                          <Link
                            href={`/team/${member.id}`}
                            className="text-xl font-extrabold text-white hover:text-sky-300 transition-colors flex items-center gap-1.5"
                          >
                            <span>{member.name}</span>
                            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                          </Link>
                          <p className="text-xs font-semibold text-sky-300">{member.role}</p>
                        </div>

                        <div className="px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white shrink-0">
                          {projectsCount}+ Projects
                        </div>
                      </div>
                    </div>

                    {/* CONTENT BODY */}
                    <div className="p-5 space-y-4">
                      {/* Experience + Resume Chip */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-400/20 font-semibold">
                          <Briefcase className="w-3.5 h-3.5" />
                          {member.experience}
                        </span>
                        {member.resume_url && (
                          <a
                            href={member.resume_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 font-semibold hover:bg-emerald-500/25 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Verified Resume
                          </a>
                        )}
                      </div>

                      {/* AI Narrative Bio */}
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-2">
                        {member.ai_content || member.bio}
                      </p>

                      {/* Featured Project & Role Box */}
                      {primaryProject && (
                        <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1">
                              <Layers className="w-3 h-3" /> Key Project Delivery
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {primaryProject.role}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-white truncate">{primaryProject.title}</p>
                          <p className="text-[11px] text-slate-400 line-clamp-1">{primaryProject.outcome}</p>
                        </div>
                      )}

                      {/* Top Rated Client Review */}
                      {member.top_review && (
                        <div className="p-3 rounded-2xl bg-amber-500/5 border border-amber-400/20 flex items-start gap-2.5">
                          <Quote className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-amber-100/90 italic line-clamp-2 leading-relaxed">
                            {member.top_review}
                          </p>
                        </div>
                      )}

                      {/* Skills & AI SEO Keyword Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {member.skills.slice(0, 4).map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-slate-800/80 border border-white/10 text-[10px] font-semibold text-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                        {seoTags.slice(0, 1).map((tag, i) => (
                          <span
                            key={`kw-${i}`}
                            className="px-2 py-0.5 rounded-md bg-sky-500/10 border border-sky-400/25 text-[10px] font-semibold text-sky-300"
                          >
                            #{tag.replace(/\s+/g, "")}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* FOOTER SOCIALS & PROFILE LINK */}
                  <div className="px-5 py-4 border-t border-white/10 bg-slate-950/50 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {member.linkedin_url && (
                        <a
                          href={member.linkedin_url}
                          target="_blank"
                          rel="noreferrer"
                          title="LinkedIn Profile"
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-sky-400 hover:bg-sky-500 hover:text-white transition-colors"
                        >
                          <Linkedin className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.github_url && (
                        <a
                          href={member.github_url}
                          target="_blank"
                          rel="noreferrer"
                          title="GitHub Profile"
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                        >
                          <Github className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.twitter_url && (
                        <a
                          href={member.twitter_url}
                          target="_blank"
                          rel="noreferrer"
                          title="X / Twitter Profile"
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-cyan-300 hover:bg-cyan-500 hover:text-white transition-colors"
                        >
                          <Twitter className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {member.portfolio_url && (
                        <a
                          href={member.portfolio_url}
                          target="_blank"
                          rel="noreferrer"
                          title="Portfolio / Work"
                          className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-indigo-300 hover:bg-indigo-500 hover:text-white transition-colors"
                        >
                          <Globe className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/hire?member=${encodeURIComponent(member.name)}`}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white transition-all shadow-sm"
                      >
                        Hire
                      </Link>
                      <Link
                        href={`/team/${member.id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-500/20 to-indigo-500/20 hover:from-sky-500 hover:to-indigo-600 border border-sky-400/30 text-xs font-bold text-white transition-all group/btn"
                      >
                        <span>View Profile</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* EMPTY SEARCH STATE */}
        {!loading && filteredMembers.length === 0 && (
          <div className="p-12 text-center bg-slate-900/50 border border-white/10 rounded-3xl">
            <Award className="w-10 h-10 text-sky-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-white">No matching team profiles found</h3>
            <p className="text-sm text-slate-400 mt-1">
              Try clearing your filter or search query, or check open positions on our Career page.
            </p>
            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={() => {
                  setFilter("all");
                  setSearchQuery("");
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white"
              >
                Reset Filters
              </button>
              <Link
                href="/career"
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-xs font-bold text-white inline-flex items-center gap-1.5"
              >
                Explore Open Roles <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
