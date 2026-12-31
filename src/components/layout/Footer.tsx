"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  Mail,
  ArrowUp,
  Sparkles,
  ArrowRight,
  MapPin,
  ShieldCheck,
  Globe,
  Bot,
  Brain,
  MessageSquare,
  Linkedin,
  Twitter,
  Github,
  Instagram,
  Facebook,
  Youtube,
  Layers,
  Cpu,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  const [footerInfo, setFooterInfo] = React.useState({
    phone: SITE_CONFIG.phone,
    phoneRaw: SITE_CONFIG.phoneRaw,
    email: SITE_CONFIG.email,
    location: SITE_CONFIG.address,
    whatsappUrl: SITE_CONFIG.whatsappUrl,
    facebook: SITE_CONFIG.socials.facebook,
    instagram: SITE_CONFIG.socials.instagram,
    linkedin: SITE_CONFIG.socials.linkedin,
    twitter: SITE_CONFIG.socials.twitter,
    youtube: SITE_CONFIG.socials.youtube,
    github: SITE_CONFIG.socials.github,
  });

  React.useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.settings) {
          const s = data.settings;
          let firstExtraMobile = "";
          if (s.extra_mobile_contacts) {
            try {
              const parsed = JSON.parse(s.extra_mobile_contacts);
              if (Array.isArray(parsed) && parsed[0]?.mobile) {
                firstExtraMobile = String(parsed[0].mobile);
              }
            } catch {}
          }
          const phoneVal = firstExtraMobile || s.company_phone || SITE_CONFIG.phone;
          const rawWa = s.company_whatsapp || s.social_whatsapp || phoneVal;
          const cleanWa = rawWa.startsWith("http")
            ? rawWa
            : `https://wa.me/${rawWa.replace(/[^\d]/g, "")}?text=Hello%20Xpert%20Web%20Solution%20Support`;

          setFooterInfo((prev) => ({
            phone: phoneVal,
            phoneRaw: phoneVal.replace(/[^\d+]/g, "") || prev.phoneRaw,
            email: s.company_email || prev.email,
            location: s.company_address || s.company_location || prev.location,
            whatsappUrl: cleanWa,
            facebook: s.social_facebook || prev.facebook,
            instagram: s.social_instagram || prev.instagram,
            linkedin: s.social_linkedin || prev.linkedin,
            twitter: s.social_twitter || prev.twitter,
            youtube: s.social_youtube || prev.youtube,
            github: s.social_github || prev.github,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const servicesList = [
    { name: "Agentic AI Development", href: "/ai-solutions/autonomous-ai-agents" },
    { name: "Artificial Intelligence Solutions", href: "/ai-solutions/enterprise-rag-applications" },
    { name: "AI Business Automation", href: "/ai-solutions/intelligent-workflow-automation" },
    { name: "Custom Software Development", href: "/services#custom-software" },
    { name: "Web Application Development", href: "/services#web-development" },
    { name: "Mobile Application Development", href: "/services#mobile-development" },
    { name: "ERP & CRM Development", href: "/services#erp-crm" },
    { name: "Cloud & DevOps Services", href: "/services#cloud-devops" },
    { name: "API Integration", href: "/services#api-integration" },
    { name: "Website Maintenance & Support", href: "/services#maintenance-support" },
  ];

  const quickLinks = [
    { name: t.nav.home, href: "/" },
    { name: t.nav.about, href: "/about" },
    { name: "Our Team", href: "/our-team" },
    { name: "Hire Us", href: "/hire" },
    { name: t.nav.services, href: "/services" },
    { name: t.nav.aiSolutions, href: "/ai-solutions" },
    { name: t.nav.products, href: "/products" },
    { name: t.nav.portfolio, href: "/projects" },
    { name: t.nav.insights, href: "/insights" },
    { name: "Careers", href: "/career" },
    { name: t.nav.contact, href: "/contact" },
  ];

  const aiPillars = [
    { name: "Autonomous AI Agents", href: "/ai-solutions/autonomous-ai-agents" },
    { name: "Multi-Agent Systems", href: "/ai-solutions/multi-agent-systems" },
    { name: "AI Business Assistants", href: "/ai-solutions/ai-business-assistants" },
    { name: "Context-Aware AI Chatbots", href: "/ai-solutions/context-aware-ai-chatbots" },
    { name: "Enterprise RAG Applications", href: "/ai-solutions/enterprise-rag-applications" },
    { name: "AI Document Processing", href: "/ai-solutions/ai-document-processing" },
    { name: "Intelligent Workflows", href: "/ai-solutions/intelligent-workflow-automation" },
    { name: "Custom AI & LLM APIs", href: "/ai-solutions/custom-ai-llm-integrations" },
  ];

  return (
    <footer className="w-full bg-[#050814]/80 backdrop-blur-md text-slate-400 relative overflow-hidden border-t border-slate-800 z-10">
      {/* Decorative ambient background */}
      <div className="absolute top-0 right-1/4 w-[700px] h-[350px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[500px] h-[300px] bg-violet-600/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Main Footer Body */}
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          
          {/* Column 1: Brand & Positioning (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <Link href="/" className="inline-block group">
              <div className="flex items-center gap-3.5">
                <div className="relative w-14 h-12 rounded-xl overflow-hidden bg-white border border-slate-200/80 p-1.5 flex items-center justify-center shadow-lg transition-transform group-hover:scale-105">
                  <Image
                    src="/logo-xpertwebsolution.png"
                    alt="Xpert Web Solution"
                    width={48}
                    height={40}
                    className="object-contain w-full h-full"
                  />
                </div>
                <div>
                  <div className="text-xl font-extrabold text-white tracking-tight leading-none">
                    Xpert Web Solution
                  </div>
                  <div className="text-[11px] font-semibold tracking-wider text-cyan-400 mt-1">
                    Smart Web &amp; AI Innovation
                  </div>
                </div>
              </div>
            </Link>

            <p className="text-slate-300 text-sm leading-relaxed max-w-sm">
              We help businesses transform their ideas into intelligent digital products through AI development, Agentic AI, custom software engineering, and business automation.
            </p>

            {/* Direct Contact Pills */}
            <div className="space-y-2.5 pt-2">
              <a
                href={`tel:${footerInfo.phoneRaw}`}
                className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors group"
              >
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-blue-400 group-hover:border-blue-500/50">
                  <Phone className="w-4 h-4" />
                </div>
                <span>{footerInfo.phone}</span>
              </a>

              <a
                href={`mailto:${footerInfo.email}`}
                className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 hover:text-white transition-colors group"
              >
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 group-hover:border-cyan-500/50">
                  <Mail className="w-4 h-4" />
                </div>
                <span>{footerInfo.email}</span>
              </a>

              <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300">
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-violet-400">
                  <MapPin className="w-4 h-4" />
                </div>
                <span>{footerInfo.location}</span>
              </div>
            </div>

            {/* Social Media Links */}
            <div className="pt-2 flex items-center gap-2">
              {footerInfo.linkedin && (
                <a
                  href={footerInfo.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {footerInfo.twitter && (
                <a
                  href={footerInfo.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                  aria-label="Twitter"
                >
                  <Twitter className="w-4 h-4" />
                </a>
              )}
              {footerInfo.github && (
                <a
                  href={footerInfo.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="w-4 h-4" />
                </a>
              )}
              {footerInfo.facebook && (
                <a
                  href={footerInfo.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {footerInfo.instagram && (
                <a
                  href={footerInfo.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                  aria-label="Instagram"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Column 2: 10 Core Services (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-400" />
              <span>{t.footer.ourServices}</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {servicesList.map((svc, idx) => (
                <li key={idx}>
                  <Link
                    href={svc.href}
                    className="hover:text-blue-400 transition-colors block py-0.5"
                  >
                    {svc.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: AI Solutions Pillars (3 cols) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <Brain className="w-4 h-4 text-violet-400" />
              <span>{t.footer.aiEnterprise}</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {aiPillars.map((pillar, idx) => (
                <li key={idx}>
                  <Link
                    href={pillar.href}
                    className="hover:text-cyan-400 transition-colors block py-0.5"
                  >
                    {pillar.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Quick Navigation & Live Action (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-bold text-white tracking-wider uppercase flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" />
              <span>{t.footer.quickLinks}</span>
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              {quickLinks.map((ql, idx) => (
                <li key={idx}>
                  <Link
                    href={ql.href}
                    className="hover:text-white transition-colors block py-0.5"
                  >
                    {ql.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-4">
              <a
                href={footerInfo.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-lg transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Instant</span>
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Legal / Copyright Bar */}
      <div className="border-t border-slate-800 bg-[#070c1e]/90 relative z-10">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div>
              &copy; {currentYear} XPERT WEB SOLUTION. {t.footer.rights}
            </div>

            <div className="flex items-center gap-6">
              <Link href="/privacy" className="hover:text-white transition-colors">
                {t.footer.privacy}
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                {t.footer.terms}
              </Link>
              <Link href="/daily-planner" className="text-xs opacity-60 hover:opacity-100 transition-opacity">
                Daily Planner
              </Link>
              <button
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-blue-500 text-slate-400 hover:text-white transition-colors"
                aria-label="Back to top"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span className="text-[11px] font-mono">TOP</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
