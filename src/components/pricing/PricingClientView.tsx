"use client";

import React, { useState } from "react";
import {
  Server,
  Cpu,
  ShieldCheck,
  Check,
  Sparkles,
  ArrowRight,
  MessageCircle,
  FileText,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle2,
  Lock,
  Zap,
  Globe,
  Database,
  Layers,
  PhoneCall,
  Clock,
  Landmark,
} from "lucide-react";
import Link from "next/link";
import { ServicePackage, BillingSettings } from "@/types/revenue";
import { formatCurrencyINR } from "@/lib/revenue-client-utils";

interface PricingClientViewProps {
  initialPackages: ServicePackage[];
  billingSettings?: BillingSettings | null;
}

export function PricingClientView({
  initialPackages,
  billingSettings,
}: PricingClientViewProps) {
  const [packages] = useState<ServicePackage[]>(initialPackages);
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Proforma Request Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [proformaData, setProformaData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    domain: "",
    message: "",
  });

  // FAQs open state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filterTabs = [
    { id: "all", label: "All Packages" },
    { id: "hosting", label: "Web & Cloud Hosting", icon: Server },
    { id: "ai_services", label: "Agentic AI & RAG", icon: Cpu },
    { id: "amc", label: "AMC & DevOps", icon: ShieldCheck },
  ];

  const filteredPackages = packages.filter((pkg) => {
    if (selectedCategory !== "all" && pkg.category !== selectedCategory) {
      return false;
    }
    return true;
  });

  const openProformaModal = (pkg: ServicePackage) => {
    setSelectedPackage(pkg);
    setFormSubmitted(false);
    setModalOpen(true);
  };

  const handleProformaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proformaData.name || !proformaData.email || !proformaData.phone) {
      alert("Name, Email, and Phone/WhatsApp are required.");
      return;
    }

    try {
      setFormSubmitting(true);
      const res = await fetch("/api/leads/quick-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: proformaData.name,
          email: proformaData.email,
          phone: proformaData.phone,
          company: proformaData.company || undefined,
          solution_type: selectedPackage?.name || "Hosting / Productized Package",
          lead_source: "pricing_proforma_request",
          message: `PROFORMA INVOICE REQUEST:
Plan: ${selectedPackage?.name} (${formatCurrencyINR(selectedPackage?.price)} / ${selectedPackage?.billing_cycle})
Domain / Project: ${proformaData.domain || "To be registered"}
Client Note: ${proformaData.message || "Please issue formal Proforma Invoice."}`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFormSubmitted(true);
      } else {
        alert(data.error || "Submission failed. Please contact us on WhatsApp.");
      }
    } catch (err: any) {
      alert(err.message || "Failed to submit request.");
    } finally {
      setFormSubmitting(false);
    }
  };

  const getWhatsAppOrderUrl = (pkg: ServicePackage) => {
    const text = [
      `Hello Xpert Web Solution team,`,
      `I would like to order or request a Proforma Invoice for:`,
      `• Plan: ${pkg.name}`,
      `• Investment: ${formatCurrencyINR(pkg.price)} (${pkg.billing_cycle})`,
      `• Category: ${pkg.category.toUpperCase()}`,
      ``,
      `Please share the formal Proforma Invoice and bank settlement details.`,
    ].join("\n");

    return `https://wa.me/918488899089?text=${encodeURIComponent(text)}`;
  };

  const FAQS = [
    {
      q: "What is included with Xpert Web Solution's Web Hosting plans?",
      a: "Every hosting plan is provisioned on enterprise NVMe solid-state infrastructure with unlimited monthly bandwidth, free automated SSL certificates, professional domain email inboxes, weekly or daily automated off-site backups, and direct WhatsApp engineering support (+91 8488899089).",
    },
    {
      q: "How does the Proforma Invoice and payment realization process work?",
      a: "When you select a package, you can request an instant Proforma Invoice (PI-YYYY-XXXX). Payments are realized via direct NEFT/RTGS bank transfer to our Punjab National Bank account or official UPI ID. Once realized, a GST Tax Invoice (INV-YYYY-XXXX) is issued and server credentials or onboarding begins immediately.",
    },
    {
      q: "Can I migrate my existing website from another hosting provider?",
      a: "Yes! Complimentary white-glove website and database migration is included with all Standard and Premium hosting plans. Our DevOps engineers handle DNS propagation, SSL reissue, and zero-downtime database transfer.",
    },
    {
      q: "What is the difference between Annual Hosting and 24/7 DevOps AMC?",
      a: "Hosting provides the dedicated high-performance server environment, storage, and networking. DevOps AMC includes active developer hours every month for security patching, bug fixes, feature enhancements, database query tuning, and guaranteed 1-hour critical response SLAs.",
    },
    {
      q: "Do you issue official GST Invoices for Indian businesses?",
      a: "Yes. Standard 18% GST applies to domestic Indian corporate entities. Full input tax credit (ITC) can be claimed with your GSTIN provided on the Tax Invoice.",
    },
  ];

  return (
    <div className="space-y-16">
      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition-all ${
                isActive
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-cyan-500/20"
                  : "bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {filteredPackages.map((pkg) => {
          const isPopular = pkg.popular;
          const discountPercent =
            pkg.original_price && pkg.original_price > pkg.price
              ? Math.round(((pkg.original_price - pkg.price) / pkg.original_price) * 100)
              : null;

          return (
            <div
              key={pkg.id}
              className={`relative rounded-3xl flex flex-col justify-between transition-all duration-300 ${
                isPopular
                  ? "bg-gradient-to-b from-[#0e1e3e] to-[#070e1e] border-2 border-cyan-400 shadow-2xl shadow-cyan-500/20 scale-[1.02] z-10"
                  : "bg-slate-900/80 border border-slate-800 hover:border-slate-700 shadow-xl"
              } p-8`}
            >
              {/* Most Popular Badge */}
              {isPopular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 font-extrabold text-[11px] uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg shadow-cyan-500/30 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 fill-slate-950" />
                    Most Popular Choice
                  </span>
                </div>
              )}

              <div>
                {/* Header / Category */}
                <div className="flex items-center justify-between mb-4">
                  <span
                    className={`text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full ${
                      pkg.category === "hosting"
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                        : pkg.category === "ai_services"
                        ? "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                        : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                    }`}
                  >
                    {pkg.badge || pkg.category.replace("_", " ")}
                  </span>

                  {discountPercent && (
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      Save {discountPercent}%
                    </span>
                  )}
                </div>

                {/* Plan Title & Tagline */}
                <h3 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  {pkg.name}
                </h3>
                {pkg.tagline && (
                  <p className="text-xs text-slate-400 mt-2 leading-relaxed min-h-[36px]">
                    {pkg.tagline}
                  </p>
                )}

                {/* Price Display */}
                <div className="mt-6 pt-6 border-t border-slate-800/80">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-extrabold text-white tracking-tight font-sans">
                      {formatCurrencyINR(pkg.price)}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      /{pkg.billing_cycle === "one_time" ? "one-time" : pkg.billing_cycle === "monthly" ? "month" : "year"}
                    </span>
                  </div>

                  {pkg.original_price && (
                    <div className="text-xs text-slate-500 line-through mt-1">
                      Regular Price: {formatCurrencyINR(pkg.original_price)}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <span>+ 18% GST (Input Tax Credit applicable)</span>
                  </div>
                </div>

                {/* Features List */}
                <div className="mt-6 pt-6 border-t border-slate-800/80">
                  <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
                    Deliverables Included:
                  </p>
                  <ul className="space-y-2.5">
                    {(pkg.features || []).map((feat, idx) => (
                      <li key={idx} className="text-xs text-slate-300 flex items-start gap-2.5">
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isPopular
                              ? "bg-cyan-500/20 text-cyan-400"
                              : "bg-blue-500/20 text-blue-400"
                          }`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                        <span className="leading-snug">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-8 pt-6 border-t border-slate-800/80 space-y-2.5">
                {/* Request Proforma Button */}
                <button
                  onClick={() => openProformaModal(pkg)}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg ${
                    isPopular
                      ? "bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 shadow-cyan-500/25"
                      : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-500/20"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Request Proforma Invoice</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {/* WhatsApp Direct Order */}
                <a
                  href={getWhatsAppOrderUrl(pkg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl font-medium text-xs bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Instant Order on WhatsApp</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Comparison Matrix (Dynamic from Backend Hosting Plans) */}
      {(() => {
        const hostingPlans = packages.filter((p) => p.category === "hosting");
        if (hostingPlans.length === 0) return null;

        const rows = [
          {
            label: "NVMe SSD Storage",
            icon: Database,
            getter: (p: ServicePackage, idx: number) =>
              p.specifications?.storage || (idx === 0 ? "20 GB High-Speed" : idx === 1 ? "50 GB Ultra-Fast" : "100 GB Enterprise"),
          },
          {
            label: "Monthly Bandwidth",
            icon: Globe,
            getter: (p: ServicePackage) => p.specifications?.bandwidth || "Unmetered Gigabit",
          },
          {
            label: "Business Email Accounts",
            icon: Server,
            getter: (p: ServicePackage) => p.specifications?.email_accounts || "Custom Webmail",
          },
          {
            label: "Databases",
            icon: Cpu,
            getter: (p: ServicePackage) => p.specifications?.databases || "Managed MySQL",
          },
          {
            label: "SSL & CDN Security",
            icon: Lock,
            getter: (p: ServicePackage) => p.specifications?.ssl || "Free Wildcard SSL & CDN",
          },
          {
            label: "Automated Cloud Backups",
            icon: Clock,
            getter: (p: ServicePackage) => p.specifications?.backup || "Automated Cloud Backups",
          },
          {
            label: "Uptime SLA Guarantee",
            icon: Zap,
            getter: (p: ServicePackage) => p.specifications?.uptime || "99.95% High-Availability",
          },
          {
            label: "Support Channels",
            icon: ShieldCheck,
            getter: (p: ServicePackage) => p.specifications?.support || "Priority 24/7 Support",
          },
        ];

        return (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
            <div>
              <span className="text-cyan-400 font-semibold text-xs uppercase tracking-wider">
                Technical Architecture Matrix
              </span>
              <h3 className="text-2xl font-bold text-white mt-1">
                Compare Hosting Infrastructure & Service Specs
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Live specifications synced directly from backend Hosting Plans — 100% NVMe storage, isolated runtimes, and enterprise security.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                    <th className="py-4 px-4">Feature / Specification</th>
                    {hostingPlans.map((hp) => (
                      <th
                        key={`head-${hp.id}`}
                        className={`py-4 px-4 text-center ${
                          hp.popular ? "bg-cyan-500/5 text-cyan-300" : ""
                        }`}
                      >
                        {hp.name} ({formatCurrencyINR(hp.price)}/yr)
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {rows.map((row) => {
                    const RowIcon = row.icon;
                    return (
                      <tr key={row.label}>
                        <td className="py-3.5 px-4 font-medium text-white flex items-center gap-2">
                          <RowIcon className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span>{row.label}</span>
                        </td>
                        {hostingPlans.map((hp, idx) => (
                          <td
                            key={`cell-${row.label}-${hp.id}`}
                            className={`py-3.5 px-4 text-center ${
                              hp.popular ? "bg-cyan-500/5 font-bold text-cyan-300" : ""
                            }`}
                          >
                            {row.getter(hp, idx)}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* Trust & Bank Credentials Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Official Punjab National Bank Settlement</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Transparent corporate billing directly into verified Punjab National Bank account (A/C: <span className="text-cyan-300 font-mono">9192000100012502</span>) or authorized UPI.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">99.9% Uptime & SLA Guarantee</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Monitored around the clock by automated uptime sentinels with automated failover and daily off-site cloud snapshots.
            </p>
          </div>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Direct WhatsApp Engineering Support</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Connect directly with Lead Architect Devsinh Vaghela and our engineering team at <span className="text-emerald-300 font-mono">+91 8488899089</span> for zero-wait escalations.
            </p>
          </div>
        </div>
      </div>

      {/* Frequently Asked Questions */}
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="text-center">
          <span className="text-cyan-400 font-semibold text-xs uppercase tracking-wider">
            Clear, Transparent Answers
          </span>
          <h3 className="text-2xl font-bold text-white mt-1">Frequently Asked Questions</h3>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 text-sm font-semibold text-white hover:text-cyan-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-cyan-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* PROFORMA INVOICE MODAL */}
      {modalOpen && selectedPackage && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0b132b] border border-cyan-500/30 rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    Request Proforma Invoice
                  </h3>
                  <p className="text-xs text-cyan-400 font-medium">
                    {selectedPackage.name} — {formatCurrencyINR(selectedPackage.price)} / {selectedPackage.billing_cycle}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formSubmitted ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-bold text-white">Proforma Request Logged!</h4>
                <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong className="text-white">{proformaData.name}</strong>. A formal Proforma Invoice is being prepared and dispatched to <strong className="text-cyan-300">{proformaData.email}</strong>.
                </p>

                {/* Bank Details Display */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-left text-xs space-y-1.5 font-mono">
                  <div className="text-[11px] text-cyan-400 font-bold uppercase tracking-wider font-sans mb-2 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5" />
                    Punjab National Bank Settlement Details:
                  </div>
                  <div className="text-slate-300">Bank: <span className="text-white">Punjab National Bank</span></div>
                  <div className="text-slate-300">A/C Name: <span className="text-white">VAGHELA DIPALI DHARMENDRASINH</span></div>
                  <div className="text-slate-300">A/C No: <span className="text-cyan-300 font-bold">9192000100012502</span></div>
                  <div className="text-slate-300">IFSC: <span className="text-cyan-300 font-bold">PUNB0919200</span></div>
                  <div className="text-slate-300">UPI ID: <span className="text-emerald-300">8488899089@upi</span></div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                  <a
                    href={getWhatsAppOrderUrl(selectedPackage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-600/20"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Confirm on WhatsApp (+91 8488899089)</span>
                  </a>
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleProformaSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={proformaData.name}
                      onChange={(e) => setProformaData({ ...proformaData, name: e.target.value })}
                      placeholder="e.g. Ramesh Patel"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Company / Entity</label>
                    <input
                      type="text"
                      value={proformaData.company}
                      onChange={(e) => setProformaData({ ...proformaData, company: e.target.value })}
                      placeholder="e.g. Patel Healthcare Ltd"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Business Email *</label>
                    <input
                      type="email"
                      required
                      value={proformaData.email}
                      onChange={(e) => setProformaData({ ...proformaData, email: e.target.value })}
                      placeholder="contact@company.com"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">WhatsApp / Phone *</label>
                    <input
                      type="text"
                      required
                      value={proformaData.phone}
                      onChange={(e) => setProformaData({ ...proformaData, phone: e.target.value })}
                      placeholder="+91 98250 12345"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Domain Name / Website URL</label>
                  <input
                    type="text"
                    value={proformaData.domain}
                    onChange={(e) => setProformaData({ ...proformaData, domain: e.target.value })}
                    placeholder="e.g. yourbrand.com (or 'Need new domain')"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Special Requirements (Optional)</label>
                  <textarea
                    rows={2}
                    value={proformaData.message}
                    onChange={(e) => setProformaData({ ...proformaData, message: e.target.value })}
                    placeholder="e.g. Migration from GoDaddy needed, GST invoice required"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                  >
                    {formSubmitting ? "Generating Proforma..." : "Generate Official Proforma Invoice"}
                    <ArrowRight className="w-3.5 h-3.5" />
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
