import React from "react";
import type { Metadata } from "next";
import { queryDb } from "@/lib/db";
import { getServicePackages, getBillingSettings } from "@/lib/revenue-db";
import { ServicePackage, BillingSettings } from "@/types/revenue";
import { PricingClientView } from "@/components/pricing/PricingClientView";
import { Server, ShieldCheck, Sparkles, CheckCircle2, Clock, Landmark, Users } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: {
    absolute: "Hosting, AI & AMC Pricing Plans | Xpert Web Solution",
  },
  description:
    "Transparent annual NVMe web hosting plans from ₹12,999/yr, Agentic AI packages, and 24/7 DevOps AMC with instant Proforma Invoices from XWS.",
  alternates: {
    canonical: "https://www.xpertwebsolution.com/pricing",
  },
  openGraph: {
    title: "Transparent Web Hosting, AI & AMC Pricing | Xpert Web Solution",
    description:
      "Enterprise NVMe web hosting, 99.9% uptime SLA, automated backups, and fixed-scope AI engineering solutions with instant Proforma Invoice generation.",
    url: "https://www.xpertwebsolution.com/pricing",
    siteName: "Xpert Web Solution",
    images: [
      {
        url: "https://www.xpertwebsolution.com/images/hero-share.png",
        width: 1200,
        height: 630,
        alt: "Xpert Web Solution Pricing & Packages",
      },
    ],
    type: "website",
  },
};

export const dynamic = "force-dynamic"; // always reflect live admin edits to hosting plans & packages

