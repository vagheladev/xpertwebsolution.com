"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Briefcase,
  MapPin,
  Clock,
  Sparkles,
  Send,
  CheckCircle2,
  Users,
  Award,
  DollarSign,
  Heart,
  TrendingUp,
  Laptop,
  ArrowRight,
  X,
  FileText,
  UploadCloud,
  FileSpreadsheet,
  Image as ImageIcon,
  Trash2,
  AlertTriangle,
  Loader2,
  Tag,
} from "lucide-react";

interface Vacancy {
  id: number;
  title: string;
  category?: string;
  department: string;
  required_count?: number;
  location: string;
  type: string;
  experience: string;
  salary_range?: string;
  summary: string;
  requirements?: string;
  status: string;
}

export default function CareerPage() {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedVacancy, setSelectedVacancy] = useState<Vacancy | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [portfolioLink, setPortfolioLink] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Multi-format Resume Upload State (.pdf, .docx, .doc, .jpg, .png, .xlsx, etc.)
  const [resumeUrl, setResumeUrl] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [resumeSize, setResumeSize] = useState("");
  const [resumeDocType, setResumeDocType] = useState<
    "PDF" | "Word" | "Excel" | "Image" | "Document"
  >("Document");
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchVacancies() {
      try {
        const res = await fetch("/api/career");
        const data = await res.json();
        if (data.vacancies) {
          setVacancies(data.vacancies);
        }
      } catch (err) {
        console.error("Error loading vacancies:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchVacancies();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("apply") === "true" || window.location.hash === "#apply") {
        setModalOpen(true);
      }
    }
  }, []);

  const categories = [
    "All",
    ...Array.from(
      new Set(
        vacancies
          .map((v) => (v.category || v.department || "Engineering").trim())
          .filter(Boolean)
      )
    ),
  ];

  const filteredVacancies =
    selectedCategory === "All"
      ? vacancies
      : vacancies.filter(
          (v) =>
            (v.category || v.department || "Engineering").trim() ===
            selectedCategory
        );

  const totalOpenPositions = vacancies.reduce(
    (sum, v) => sum + (Number(v.required_count) > 0 ? Number(v.required_count) : 1),
    0
  );

  const handleOpenModal = (vac: Vacancy | null = null) => {
    setSelectedVacancy(vac);
    setSubmitSuccess(null);
    setSubmitError(null);
    setResumeUploadError(null);
    setModalOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    setResumeUploadError(null);

    const ext = "." + (file.name.split(".").pop()?.toLowerCase() || "");
    const validExts = [
      ".pdf",
      ".doc",
      ".docx",
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
      ".gif",
      ".xls",
      ".xlsx",
      ".csv",
      ".txt",
      ".rtf",
      ".odt",
      ".ppt",
      ".pptx",
      ".zip",
    ];
    if (!validExts.includes(ext)) {
      setResumeUploadError(
        "Unsupported format! Upload .pdf, .docx, .doc, .jpg, .png, .webp, .xlsx, .csv, .txt, .rtf, or .zip."
      );
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setResumeUploadError("File size exceeds 25MB. Please upload a smaller file.");
      return;
    }

    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/career/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (data.success) {
        setResumeUrl(data.url);
        setResumeName(data.originalName || file.name);
        setResumeSize(
          data.formattedSize || `${(file.size / 1024).toFixed(1)} KB`
        );
        setResumeDocType(data.docType || "Document");
      } else {
        setResumeUploadError(data.error || "Failed to upload resume file.");
      }
    } catch (err: any) {
      setResumeUploadError(err.message || "Failed to upload resume file.");
    } finally {
      setUploadingResume(false);
    }
  };

  const handleRemoveResume = () => {
    setResumeUrl("");
    setResumeName("");
    setResumeSize("");
    setResumeDocType("Document");
    setResumeUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      const res = await fetch("/api/career", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vacancyId: selectedVacancy ? selectedVacancy.id : null,
          vacancyTitle: selectedVacancy
            ? selectedVacancy.title
            : "General Talent Pool",
          fullName,
          email,
          phone,
          experienceYears,
          portfolioLink,
          coverNote,
          resumePath: resumeUrl || null,
          resumeOriginalName: resumeName || null,
          resumeSize: resumeSize || null,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSubmitSuccess(data.message);
        setFullName("");
        setEmail("");
        setPhone("");
        setExperienceYears("");
        setPortfolioLink("");
        setCoverNote("");
        handleRemoveResume();
      } else {
        setSubmitError(data.message || "Failed to submit application.");
      }
    } catch (err: any) {
      setSubmitError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-transparent text-slate-100 pt-24 pb-20 overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-14 lg:py-20 border-b border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-300 text-xs font-semibold uppercase tracking-wider mb-6 backdrop-blur-md">
                <Briefcase className="w-3.5 h-3.5 text-cyan-400" />
                <span>Careers & Global Opportunities</span>
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-tight">
                Join our team and build{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-500">
                  AI-enabled digital products
                </span>
                .
              </h1>
              <p className="text-base sm:text-lg text-slate-300 mb-8 max-w-2xl leading-relaxed">
                We hire ambitious engineers, AI architects, UI/UX designers, and QA specialists across categorized teams. Apply directly with your resume (.pdf, .docx, .jpg, .png, or other formats) and grow with global engineering teams.
              </p>

              <div className="flex flex-wrap gap-4 mb-8">
                <a
                  href="#openings"
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold shadow-lg shadow-blue-600/25 transition-all flex items-center gap-2"
                >
                  <span>Explore Open Roles ({totalOpenPositions} Positions)</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleOpenModal(null)}
                  className="px-6 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-100 border border-slate-700 font-semibold shadow-sm transition-all cursor-pointer"
                >
                  Submit General Resume
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300 font-medium">
                  🌐 100% Remote-Friendly Teams
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300 font-medium">
                  🚀 Continuous AI Labs & Upskilling
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300 font-medium">
                  ⚡ Stage-Wise Interview & Offer Letters
                </span>
              </div>
            </div>

            {/* Metrics Panel */}
            <div className="lg:col-span-5">
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-900/85 border border-slate-800 shadow-2xl backdrop-blur-xl relative overflow-hidden">
                <h3 className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-6 font-bold">
                  Live Hiring & Team Metrics
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                    <div className="text-3xl sm:text-4xl font-extrabold text-sky-400 font-mono mb-1">
                      {totalOpenPositions}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      Total Required Persons
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                    <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-mono mb-1">
                      {vacancies.length}
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      Active Job Categories
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                    <div className="text-3xl sm:text-4xl font-extrabold text-violet-400 font-mono mb-1">
                      120+
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      Projects Delivered
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
                    <div className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-mono mb-1">
                      4.95★
                    </div>
                    <div className="text-xs text-slate-400 font-medium">
                      Team Rating
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-800 text-xs text-slate-400 flex items-center justify-between">
                  <span>Questions? Contact HR Team</span>
                  <a
                    href="mailto:hr@xpertwebsolution.com"
                    className="text-sky-400 hover:text-sky-300 font-semibold"
                  >
                    hr@xpertwebsolution.com
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Open Roles Section */}
      <section
        id="openings"
        className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-mono font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              <span>
                Open Requirements ({vacancies.length} Roles &bull;{" "}
                {totalOpenPositions} Required Persons)
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Positions Actively Hiring Today
            </h2>
            <p className="text-sm text-slate-300 mt-2 max-w-2xl">
              Filter by requirement category, check available seats per role, and click Apply to upload your resume in any document or image format.
            </p>
          </div>
          <button
            onClick={() => handleOpenModal(null)}
            className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold transition-all self-start md:self-auto border border-slate-700 cursor-pointer"
          >
            Submit Resume for Future Roles
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? "bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-600/25"
                    : "bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Tag className="w-3.5 h-3.5" />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="text-center py-16 text-slate-400">
            Loading open requirements from database...
          </div>
        ) : filteredVacancies.length === 0 ? (
          <div className="p-10 rounded-3xl bg-slate-900/80 border border-slate-800 text-center space-y-3">
            <p className="text-sm text-slate-300">
              No active openings in this category right now. Submit a general resume and we will reach out!
            </p>
            <button
              onClick={() => handleOpenModal(null)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              Submit General Resume
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredVacancies.map((vac) => {
              const reqCount =
                Number(vac.required_count) > 0 ? Number(vac.required_count) : 1;
              const catLabel = vac.category || vac.department || "Engineering";
              return (
                <div
                  key={vac.id}
                  className="p-6 rounded-3xl bg-slate-900/85 border border-slate-800 hover:border-blue-500/60 transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/10 flex flex-col justify-between group backdrop-blur-md"
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300 font-bold bg-sky-500/10 px-2.5 py-0.5 rounded-md border border-sky-500/30">
                            {catLabel}
                          </span>
                          <span className="text-[11px] font-mono font-bold text-amber-300 bg-amber-500/10 px-2.5 py-0.5 rounded-md border border-amber-500/30 flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span>
                              {reqCount}{" "}
                              {reqCount === 1
                                ? "Person Required"
                                : "Persons Required"}
                            </span>
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-white pt-1 group-hover:text-sky-400 transition-colors">
                          {vac.title}
                        </h3>
                      </div>

                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {vac.type}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed">
                      {vac.summary}
                    </p>

                    {vac.requirements && (
                      <div className="mb-4 p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300">
                        <strong className="text-white block mb-1">
                          Key Tech & Requirements:
                        </strong>
                        {vac.requirements}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4 text-xs text-slate-400 mb-6 font-medium">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" />
                        {vac.location}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        {vac.experience}
                      </span>
                      {vac.salary_range && (
                        <span className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
                          <DollarSign className="w-3.5 h-3.5" />
                          {vac.salary_range}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-mono font-medium">
                      ID: XWS-JOB-{vac.id} &bull; {vac.department}
                    </span>
                    <button
                      onClick={() => handleOpenModal(vac)}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Apply Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Perks & Team CTA Section */}
      <section className="py-16 border-t border-slate-800/70 bg-slate-950/50 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-bold">
              Work Culture & Perks
            </span>
            <h2 className="text-3xl font-extrabold text-white mt-2">
              Why Engineers & Designers Love XWS
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Meet our engineering roster or apply today to join high-velocity product squads.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mb-4">
                <Laptop className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white mb-1 text-sm">
                Flexible & Remote
              </h4>
              <p className="text-xs text-slate-400">
                Work from anywhere with collaborative agile sprints and deep-work focus.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white mb-1 text-sm">
                AI Research & Budget
              </h4>
              <p className="text-xs text-slate-400">
                Sponsored Claude, OpenAI, Copilot & cloud credits for hands-on innovation.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white mb-1 text-sm">
                Rapid Growth & Payroll
              </h4>
              <p className="text-xs text-slate-400">
                Transparent monthly salary slips, appraisals, and architect promotion tracks.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-white mb-1 text-sm">
                Celebrations & Rewards
              </h4>
              <p className="text-xs text-slate-400">
                Birthday, anniversary & festival bonuses and dedicated team support.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/our-team"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-white text-xs font-bold transition-all"
            >
              <span>Meet Our Engineering Team</span>
              <ArrowRight className="w-4 h-4 text-sky-400" />
            </Link>
          </div>
        </div>
      </section>

      {/* Candidate Apply Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95 text-slate-900">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 text-blue-600 text-xs font-mono font-bold uppercase tracking-wider mb-1">
                <Send className="w-3.5 h-3.5" />
                <span>Job Application</span>
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900">
                {selectedVacancy ? selectedVacancy.title : "Submit General Resume"}
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                {selectedVacancy
                  ? `Category: ${
                      selectedVacancy.category || selectedVacancy.department
                    } • ${
                      selectedVacancy.required_count || 1
                    } Position(s) Open • ${selectedVacancy.location}`
                  : "We will review your profile for upcoming openings and project vacancies."}
              </p>
            </div>

            {submitSuccess ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h4 className="text-lg font-bold text-slate-900 mb-1">
                  Application Received!
                </h4>
                <p className="text-xs sm:text-sm text-emerald-700 leading-relaxed mb-6">
                  {submitSuccess}
                </p>
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitApplication} className="space-y-4">
                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile / WhatsApp Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Total Experience (Years)
                    </label>
                    <input
                      type="text"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      placeholder="e.g. 3.5 Years"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Portfolio / GitHub / LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={portfolioLink}
                    onChange={(e) => setPortfolioLink(e.target.value)}
                    placeholder="https://github.com/yourhandle or linkedin.com/in/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Multi-Format Resume Upload (.pdf, .docx, .doc, .jpg, .png, .xlsx, etc.) */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="block text-xs font-semibold text-slate-700">
                      Upload Resume / CV / Portfolio File *
                    </label>
                    <div className="flex flex-wrap items-center gap-1 text-[10px] font-mono">
                      <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                        .PDF
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-semibold">
                        .DOCX / .DOC
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200 font-semibold">
                        .JPG / .PNG
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                        .XLSX / Other
                      </span>
                    </div>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,.gif,.xls,.xlsx,.csv,.txt,.rtf,.odt,.ppt,.pptx,.zip"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file);
                    }}
                  />

                  {resumeUploadError && (
                    <div className="p-2.5 mb-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>{resumeUploadError}</span>
                    </div>
                  )}

                  {resumeUrl ? (
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 shadow-sm">
                      <div className="flex items-center gap-3 min-w-0">
                        {resumeDocType === "Image" ? (
                          <img
                            src={resumeUrl}
                            alt={resumeName}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              resumeDocType === "PDF"
                                ? "bg-rose-100 text-rose-600"
                                : resumeDocType === "Word"
                                ? "bg-blue-100 text-blue-600"
                                : resumeDocType === "Excel"
                                ? "bg-emerald-100 text-emerald-600"
                                : "bg-violet-100 text-violet-600"
                            }`}
                          >
                            {resumeDocType === "Excel" ? (
                              <FileSpreadsheet className="w-5 h-5" />
                            ) : (
                              <FileText className="w-5 h-5" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {resumeName}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono mt-0.5">
                            <span className="font-semibold text-blue-600">
                              {resumeDocType} File
                            </span>
                            <span>•</span>
                            <span>{resumeSize}</span>
                            <span>•</span>
                            <span className="text-emerald-600 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Attached
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                        >
                          Replace
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveResume}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors cursor-pointer"
                          title="Remove attached resume"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : uploadingResume ? (
                    <div className="p-6 rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50/50 flex flex-col items-center justify-center text-center">
                      <Loader2 className="w-7 h-7 text-blue-600 animate-spin mb-2" />
                      <div className="text-xs font-bold text-blue-900">
                        Uploading and attaching resume...
                      </div>
                      <div className="text-[11px] text-blue-600 font-mono mt-0.5">
                        Please wait while your file is processed
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleFileUpload(file);
                      }}
                      className={`p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-center flex flex-col items-center justify-center ${
                        isDragging
                          ? "border-blue-600 bg-blue-50/70 scale-[0.99]"
                          : "border-slate-300 hover:border-blue-500 bg-slate-50/60 hover:bg-slate-50"
                      }`}
                    >
                      <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-blue-600 mb-2">
                        <UploadCloud className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-bold text-slate-800">
                        Click to browse or drag & drop your resume
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-sm">
                        Accepts .PDF, .DOCX, .DOC, .JPG, .PNG, .WEBP, .XLSX, .CSV, .TXT, .RTF, or .ZIP up to 25MB
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Cover Note / Skills & Highlights
                  </label>
                  <textarea
                    rows={3}
                    value={coverNote}
                    onChange={(e) => setCoverNote(e.target.value)}
                    placeholder="Briefly describe your core technologies, notable projects, and notice period..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all border border-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    {submitting ? (
                      <span>Submitting...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Application</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
