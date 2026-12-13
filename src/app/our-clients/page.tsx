"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  TrendingUp,
  Headphones,
  ArrowRight,
  Globe,
  Sparkles,
} from "lucide-react";

export default function OurClientsPage() {
  const clientProjects = [
    {
      title: "Enterprise Client Portal",
      category: "Operations & HR",
      description: "Delivered a secure, multi-tenant portal for employee self-service, real-time analytics dashboards, and role-based permissions.",
      image: "/images/client-5.png",
      tag: "Enterprise SaaS",
    },
    {
      title: "Ecommerce Digital Makeover",
      category: "Retail & Commerce",
      description: "Revamped high-traffic shopping platform with faster checkout, mobile-first responsiveness, and automated inventory sync.",
      image: "/images/client-6.png",
      tag: "E-Commerce",
    },
    {
      title: "Managed Cloud & DevOps Infrastructure",
      category: "Cloud Engineering",
      description: "Ongoing cloud operations, Kubernetes deployment, 99.9% uptime SLA monitoring, and microservices scaling for global operations.",
      image: "/images/client-logos.png",
      tag: "Cloud & DevOps",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 pt-8 pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-4 shadow-sm">
                <Globe className="w-3.5 h-3.5 text-rose-600" />
                <span>Our Global Clients</span>
              </span>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-6 leading-tight">
                Trusted by global brands for{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-amber-600 to-orange-600">
                  digital transformation
                </span>.
              </h1>
              <p className="text-slate-600 text-base sm:text-lg mb-6 leading-relaxed">
                From fast-scaling startups to international enterprise organizations, Xpert Web Solution delivers polished web, mobile, and cloud software with on-time milestones, rock-solid security, and dedicated ongoing support.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/contact"
                  className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-lg shadow-rose-500/20 transition-all flex items-center gap-2"
                >
                  <span>Start Your Project</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/projects"
                  className="px-6 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-semibold shadow-sm transition-all"
                >
                  View Case Studies
                </Link>
              </div>
            </div>

            {/* Visual Collage from reference site */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white">
                  <img
                    src="/images/client-1.jpg"
                    alt="Client Project 1"
                    className="w-full h-44 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white">
                  <img
                    src="/images/client-3.jpg"
                    alt="Client Project 2"
                    className="w-full h-44 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white">
                  <img
                    src="/images/client-4.jpg"
                    alt="Client Project 3"
                    className="w-full h-44 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-white">
                  <img
                    src="/images/client-2.png"
                    alt="Client Project 4"
                    className="w-full h-44 object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-5">
              <TrendingUp className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Revenue Growth</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Modern digital architectures and high-conversion software solutions that directly increase operational efficiency and average order value.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Secure Platforms</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Enterprise-grade infrastructure with automated 2FA, data encryption at rest and in transit, and active uptime monitoring.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
              <Headphones className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">24/7 Dedicated Support</h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Offshore engineering squads, proactive server health audits, and direct engineer communication across time zones.
            </p>
          </div>
        </div>
      </section>

      {/* Case Showcase */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span>Delivered Results</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Client Success Stories</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            A few of the high-impact software products we have engineered and supported worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {clientProjects.map((item, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-lg hover:border-rose-400 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="h-52 overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-rose-700 font-bold bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200 inline-block mb-3">
                    {item.tag}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-rose-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>

              <div className="p-6 pt-0 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>Verified Client Project</span>
                <Link href="/contact" className="text-rose-600 hover:text-rose-700 font-bold inline-flex items-center gap-1">
                  <span>Enquire</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
