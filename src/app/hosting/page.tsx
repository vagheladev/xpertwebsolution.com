"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Server,
  ShieldCheck,
  Zap,
  CheckCircle2,
  HardDrive,
  Cpu,
  Globe,
  Lock,
  ArrowRight,
  Sparkles,
  X,
  Send,
  RefreshCw,
  Printer,
  FileText,
  Calendar,
  Check,
} from "lucide-react";
import { usePortal } from "@/context/PortalContext";
import { HostingPlan } from "@/data/hosting";
import { Button } from "@/components/ui/Button";
import { COMPANY_INFO } from "@/data/company";

export default function HostingPage() {
  const { hostingPlans, addHostingOrder, currentUser } = usePortal();
  const [livePlans, setLivePlans] = useState<HostingPlan[]>(hostingPlans);
  const [selectedPlan, setSelectedPlan] = useState<HostingPlan | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [domainName, setDomainName] = useState("");
  const [durationYears, setDurationYears] = useState("1");
  const [userName, setUserName] = useState(
    currentUser ? currentUser.name || `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim() : ""
  );
  const [userEmail, setUserEmail] = useState(currentUser?.email || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [notes, setNotes] = useState("");
  const [billingCycle, setBillingCycle] = useState("Annual");
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [generatedQuotation, setGeneratedQuotation] = useState<any | null>(null);
  const [showQuotationInvoice, setShowQuotationInvoice] = useState(false);

  // Fetch live plans from MySQL database backend
  useEffect(() => {
    async function loadBackendPlans() {
      try {
        const res = await fetch("/api/hosting-plans");
        const data = await res.json();
        if (data.success && Array.isArray(data.plans) && data.plans.length > 0) {
          setLivePlans(data.plans);
        }
      } catch (err) {
        console.error("Failed to load backend hosting plans:", err);
      }
    }
    loadBackendPlans();
  }, []);

  const handleOpenModal = (plan: HostingPlan) => {
    setSelectedPlan(plan);
    setOrderSuccess(null);
    setGeneratedQuotation(null);
    if (currentUser) {
      setUserName(currentUser.name || `${currentUser.firstName || ""} ${currentUser.lastName || ""}`.trim());
      setUserEmail(currentUser.email);
      setPhone(currentUser.phone || currentUser.mobile || "");
    }
  };

  const duration = Number(durationYears) || 1;
  const domainAnnualRate = 3500;
  const planAnnualRate = selectedPlan ? selectedPlan.priceAnnual : 14999;
  const subtotal = (domainAnnualRate + planAnnualRate) * duration;
  const gstAmount = Math.round(subtotal * 0.18);
  const totalPayable = Math.round(subtotal * 1.18);

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan) return;

    setIsSubmitting(true);
    try {
      const dur = Number(durationYears) || 1;
      const res = await fetch("/api/hosting-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          planName: selectedPlan.name,
          planPrice: selectedPlan.priceAnnual,
          domainName: domainName.trim() || "clientsite.com",
          userName: userName.trim() || "Valued Client",
          userEmail: userEmail.trim(),
          phone: phone.trim(),
          durationYears: dur,
          notes: notes.trim(),
          storage: selectedPlan.storage,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setGeneratedQuotation(data.quotation);
        setOrderSuccess(data.message);
        // Also update local portal state if signed in
        if (addHostingOrder) {
          addHostingOrder({
            planId: selectedPlan.id,
            domainName: domainName.trim() || "clientsite.com",
            userName: userName.trim() || "Valued Client",
            userEmail: userEmail.trim(),
            phone: phone.trim(),
            amount: selectedPlan.priceAnnual,
            billingCycle,
          });
        }
      } else {
        alert(data.message || "Failed to process hosting order quotation.");
      }
    } catch (err: any) {
      alert("Error submitting hosting order: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative pt-8 pb-20 md:pt-14 md:pb-28 bg-white text-slate-900">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-100/40 via-indigo-50/30 to-transparent pointer-events-none -z-10 blur-3xl" />

      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Hero */}
        <div className="max-w-4xl mx-auto text-center space-y-4 mb-16 md:mb-20">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Enterprise Cloud Infrastructure</span>
          </div>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
            High-Performance Web Hosting & Cloud Architecture
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
            Ultra-fast NVMe SSD storage, unmetered bandwidth, automated SSL, and 24/7 server monitoring tailored for business websites, enterprise apps, and AI APIs.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-mono font-medium text-slate-600">
            <span className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-emerald-600" />
              <span>Sub-40ms TTFB Edge Latency</span>
            </span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Anti-DDoS Attack Shielding</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-indigo-600" />
              <span>Free Automated SSL Renewal</span>
            </span>
          </div>
        </div>

        {/* Hosting Plans Grid Loaded Live from Backend Database - Dynamic Auto-Adjust Grid */}
        {(() => {
          const displayPlans = livePlans && livePlans.length > 0 ? livePlans : hostingPlans;
          const count = displayPlans.length;
          const gridLayout =
            count === 1
              ? "grid grid-cols-1 max-w-md mx-auto"
              : count === 2
              ? "grid grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto"
              : count === 3
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto"
              : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto";

          return (
            <div className={`${gridLayout} gap-6 lg:gap-8 mb-20`}>
              {displayPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-3xl bg-white border transition-all duration-300 flex flex-col justify-between overflow-hidden relative group hover:-translate-y-2 ${
                    plan.popular
                      ? "border-2 border-blue-600 shadow-2xl shadow-blue-500/15"
                      : "border-slate-200 hover:border-blue-400 shadow-md"
                  }`}
                >
                  {/* Image Banner */}
                  <div className="relative w-full h-44 overflow-hidden border-b border-slate-100 bg-slate-100">
                    <Image
                      src={plan.image}
                      alt={plan.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                    {/* Badge Top Left */}
                    {plan.badge && (
                      <div className="absolute top-4 left-4">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border shadow-md backdrop-blur-md ${
                            plan.popular
                              ? "bg-blue-600 text-white border-blue-600 shadow-blue-500/30"
                              : "bg-white/95 text-slate-900 border-white"
                          }`}
                        >
                          {plan.badge}
                        </span>
                      </div>
                    )}

                    {/* Uptime Badge Top Right */}
                    <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full border border-white text-[10px] font-mono font-bold text-emerald-700 shadow-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span>{plan.uptime}</span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between space-y-6">
                    <div className="space-y-3">
                      <h3 className="text-xl font-extrabold text-slate-900">
                        {plan.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {plan.tagline}
                      </p>

                      {/* Pricing Box */}
                      <div className="pt-2 pb-1 border-b border-slate-100">
                        <div className="flex items-baseline gap-2">
                          <span className="text-3xl sm:text-4xl font-black text-slate-900 font-mono">
                            ₹{plan.priceAnnual.toLocaleString("en-IN")}
                          </span>
                          <span className="text-xs text-slate-500 font-mono font-medium">/ year</span>
                        </div>
                        {plan.originalPriceAnnual && (
                          <div className="text-xs text-slate-400 line-through font-mono mt-0.5">
                            Regular: ₹{plan.originalPriceAnnual.toLocaleString("en-IN")} / year
                          </div>
                        )}
                      </div>

                      {/* Highlight Specs */}
                      <div className="grid grid-cols-2 gap-2 text-xs font-mono font-medium text-slate-700 py-2">
                        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <HardDrive className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                          <span className="truncate">{plan.storage}</span>
                        </div>
                        <div className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200">
                          <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          <span className="truncate">{plan.bandwidth}</span>
                        </div>
                      </div>

                      {/* Features List */}
                      <div className="space-y-2 pt-2">
                        <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                          Included Specifications:
                        </div>
                        {plan.features.map((feat, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-600">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Select Plan Button */}
                    <div className="pt-6 border-t border-slate-100">
                      <Button
                        onClick={() => handleOpenModal(plan)}
                        size="lg"
                        className={`w-full text-center font-bold ${
                          plan.popular
                            ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
                            : "bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
                        }`}
                      >
                        <span>Choose Plan</span>
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                      <p className="text-[11px] text-center text-slate-500 mt-2">
                        Direct quotation dispatched to vagheladevr@gmail.com
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          );
        })()}

        {/* Technical Architecture Comparison Table - Auto-adapting to active plans */}
        {(() => {
          const displayPlans = livePlans && livePlans.length > 0 ? livePlans : hostingPlans;

          return (
            <div className="max-w-7xl mx-auto rounded-3xl bg-slate-50 border border-slate-200 p-6 sm:p-10 shadow-sm overflow-x-auto mb-20">
              <div className="mb-6 space-y-1">
                <span className="text-xs font-mono uppercase tracking-wider text-blue-600 font-bold">
                  Technical Matrix
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
                  Full Feature Comparison by Hosting Tier ({displayPlans.length} Active Plans)
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-600 font-mono text-xs">
                      <th className="pb-4 font-bold text-slate-900 w-1/4">Hosting Specification</th>
                      {displayPlans.map((p, idx) => (
                        <th
                          key={p.id}
                          className={`pb-4 font-bold ${
                            p.popular ? "text-blue-600 font-extrabold" : "text-slate-800"
                          }`}
                        >
                          {p.name}
                          {p.popular && (
                            <span className="ml-1.5 px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-[9px] uppercase">
                              Recommended
                            </span>
                          )}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 font-mono text-xs">
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Annual Pricing</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5 text-emerald-700 font-bold">
                          ₹{p.priceAnnual.toLocaleString("en-IN")} / yr
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Solid State Storage</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5 font-semibold text-slate-900">
                          {p.storage}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Bandwidth & Traffic</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5">
                          {p.bandwidth}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">SSL Security Protocol</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5">
                          {p.features?.find((f) => f.toLowerCase().includes("ssl")) || "Free Automated SSL"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Databases (MySQL)</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5">
                          {p.features?.find((f) => f.toLowerCase().includes("database") || f.toLowerCase().includes("db")) || "MySQL Database"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Backup Cadence</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5">
                          {p.features?.find((f) => f.toLowerCase().includes("backup")) || "Automated Backups"}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-3.5 text-slate-900 font-sans font-semibold">Support Level SLA</td>
                      {displayPlans.map((p) => (
                        <td key={p.id} className="py-3.5">
                          {p.features?.find((f) => f.toLowerCase().includes("support") || f.toLowerCase().includes("sla")) || "24/7 Monitoring"}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          );
        })()}

        {/* FAQs */}
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="text-center space-y-2 mb-8">
            <h3 className="text-2xl font-bold text-slate-900">Web Hosting Frequently Asked Questions</h3>
            <p className="text-sm text-slate-600">Everything you need to know about migrations, billing, and DNS setup.</p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <h4 className="text-base font-semibold text-slate-900">Can you migrate my existing website from another hosting provider?</h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Yes, we offer complimentary white-glove migration for all Standard and Premium plans. Our engineers transfer your files, databases, and emails with zero downtime.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <h4 className="text-base font-semibold text-slate-900">How does the plan confirmation and payment work?</h4>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              When you select a plan, a formal provisioning ticket is automatically dispatched to <strong className="text-slate-900 font-bold">dev@xpertwebsolution.com</strong>. Our infrastructure team confirms your domain setup and sends invoice details directly to your email.
            </p>
          </div>
        </div>
      </div>

      {/* Select Plan Popup Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
          <div
            className="relative w-full max-w-xl rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl text-slate-900 overflow-hidden my-8"
            role="dialog"
          >
            <button
              onClick={() => {
                setSelectedPlan(null);
                setOrderSuccess(null);
                setGeneratedQuotation(null);
              }}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            {orderSuccess && generatedQuotation ? (
              <div className="text-center space-y-5 py-2">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-600 shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-mono font-bold uppercase">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Added to Database & Email Dispatched</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    Quotation Generated & Dispatched!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                    Official quote <strong className="text-blue-600 font-mono font-bold">{generatedQuotation.quotation_number}</strong> has been stored in database table <code className="text-blue-700 font-mono">domains_quotations</code> and emailed to <strong className="text-slate-900 font-mono">{generatedQuotation.client_email}</strong>.
                  </p>
                </div>

                {/* Summary Box */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-200 font-mono">
                    <span className="text-slate-500">Quotation Ref:</span>
                    <span className="font-bold text-blue-700 text-sm">{generatedQuotation.quotation_number}</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-slate-500">Configured Domain:</span>
                    <span className="font-bold text-slate-900">{generatedQuotation.domain_name}</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-slate-500">Hosting Package:</span>
                    <span className="font-bold text-emerald-700">{generatedQuotation.hosting_plan_name}</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-slate-500">Registration Period:</span>
                    <span className="font-bold text-indigo-700">{generatedQuotation.duration_years} Year(s)</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-slate-500">Expiry Date:</span>
                    <span className="text-slate-700">{new Date(generatedQuotation.expiry_date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200 font-mono text-sm">
                    <span className="font-bold text-slate-900">Total Amount (incl. 18% GST):</span>
                    <span className="font-black text-blue-700">₹{Math.round(Number(generatedQuotation.quotation_amount) * 1.18).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => setShowQuotationInvoice(true)}
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all"
                  >
                    <FileText className="w-4 h-4" />
                    <span>View & Print Official Quotation</span>
                  </button>
                  <button
                    onClick={() => {
                      setSelectedPlan(null);
                      setOrderSuccess(null);
                      setGeneratedQuotation(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-all"
                  >
                    Close & Back to Plans
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-blue-600 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>High-Performance Cloud Architecture</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    Configure {selectedPlan.name}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Fill entry details below to generate an official commercial quotation and record it directly in the database.
                  </p>
                </div>

                {/* Target Domain & Duration Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Target Domain Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={domainName}
                      onChange={(e) => setDomainName(e.target.value)}
                      placeholder="e.g. mycompany.com (or 'Need New Domain')"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:border-blue-500 focus:outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Duration (Years) *
                    </label>
                    <select
                      value={durationYears}
                      onChange={(e) => setDurationYears(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:outline-none font-mono"
                    >
                      <option value="1">1 Year</option>
                      <option value="2">2 Years</option>
                      <option value="3">3 Years</option>
                      <option value="5">5 Years</option>
                    </select>
                  </div>
                </div>

                {/* Client Name & Phone Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Your Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="e.g. Ketan Patel"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:outline-none font-mono"
                    />
                  </div>
                </div>

                {/* Contact Email */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Your Official Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-xs focus:border-blue-500 focus:outline-none font-mono"
                  />
                  <p className="text-[11px] text-slate-500 font-mono">
                    Quotation invoice, cPanel credentials, and DNS records will be dispatched here.
                  </p>
                </div>

                {/* Optional Notes */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">
                    Special Technical Requirements / Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Need Redis caching, Node.js staging environment, or custom SSL."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>

                {/* Dynamic Pricing Calculation Summary */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 font-mono">
                  <div className="flex justify-between text-slate-600">
                    <span>Domain Registration (₹3,500/yr × {duration} yr):</span>
                    <span>₹{(domainAnnualRate * duration).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>{selectedPlan.name} (₹{selectedPlan.priceAnnual.toLocaleString("en-IN")}/yr × {duration} yr):</span>
                    <span>₹{(planAnnualRate * duration).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Cloudflare CDN & Free SSL Certificate:</span>
                    <span className="text-emerald-700 font-bold">Included (₹0.00)</span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-bold pt-1.5 border-t border-slate-200 text-sm">
                    <span>Subtotal Renewal:</span>
                    <span>₹{subtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>GST (18%):</span>
                    <span>₹{gstAmount.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-blue-700 font-black text-sm pt-1 border-t border-slate-200">
                    <span>Total Payable:</span>
                    <span>₹{totalPayable.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-0.5">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Send className="w-3.5 h-3.5 text-blue-600" />
                    <span>Database Storage & Automated Email Dispatch:</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Submitting will automatically create a record in <strong className="text-slate-900 font-mono">domains_quotations</strong>, issue quotation number <strong className="text-blue-700 font-mono">Q-XWS-####</strong>, and dispatch an official quotation to your email and <strong className="text-slate-900 font-mono">dev@xpertwebsolution.com</strong>.
                  </p>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className="w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/20"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin mr-1.5" />
                      <span>Saving to Database & Sending Email...</span>
                    </>
                  ) : (
                    <>
                      <span>Confirm & Generate Official Quotation</span>
                      <ArrowRight className="w-4 h-4 ml-1.5" />
                    </>
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Printable Official Commercial Quotation Modal */}
      {showQuotationInvoice && generatedQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl bg-white text-slate-900 p-8 shadow-2xl relative my-8 animate-in fade-in zoom-in-95">
            {/* Action Bar */}
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200">
              <span className="text-xs font-mono font-bold uppercase text-blue-600">
                Official Commercial Quotation
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={() => setShowQuotationInvoice(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-800 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Header with Logo */}
            <div className="flex items-start justify-between mb-8">
              <div>
                <img src="/logo.png" alt="Xpert Web Solution" className="h-10 w-auto object-contain mb-2" />
                <div className="text-xs text-slate-600 space-y-0.5">
                  <p className="font-bold text-slate-900">{COMPANY_INFO.name}</p>
                  <p>{COMPANY_INFO.address}</p>
                  <p>Email: {COMPANY_INFO.email} • Ph: {COMPANY_INFO.contactNumberDisplay}</p>
                  <p>Web: {COMPANY_INFO.website}</p>
                </div>
              </div>

              <div className="text-right">
                <h3 className="text-xl font-extrabold text-blue-900">PROFORMA INVOICE / QUOTE</h3>
                <p className="font-mono text-xs font-bold text-slate-700 mt-1">
                  Quote No: {generatedQuotation.quotation_number}
                </p>
                <p className="text-xs text-slate-500">Date: {new Date().toLocaleDateString()}</p>
                <p className="text-xs text-slate-500">Valid Until: 30 Days from issue</p>
              </div>
            </div>

            {/* Client Info */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 mb-6">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                Quotation Prepared For:
              </span>
              <p className="font-bold text-sm text-slate-900">{generatedQuotation.client_name}</p>
              <p className="text-xs text-slate-600 font-mono">Email: {generatedQuotation.client_email}</p>
              {generatedQuotation.client_phone && (
                <p className="text-xs text-slate-600 font-mono">Phone: {generatedQuotation.client_phone}</p>
              )}
            </div>

            {/* Line Items Table */}
            <table className="w-full text-left text-xs mb-6">
              <thead>
                <tr className="border-b-2 border-slate-300 text-slate-600 font-semibold">
                  <th className="pb-2">Description</th>
                  <th className="pb-2 text-center">Period</th>
                  <th className="pb-2 text-center">Expiry Date</th>
                  <th className="pb-2 text-right">Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="py-3 font-semibold text-slate-800">
                    Domain Registration & DNS Management: <br />
                    <span className="text-blue-600 font-mono">{generatedQuotation.domain_name}</span>
                  </td>
                  <td className="py-3 text-center">{generatedQuotation.duration_years} Year(s)</td>
                  <td className="py-3 text-center font-mono">
                    {new Date(generatedQuotation.expiry_date).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right font-mono font-bold">
                    ₹{(3500 * Number(generatedQuotation.duration_years)).toLocaleString()}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 font-semibold text-slate-800">
                    Cloud Hosting Package: <br />
                    <span className="text-emerald-700 font-mono font-bold">{generatedQuotation.hosting_plan_name}</span>
                    <span className="text-[11px] text-slate-500 block">High-speed NVMe SSD, automated daily backups, 99.99% SLA</span>
                  </td>
                  <td className="py-3 text-center">{generatedQuotation.duration_years} Year(s)</td>
                  <td className="py-3 text-center font-mono">
                    {new Date(generatedQuotation.expiry_date).toLocaleDateString()}
                  </td>
                  <td className="py-3 text-right font-mono font-bold">
                    ₹{(Number(generatedQuotation.hosting_plan_price) * Number(generatedQuotation.duration_years)).toLocaleString()}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 text-slate-600">Enterprise Cloud DNS & SSL Certificate Renewal</td>
                  <td className="py-3 text-center">Included</td>
                  <td className="py-3 text-center font-mono">—</td>
                  <td className="py-3 text-right font-mono font-bold">₹0.00</td>
                </tr>
              </tbody>
            </table>

            {/* Total Block */}
            <div className="flex justify-end mb-6">
              <div className="w-64 space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-mono">₹{Number(generatedQuotation.quotation_amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (18%):</span>
                  <span className="font-mono">
                    ₹{Math.round(Number(generatedQuotation.quotation_amount) * 0.18).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-300">
                  <span>Total Payable:</span>
                  <span className="font-mono text-blue-600">
                    ₹{Math.round(Number(generatedQuotation.quotation_amount) * 1.18).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Terms */}
            <div className="pt-4 border-t border-slate-200 text-[10px] text-slate-500 space-y-1">
              <p>1. This quotation is valid for 30 calendar days from the date of issue.</p>
              <p>2. Server provisioning and DNS delegation takes 2–4 hours upon payment receipt.</p>
              <p>3. Official support helpline: {COMPANY_INFO.contactNumberDisplay} | dev@xpertwebsolution.com</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
