"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Briefcase,
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  FileText,
  Sparkles,
  CheckCircle2,
  ArrowLeft,
  Send,
  Layers,
  StickyNote,
  UserCheck,
  AlertCircle,
} from "lucide-react";
import { INITIAL_TEAM } from "@/data/team";

interface TeamOption {
  id: number | string;
  name: string;
  role: string;
  email?: string;
}

function HireFormInner() {
  const searchParams = useSearchParams();
  const initialMember = searchParams.get("member") || "";

  const [teamOptions, setTeamOptions] = useState<TeamOption[]>([]);
  const [companyDetail, setCompanyDetail] = useState("");
  const [contactPersonName, setContactPersonName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [projectCategory, setProjectCategory] = useState("AI & Custom Software");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectFeatures, setProjectFeatures] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [handlingPerson, setHandlingPerson] = useState(initialMember);
  const [handlingPersonEmail, setHandlingPersonEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.members) && d.members.length > 0) {
          setTeamOptions(d.members);
          if (initialMember) {
            const found = d.members.find(
              (m: TeamOption) => m.name.toLowerCase() === initialMember.toLowerCase()
            );
            if (found) {
              setHandlingPerson(found.name);
              setHandlingPersonEmail(found.email || "");
            }
          } else {
            setHandlingPerson(d.members[0].name);
            setHandlingPersonEmail(d.members[0].email || "");
          }
        } else {
          const seeded = INITIAL_TEAM.map((m) => ({ id: m.id, name: m.name, role: m.role }));
          setTeamOptions(seeded);
          setHandlingPerson(initialMember || seeded[0]?.name || "Engineering Lead");
        }
      })
      .catch(() => {
        const seeded = INITIAL_TEAM.map((m) => ({ id: m.id, name: m.name, role: m.role }));
        setTeamOptions(seeded);
        setHandlingPerson(initialMember || seeded[0]?.name || "Engineering Lead");
      });
  }, [initialMember]);

  const handleSelectHandler = (val: string) => {
    setHandlingPerson(val);
    const match = teamOptions.find((t) => t.name === val);
    setHandlingPersonEmail(match?.email || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/hire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyDetail,
          contactPersonName,
          contactNumber,
          email,
          address,
          projectTitle,
          projectCategory,
          projectDescription,
          projectFeatures,
          projectNotes,
          handlingPerson,
          handlingPersonEmail,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(data.message);
        setCompanyDetail("");
        setContactPersonName("");
        setContactNumber("");
        setEmail("");
        setAddress("");
        setProjectTitle("");
        setProjectDescription("");
        setProjectFeatures("");
        setProjectNotes("");
      } else {
        setErrorMsg(data.error || "Unable to submit inquiry.");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Network error submitting project.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 lg:py-20 px-4 sm:px-6 lg:px-8 relative">
      <div className="max-w-4xl mx-auto space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <Link
            href="/our-team"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-sky-400" /> Back to Our Team
          </Link>
        </div>

        {/* Clean Crisp White Project Engagement Card */}
        <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-2xl overflow-hidden">
          <div className="border-b border-slate-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 px-6 sm:px-10 py-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-extrabold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Hire Our Dedicated Engineering Team
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900">
              Start Your Project &amp; Assign Handling Lead
            </h1>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              Submit your company and project details below. Your engagement is instantly registered into our{" "}
              <strong>Our Projects &amp; Assignments</strong> portal and emailed to your Email ID and assigned lead.
            </p>
          </div>

          <div className="p-6 sm:p-10">
            {successMsg && (
              <div className="mb-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-extrabold">Project Submitted &amp; Confirmation Emailed!</div>
                  <p className="text-xs text-emerald-800 mt-1">{successMsg}</p>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 text-xs sm:text-sm">
              {/* SECTION 1: COMPANY & CONTACT DETAILS */}
              <div className="space-y-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Building2 className="w-4 h-4" /> Company &amp; Contact Information
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Company Detail / Name *
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        value={companyDetail}
                        onChange={(e) => setCompanyDetail(e.target.value)}
                        placeholder="Company Name, Industry or Website"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Contact Person Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        value={contactPersonName}
                        onChange={(e) => setContactPersonName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Contact Number / WhatsApp *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="tel"
                        value={contactNumber}
                        onChange={(e) => setContactNumber(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Email ID *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Address</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Full Office / Billing Address, City, Country"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: PROJECT DETAIL & ASSIGNMENT */}
              <div className="space-y-4">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 flex items-center gap-1.5 border-b border-slate-200 pb-2">
                  <Briefcase className="w-4 h-4" /> Project Scope, Features &amp; Handling Person
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Project Detail / Title *
                    </label>
                    <div className="relative">
                      <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        value={projectTitle}
                        onChange={(e) => setProjectTitle(e.target.value)}
                        placeholder="e.g. Custom ERP & AI CRM Platform"
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Project Category
                    </label>
                    <select
                      value={projectCategory}
                      onChange={(e) => setProjectCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                    >
                      <option value="AI & Custom Software">AI &amp; Custom Software</option>
                      <option value="Agentic AI & Automation">Agentic AI &amp; Automation</option>
                      <option value="Web & SaaS Application">Web &amp; SaaS Application</option>
                      <option value="ERP & CRM System">ERP &amp; CRM System</option>
                      <option value="Mobile App (iOS/Android)">Mobile App (iOS/Android)</option>
                      <option value="Digital Marketing & SEO">Digital Marketing &amp; SEO</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Project Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Describe your business goals, workflows, and deliverables..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-blue-600" /> Project Key / Features
                    </label>
                    <textarea
                      rows={3}
                      value={projectFeatures}
                      onChange={(e) => setProjectFeatures(e.target.value)}
                      placeholder="List key modules, integrations, dashboards, AI features..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1">
                      <StickyNote className="w-3.5 h-3.5 text-amber-600" /> Project Notes
                    </label>
                    <textarea
                      rows={3}
                      value={projectNotes}
                      onChange={(e) => setProjectNotes(e.target.value)}
                      placeholder="Target launch timeline, budget range, reference URLs, special instructions..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <label className="block font-extrabold text-blue-900 mb-1.5 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-blue-700" /> Project Handling Person *
                  </label>
                  <select
                    required
                    value={handlingPerson}
                    onChange={(e) => handleSelectHandler(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-blue-300 text-slate-900 font-semibold focus:outline-none focus:border-blue-600"
                  >
                    {teamOptions.map((member) => (
                      <option key={member.id} value={member.name}>
                        {member.name} — {member.role}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-blue-700 mt-1.5">
                    Automatically links this project to {handlingPerson || "selected lead"} inside{" "}
                    <strong>Our Projects &amp; Assignments</strong>.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200">
                <span className="text-xs text-slate-500">
                  Confirmation email will be sent to your Email ID immediately on submit.
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-extrabold shadow-lg shadow-blue-600/20 disabled:opacity-50 transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Submitting Project..." : "Submit Project & Send Email"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HirePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-white text-sm">
          Loading Project Engagement Form...
        </div>
      }
    >
      <HireFormInner />
    </Suspense>
  );
}
