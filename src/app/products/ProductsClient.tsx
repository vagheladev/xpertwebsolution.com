"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Pill,
  Users,
  Briefcase,
  Boxes,
  Calculator,
  Utensils,
  Hotel,
  Dumbbell,
  ShoppingCart,
  BookOpen,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Layers,
} from "lucide-react";

export function ProductsClient() {
  const [activeCategory, setActiveCategory] = useState("all");

  const productsList = [
    {
      id: "school-erp",
      title: "School ERP & Campus Management",
      icon: GraduationCap,
      category: "education",
      color: "from-blue-600 to-indigo-600",
      shortDesc: "Complete academic administration, student fee management, automated attendance, examinations, and parent-teacher mobile apps.",
      features: ["Student & Staff Profiles", "Online Fee Collection & Invoicing", "Report Card & Marks Generation", "Bus & Transport GPS Tracking"],
      demoUrl: "/contact?subject=School%20ERP%20Demo",
    },
    {
      id: "pharmacy-management",
      title: "Pharmacy & Medical Store ERP",
      icon: Pill,
      category: "healthcare",
      color: "from-emerald-600 to-teal-600",
      shortDesc: "Batch tracking, expiry alert triggers, wholesale/retail billing with barcode scanner, and GST-ready compliance invoicing.",
      features: ["Batch & Expiry Date Alerts", "Fast Barcode Billing (Point of Sale)", "Medicine Substitute Finder", "Automated Supplier Purchase Orders"],
      demoUrl: "/contact?subject=Pharmacy%20ERP%20Demo",
    },
    {
      id: "crm",
      title: "Enterprise CRM Suite",
      icon: Users,
      category: "business",
      color: "from-violet-600 to-purple-600",
      shortDesc: "Omnichannel customer relationship pipeline, automated lead assignment, email tracking, and AI sales deal scoring.",
      features: ["Visual Sales Kanban Funnel", "WhatsApp & Email Integration", "Call Logging & Follow-up Calendar", "Revenue Forecasting Analytics"],
      demoUrl: "/contact?subject=CRM%20Demo",
    },
    {
      id: "hrms",
      title: "HRMS & Payroll Management",
      icon: Briefcase,
      category: "business",
      color: "from-indigo-600 to-blue-600",
      shortDesc: "Comprehensive employee records, biometric RFID attendance sync, automated PF/ESI/TDS tax deductions, and 1-click payslips.",
      features: ["Biometric Device Integration", "1-Click Direct Bank Payroll", "Employee Self-Service App", "Performance & Appraisal Tracking"],
      demoUrl: "/contact?subject=HRMS%20Demo",
    },
    {
      id: "inventory-pos",
      title: "Multi-Branch Inventory & Billing POS",
      icon: Boxes,
      category: "retail",
      color: "from-cyan-600 to-teal-600",
      shortDesc: "High-speed offline-first point of sale, central warehouse inventory sync, barcode printing, and profit/loss analytics.",
      features: ["Sub-Second Offline Billing", "Multi-Store Inventory Balancing", "Thermal Receipt & Barcode Print", "Vendor Ledger Reconciliation"],
      demoUrl: "/contact?subject=POS%20Demo",
    },
    {
      id: "accounting",
      title: "Financial Ledger & Accounting Suite",
      icon: Calculator,
      category: "finance",
      color: "from-emerald-600 to-green-600",
      shortDesc: "Double-entry general ledger, automated bank reconciliation, GST filing reports, and automated invoicing reminders.",
      features: ["Automated Bank Feed Sync", "Balance Sheet & Trial Balance", "GSTR-1, 2, 3B Tax Exports", "Multi-Currency Transactions"],
      demoUrl: "/contact?subject=Accounting%20Demo",
    },
    {
      id: "restaurant-pos",
      title: "Restaurant & Cloud Kitchen POS",
      icon: Utensils,
      category: "hospitality",
      color: "from-amber-600 to-orange-600",
      shortDesc: "Kitchen Display Systems (KDS), QR table ordering, dynamic table layout managers, and Swiggy/Zomato aggregator sync.",
      features: ["Kitchen Display System (KDS)", "QR Code Digital Table Menu", "Aggregator Webhook Sync", "Recipe Inventory Depletion"],
      demoUrl: "/contact?subject=Restaurant%20Demo",
    },
    {
      id: "hotel-management",
      title: "Hotel & Property Management System",
      icon: Hotel,
      category: "hospitality",
      color: "from-rose-600 to-pink-600",
      shortDesc: "Room reservations, front desk guest check-in/out, housekeeping telemetry, banquet booking, and channel manager sync.",
      features: ["Visual Room Availability Grid", "Channel Manager (OTA Sync)", "Housekeeping Mobile App", "Guest Folio & Mini-Bar Billing"],
      demoUrl: "/contact?subject=Hotel%20PMS%20Demo",
    },
    {
      id: "gym-fitness",
      title: "Gym & Fitness Club Operating System",
      icon: Dumbbell,
      category: "wellness",
      color: "from-blue-600 to-cyan-600",
      shortDesc: "Member subscription renewals, turnstile access control integration, trainer schedules, and WhatsApp workout logs.",
      features: ["Biometric Turnstile Access", "Automated Renewal Reminders", "Trainer Shift & Commission Logs", "Member Workout & Diet Portal"],
      demoUrl: "/contact?subject=Gym%20Software%20Demo",
    },
    {
      id: "ecommerce-platform",
      title: "Next-Gen Multi-Vendor Ecommerce",
      icon: ShoppingCart,
      category: "commerce",
      color: "from-fuchsia-600 to-pink-600",
      shortDesc: "High-performance headless online store with instant search, multi-vendor marketplace seller portal, and payment gateways.",
      features: ["Sub-Second Search & Filtering", "Vendor Commission Settlements", "Automated Shipping Courier Sync", "Coupon & Abandoned Cart Recovery"],
      demoUrl: "/contact?subject=Ecommerce%20Demo",
    },
    {
      id: "rajput-samaj-directory",
      title: "Rajput Samaj Business & Matrimonial Directory",
      icon: BookOpen,
      category: "community",
      color: "from-amber-600 to-red-600",
      shortDesc: "Dedicated community platform featuring verified family profiles, business directory listings, event updates, and native search.",
      features: ["Verified Family Tree & Profiles", "Business Classifieds Directory", "Community Event Bulletins", "Privacy-Protected Matrimonial Search"],
      demoUrl: "/contact?subject=Directory%20Demo",
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-100 pt-28 pb-20 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[750px] h-[450px] bg-blue-600/15 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[650px] h-[400px] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none" />

      {/* Hero */}
      <section className="relative overflow-hidden py-16 lg:py-20 border-b border-slate-800">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/25 text-blue-400 text-xs font-semibold uppercase tracking-wider backdrop-blur-sm">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Proprietary Software Products</span>
            </span>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-tight">
              Products engineered to scale{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-violet-500">
                every business workflow
              </span>.
            </h1>
            <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
              Explore our ready-to-deploy, customizable ERP, CRM, billing, and specialized vertical software platforms. Each product is engineered with modern databases, real-time analytics, and automated cloud sync.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <a
                href="#productList"
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-semibold shadow-xl shadow-blue-600/30 transition-all flex items-center gap-2"
              >
                <span>Explore All 11 Products</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/contact"
                className="px-8 py-4 rounded-xl bg-slate-900 border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white font-semibold transition-all"
              >
                Request Custom ERP Build
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section id="productList" className="py-16 max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Ready-to-Deploy Platforms</span>
            </div>
            <h2 className="text-3xl font-extrabold text-white mt-1">Our Product Catalog</h2>
            <p className="text-sm text-slate-400 mt-1">
              Select any software platform to view features or book an interactive walkthrough demo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsList.map((product) => {
            const IconComponent = product.icon;
            return (
              <div
                key={product.id}
                id={product.id}
                className="scroll-mt-28 p-7 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-blue-500/50 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10 flex flex-col justify-between group backdrop-blur-md"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${product.color} text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}
                    >
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
                      Enterprise Ready
                    </span>
                  </div>

                  <Link href={`/products/${product.id}`} className="block">
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                      {product.title}
                    </h3>
                  </Link>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mb-4">
                    {product.shortDesc}
                  </p>

                  <div className="space-y-1.5 mb-6">
                    {product.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                  <Link
                    href={`/products/${product.id}`}
                    className="text-xs font-semibold text-blue-400 hover:text-cyan-400 inline-flex items-center gap-1 transition-colors"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>

                  <Link
                    href={product.demoUrl}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all inline-flex items-center gap-1.5 shadow-md shadow-blue-500/20"
                  >
                    <span>Request Demo</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
