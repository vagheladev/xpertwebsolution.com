"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, RefreshCw, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { trackConversion } from "@/lib/seo-conversion-tracker";

interface FormState {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  projectType: string;
  timeline: string;
  budget: string;
  message: string;
  website_url?: string;
}

const INITIAL_FORM: FormState = {
  fullName: "",
  email: "",
  phone: "",
  organization: "",
  projectType: "Agentic AI Development",
  timeline: "1 - 3 Months",
  budget: "Flexible / To Be Estimated",
  message: "",
  website_url: "",
};

export function ContactForm() {
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{ message: string; inquiryId: string } | null>(null);

  useEffect(() => {
    const serviceParam = searchParams.get("service");
    const projectParam = searchParams.get("project");

    if (serviceParam) {
      setFormData((prev) => ({
        ...prev,
        message: `I am interested in consulting regarding your ${serviceParam.replace(/-/g, " ")} service.`,
      }));
    } else if (projectParam) {
      setFormData((prev) => ({
        ...prev,
        message: `I would like to explore architecting a solution similar to your ${projectParam.replace(/-/g, " ")} project.`,
      }));
    }
  }, [searchParams]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccessInfo({
          message: data.message,
          inquiryId: data.inquiryId,
        });
        trackConversion("generate_lead", {
          projectType: formData.projectType,
          budget: formData.budget,
          timeline: formData.timeline,
        });
      } else if (data.errors) {
        setErrors(data.errors);
      } else {
        alert(data.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error. Please try again or reach out at dev@xpertwebsolution.com.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <div className="p-8 sm:p-10 rounded-3xl bg-slate-900/90 border border-emerald-500/40 text-center space-y-6 shadow-2xl animate-in zoom-in-95 duration-200 backdrop-blur-xl">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto text-emerald-400">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 font-bold">
            Inquiry Ref: {successInfo.inquiryId}
          </span>
          <h3 className="text-2xl font-bold text-white pt-2">
            Project Inquiry Received
          </h3>
          <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
            {successInfo.message}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 max-w-sm mx-auto text-xs text-slate-400">
          A confirmation copy has been registered. For urgent architectural inquiries, call our direct line at <strong className="text-white">+91 84888 99089</strong>.
        </div>

        <button
          onClick={() => {
            setSuccessInfo(null);
            setFormData(INITIAL_FORM);
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs shadow-lg transition-all"
        >
          <span>Submit Another Request</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 md:p-10 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-2xl space-y-6 relative backdrop-blur-xl"
    >
      <div className="border-b border-slate-800 pb-4 mb-2">
        <h3 className="text-2xl font-bold text-white">Project Consultation Form</h3>
        <p className="text-xs text-slate-400 mt-1">
          Provide your specifications to receive a detailed scoping assessment.
        </p>
      </div>

      {/* Row 1: Name & Email */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Full Name *
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            placeholder="e.g. John Doe"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          {errors.fullName && <p className="text-xs text-red-400">{errors.fullName[0]}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Email Address *
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            placeholder="john@enterprise.com"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          {errors.email && <p className="text-xs text-red-400">{errors.email[0]}</p>}
        </div>
      </div>

      {/* Row 2: Phone & Organization */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Phone / WhatsApp
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Company / Organization
          </label>
          <input
            type="text"
            name="organization"
            value={formData.organization}
            onChange={handleChange}
            placeholder="Acme Technologies"
            className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Row 3: Project Type & Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Project Domain *
          </label>
          <select
            name="projectType"
            value={formData.projectType}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          >
            <option value="Agentic AI Development">Agentic AI & Swarms</option>
            <option value="Enterprise RAG System">Enterprise RAG Systems</option>
            <option value="AI Business Automation">AI Business Automation</option>
            <option value="Custom Software Development">Custom Software Development</option>
            <option value="Web Application (Next.js)">Web Application (Next.js)</option>
            <option value="Mobile App (iOS/Android)">Mobile App (iOS/Android)</option>
            <option value="ERP / CRM Solution">ERP / CRM Solution</option>
            <option value="Cloud Hosting / DevOps">Cloud Hosting & DevOps</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
            Expected Timeline
          </label>
          <select
            name="timeline"
            value={formData.timeline}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          >
            <option value="Immediate (< 1 Month)">Immediate (&lt; 1 Month)</option>
            <option value="1 - 3 Months">1 - 3 Months</option>
            <option value="3 - 6 Months">3 - 6 Months</option>
            <option value="Flexible / Strategic Roadmap">Flexible / Strategic Roadmap</option>
          </select>
        </div>
      </div>

      {/* Message */}
      <div className="space-y-1.5">
        <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold">
          Project Specifications / Requirements *
        </label>
        <textarea
          name="message"
          rows={4}
          value={formData.message}
          onChange={handleChange}
          required
          placeholder="Brief overview of what you want to engineer, key workflows, integrations, or operational goals..."
          className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all leading-relaxed"
        />
        {errors.message && <p className="text-xs text-red-400">{errors.message[0]}</p>}
      </div>

      {/* Honeypot anti-bot field (hidden from human users) */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_url || ""}
          onChange={handleChange}
        />
      </div>

      {/* Privacy & Data Protection Consent */}
      <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-1">
        <input
          type="checkbox"
          required
          defaultChecked
          className="mt-0.5 rounded border-slate-700 bg-slate-950 text-blue-500 focus:ring-blue-500"
        />
        <span>
          I agree to the{" "}
          <Link href="/privacy" className="text-cyan-400 hover:underline font-semibold">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="text-cyan-400 hover:underline font-semibold">
            Terms &amp; Conditions
          </Link>
          , and consent to Xpert Web Solution contacting me regarding this inquiry.
        </span>
      </label>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold text-sm shadow-xl shadow-blue-600/30 transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Transmitting Inquiry...</span>
            </>
          ) : (
            <>
              <span>Submit Project Inquiry</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-1">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        <span>Enterprise Mutual NDA guaranteed before technical disclosure.</span>
      </div>
    </form>
  );
}