export default async function PricingPage() {
  let packages: ServicePackage[] = [];
  let settings: BillingSettings | null = null;

  try {
    const [hostingRows, servicePkgs, fetchedSettings] = await Promise.all([
      queryDb(`SELECT * FROM hosting_plans WHERE is_active = 1 ORDER BY display_order ASC, id ASC`),
      getServicePackages(true),
      getBillingSettings(),
    ]);

    settings = fetchedSettings;

    // Map live backend hosting_plans directly to pricing cards so Admin edits/adds/deletes reflect immediately
    const mappedHosting: ServicePackage[] = (hostingRows || []).map((row: any) => {
      let features: string[] = [];
      if (row.features) {
        try {
          features = typeof row.features === "string" ? JSON.parse(row.features) : row.features;
        } catch {
          features = [String(row.features)];
        }
      }
      return {
        id: Number(row.id),
        package_id: String(row.plan_id || `hosting-${row.id}`),
        name: row.name,
        category: "hosting",
        tagline: row.tagline || "",
        price: Number(row.price_annual || 0),
        original_price: row.original_price_annual ? Number(row.original_price_annual) : null,
        currency: "INR",
        billing_cycle: "annual" as const,
        badge: row.badge || "Hosting",
        popular: Boolean(row.popular),
        features: Array.isArray(features) ? features : [],
        specifications: {
          storage: row.storage || "NVMe High-Speed SSD",
          bandwidth: row.bandwidth || "Unmetered Gigabit",
          email_accounts: row.email_accounts || "Business Emails",
          databases: row.databases_count || "MySQL Databases",
          ssl: row.ssl_certificate || row.ssl_cdn_feature || "Free SSL & CDN",
          backup: row.backup_frequency || "Automated Cloud Backups",
          uptime: row.uptime_sla || "99.95% Uptime SLA",
          support: row.support_level || "Priority Technical Support",
          domain_inclusion: row.domain_inclusion || "Domain Available",
        },
        display_order: Number(row.display_order || 1),
        is_active: true,
      };
    });

    const nonHosting = (servicePkgs || []).filter((p) => p.category !== "hosting");
    packages = [...mappedHosting, ...nonHosting];
  } catch (err) {
    console.error("Error loading pricing page data from database:", err);
  }

  // Fallback defaults if database is momentarily unreachable
  if (!packages || packages.length === 0) {
    packages = [
      {
        id: 1,
        package_id: "hosting-basic",
        name: "Basic Hosting Plan",
        category: "hosting",
        tagline: "Ideal for starter business websites and portfolio showcases requiring dependable speed.",
        price: 12999,
        original_price: 15999,
        currency: "INR",
        billing_cycle: "annual" as const,
        badge: "Starter",
        popular: false,
        features: [
          "20 GB NVMe High-Speed SSD Storage",
          "Unlimited Monthly Bandwidth",
          "5 Professional Business Email Accounts",
          "Free Auto-Renewing SSL Certificate",
          "Weekly Automated Off-Site Backups",
          "99.9% Uptime Guarantee SLA",
          "Direct WhatsApp Support (+91 8488899089)",
        ],
        specifications: {},
        display_order: 1,
        is_active: true,
      },
      {
        id: 2,
        package_id: "hosting-standard",
        name: "Standard Hosting Plan",
        category: "hosting",
        tagline: "Engineered for growing SMEs, commercial portals, and high-traffic corporate platforms.",
        price: 14999,
        original_price: 18999,
        currency: "INR",
        billing_cycle: "annual" as const,
        badge: "Most Popular",
        popular: true,
        features: [
          "50 GB NVMe Ultra-Fast SSD Storage",
          "LiteSpeed Web Server with LSCache Integration",
          "15 Professional Business Email Accounts",
          "Free Wildcard SSL & HTTP/3 Protocol",
          "Daily Automated Cloud Backups (30-day retention)",
          "Staging Environment for 1-Click Testing",
          "99.95% High-Availability Uptime SLA",
          "Priority WhatsApp & Remote Technical Support",
        ],
        specifications: {},
        display_order: 2,
        is_active: true,
      },
      {
        id: 3,
        package_id: "hosting-premium",
        name: "Premium Hosting + Database Plan",
        category: "hosting",
        tagline: "Enterprise-grade hosting with dedicated managed MySQL/PostgreSQL instances for heavy workloads.",
        price: 19999,
        original_price: 24999,
        currency: "INR",
        billing_cycle: "annual" as const,
        badge: "Enterprise Performance",
        popular: false,
        features: [
          "100 GB NVMe Enterprise Storage",
          "Dedicated Managed MySQL / PostgreSQL Instance",
          "Unlimited Business Email Inboxes",
          "Cloudflare Enterprise Edge CDN & WAF Protection",
          "Hourly Automated Backups with Instant Rollback",
          "AI-Powered Automated Malware & DDoS Shield",
          "99.99% Mission-Critical SLA",
          "Direct Dedicated Technical Lead Access",
        ],
        specifications: {},
        display_order: 3,
        is_active: true,
      },
    ];
  }

  // Schema markup
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Enterprise Web Hosting & AI Software Services",
    description:
      "Fixed-scope NVMe web hosting, 24/7 DevOps maintenance, and custom Agentic AI packages by Xpert Web Solution.",
    brand: {
      "@type": "Brand",
      name: "Xpert Web Solution",
    },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: "12999",
      highPrice: "49999",
      offerCount: packages.length,
    },
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 pt-28 pb-24 selection:bg-cyan-500 selection:text-slate-950">
      {/* JSON-LD Script */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Transparent, Enterprise-Grade Pricing</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight">
            High-Speed Cloud Hosting & Productized AI Solutions
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Zero hidden fees. High-performance NVMe storage, 99.9% uptime SLA, official Punjab National Bank settlement, and direct WhatsApp engineering support.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              100% NVMe SSD Infrastructure
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Instant Proforma Invoice (PI)
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              18% GST Input Credit Applicable
            </span>
          </div>
        </div>

        {/* Pricing Interactive Grid & Comparison */}
        <PricingClientView
          initialPackages={packages}
          billingSettings={settings}
        />

        {/* Bottom CTA Card */}
        <div className="relative rounded-3xl bg-gradient-to-r from-blue-900/60 via-indigo-900/40 to-slate-900 border border-cyan-500/30 p-8 sm:p-12 overflow-hidden shadow-2xl">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div className="space-y-2 max-w-xl">
              <span className="text-cyan-400 text-xs font-bold uppercase tracking-wider">
                Need a Custom Solution Architecture?
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Require Dedicated Kubernetes Clusters or Bespoke AI Workflows?
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Use our interactive AI Project Scope Estimator to calculate custom architecture layers, timelines, and ballpark investment in under 2 minutes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/get-a-quote"
                className="px-6 py-3.5 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all text-center"
              >
                Launch AI Scope Estimator
              </Link>
              <a
                href="https://wa.me/918488899089?text=Hello%20Devsinh%20Vaghela,%20I%20need%20a%20custom%20architecture%20consultation"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-xl font-semibold text-xs bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 transition-all text-center"
              >
                Chat on WhatsApp (+91 8488899089)
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
