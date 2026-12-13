import { SEO_SERVICES, type SeoServiceItem } from "@/data/seo-services";

export interface CountrySeoProfile {
  prefix: "us" | "uk" | "ca" | "au" | "in";
  countryCode: string;
  countryName: string;
  hreflang: string;
  currency: string;
  timezoneOverlap: string;
  complianceFocus: string;
  regionalOverview: string;
  featuredServiceSlug: string;
}

export const COUNTRY_SEO_PROFILES: CountrySeoProfile[] = [
  {
    prefix: "us",
    countryCode: "US",
    countryName: "United States",
    hreflang: "en-US",
    currency: "USD",
    timezoneOverlap: "EST / PST overlapping engineering sprints & daily standups",
    complianceFocus: "SOC 2-aligned architecture, HIPAA-ready healthcare pipelines & CCPA data governance",
    regionalOverview:
      "Partner with Xpert Web Solution's US-aligned engineering pods for enterprise software development, autonomous Agentic AI swarms, and scalable Next.js cloud platforms built for North American compliance and high-throughput SaaS workloads.",
    featuredServiceSlug: "software-development",
  },
  {
    prefix: "uk",
    countryCode: "GB",
    countryName: "United Kingdom",
    hreflang: "en-GB",
    currency: "GBP",
    timezoneOverlap: "GMT / BST full morning-to-afternoon collaborative window",
    complianceFocus: "UK GDPR privacy-by-design, Cyber Essentials patterns & FCA-conscious fintech logging",
    regionalOverview:
      "Deliver high-speed Next.js web platforms, bespoke B2B portals, and AI workflow automation tailored for London and UK enterprises requiring strict UK GDPR data residency and accessible WCAG 2.1 AA engineering.",
    featuredServiceSlug: "web-development",
  },
  {
    prefix: "ca",
    countryCode: "CA",
    countryName: "Canada",
    hreflang: "en-CA",
    currency: "CAD",
    timezoneOverlap: "EST / MST / PST dedicated agile pod coverage",
    complianceFocus: "PIPEDA data protection, bilingual-ready UI architecture & enterprise SLA governance",
    regionalOverview:
      "Scale your Canadian product roadmap with dedicated full-stack developers, IT outsourcing pods, and private RAG AI assistants engineered with PIPEDA-compliant cloud controls and predictable milestone delivery.",
    featuredServiceSlug: "it-outsourcing",
  },
  {
    prefix: "au",
    countryCode: "AU",
    countryName: "Australia",
    hreflang: "en-AU",
    currency: "AUD",
    timezoneOverlap: "AEST / AWST near-real-time APAC engineering overlap",
    complianceFocus: "Australian Privacy Principles (APPs), PCI-conscious billing & zero-downtime cloud deploys",
    regionalOverview:
      "Accelerate digital transformation across Sydney, Melbourne, and Brisbane with cross-platform mobile app development, custom ERP systems, and real-time analytics platforms built for Australian businesses.",
    featuredServiceSlug: "mobile-app-development",
  },
  {
    prefix: "in",
    countryCode: "IN",
    countryName: "India",
    hreflang: "en-IN",
    currency: "INR",
    timezoneOverlap: "IST (Vadodara HQ) direct same-timezone engineering & on-site workshops",
    complianceFocus: "GST-compliant ERP billing, Schedule H1 pharmacy compliance & DPDP Act data readiness",
    regionalOverview:
      "Headquartered in Vadodara, Gujarat, Xpert Web Solution delivers custom PHP/Laravel & Next.js platforms, GST-ready Pharmacy & Enterprise ERPs, and AI automation for fast-growing Indian enterprises.",
    featuredServiceSlug: "php-development",
  },
];

export interface CountryServiceAlias {
  slug: string;
  title: string;
  baseServiceSlug: string;
  summary: string;
  keywords: string[];
}

export const COUNTRY_SERVICE_ALIASES: CountryServiceAlias[] = [
  {
    slug: "software-development",
    title: "Custom Software Development",
    baseServiceSlug: "custom-software",
    summary: "End-to-end enterprise software engineering, microservices, cloud APIs, and legacy modernization.",
    keywords: ["software development company", "custom software development", "enterprise software engineering"],
  },
  {
    slug: "web-development",
    title: "Web Application Development",
    baseServiceSlug: "web-development",
    summary: "High-speed React, Next.js, and full-stack web platforms engineered for Core Web Vitals and SEO.",
    keywords: ["web development company", "next.js web development", "enterprise web application"],
  },
  {
    slug: "it-outsourcing",
    title: "IT Outsourcing & Dedicated Engineering Pods",
    baseServiceSlug: "dedicated-developers",
    summary: "Senior full-stack, AI, and DevOps engineering pods integrated directly into your sprint cadence.",
    keywords: ["it outsourcing", "dedicated software developers", "hire remote engineering team"],
  },
  {
    slug: "mobile-app-development",
    title: "Mobile App Development (iOS, Android & Cross-Platform)",
    baseServiceSlug: "custom-software",
    summary: "Native-grade React Native and Flutter mobile apps backed by secure cloud APIs and offline sync.",
    keywords: ["mobile app development", "enterprise mobile apps", "cross-platform app engineering"],
  },
  {
    slug: "php-development",
    title: "PHP, Laravel & Enterprise Backend Development",
    baseServiceSlug: "erp-development",
    summary: "Robust PHP/Laravel APIs, ERP portals, MySQL optimization, and scalable SaaS backend modernization.",
    keywords: ["php development company", "laravel development services", "custom php software"],
  },
];

export function resolveCountryAndService(
  countryPrefix: string,
  serviceSlug: string
): { country: CountrySeoProfile; service: SeoServiceItem; localizedTitle: string; localizedSummary: string } | null {
  const country = COUNTRY_SEO_PROFILES.find((c) => c.prefix === countryPrefix.toLowerCase());
  if (!country) return null;

  const alias = COUNTRY_SERVICE_ALIASES.find((a) => a.slug === serviceSlug.toLowerCase());
  if (alias) {
    const base = SEO_SERVICES.find((s) => s.slug === alias.baseServiceSlug) || SEO_SERVICES[0];
    return {
      country,
      service: base,
      localizedTitle: `${alias.title} in ${country.countryName}`,
      localizedSummary: alias.summary,
    };
  }

  const directService = SEO_SERVICES.find((s) => s.slug === serviceSlug.toLowerCase());
  if (directService) {
    return {
      country,
      service: directService,
      localizedTitle: `${directService.title} in ${country.countryName}`,
      localizedSummary: directService.metaDescription,
    };
  }

  return null;
}
