import type {
  CountryComparisonEntry,
  SiteMenuItem,
  SiteSubMenuItem,
} from "@/types/navigation";
import { AI_SOLUTIONS_PAGES } from "@/data/ai-solutions";

export function buildDefaultCountryComparison(
  topic: string,
  primaryKeyword: string
): CountryComparisonEntry[] {
  const cleanTopic = topic.trim();
  const baseKw = primaryKeyword.trim().toLowerCase();
  return [
    {
      countryCode: "US",
      countryName: "United States",
      flag: "🇺🇸",
      topKeywords: [`${baseKw} usa`, `enterprise ${baseKw}`, `${baseKw} company usa`],
      searchIntentScore: 92,
      competitionLevel: "High",
      recommendedHeadline: `Enterprise ${cleanTopic} for High-Growth US Teams`,
      recommendedCta: "Book US Architecture Call",
      smoChannelFocus: "LinkedIn Executive Briefs & X/Twitter Tech Threads",
      localizationNotes: "Highlight SOC 2 readiness, HIPAA/CCPA security, and EST/PST sprint overlap.",
    },
    {
      countryCode: "UK",
      countryName: "United Kingdom",
      flag: "🇬🇧",
      topKeywords: [`${baseKw} uk`, `${baseKw} london`, `uk gdpr ${baseKw}`],
      searchIntentScore: 86,
      competitionLevel: "Medium",
      recommendedHeadline: `UK GDPR-Aligned ${cleanTopic} Built for Reliability`,
      recommendedCta: "Request UK Scoping Review",
      smoChannelFocus: "LinkedIn B2B Case Studies & Technical Articles",
      localizationNotes: "Emphasize UK GDPR data residency, WCAG accessibility, and GMT overlap.",
    },
    {
      countryCode: "CA",
      countryName: "Canada",
      flag: "🇨🇦",
      topKeywords: [`${baseKw} canada`, `b2b ${baseKw} toronto`, `pipeda ${baseKw}`],
      searchIntentScore: 82,
      competitionLevel: "Medium",
      recommendedHeadline: `Scalable ${cleanTopic} for Canadian Enterprises`,
      recommendedCta: "Schedule Canada Discovery",
      smoChannelFocus: "LinkedIn & Bilingual Product Demos",
      localizationNotes: "Focus on PIPEDA compliance, predictable sprint velocity, and CAD-friendly pricing.",
    },
    {
      countryCode: "AU",
      countryName: "Australia",
      flag: "🇦🇺",
      topKeywords: [`${baseKw} australia`, `${baseKw} sydney melbourne`, `custom ${baseKw} au`],
      searchIntentScore: 80,
      competitionLevel: "Low",
      recommendedHeadline: `High-Velocity ${cleanTopic} Across Australia & APAC`,
      recommendedCta: "Explore AU Engineering Pod",
      smoChannelFocus: "LinkedIn & YouTube Short Technical Walkthroughs",
      localizationNotes: "Align with Australian Privacy Principles (APPs) and APAC overlap windows.",
    },
    {
      countryCode: "IN",
      countryName: "India",
      flag: "🇮🇳",
      topKeywords: [`${baseKw} india`, `best ${baseKw} vadodara`, `${baseKw} services india`],
      searchIntentScore: 95,
      competitionLevel: "Medium",
      recommendedHeadline: `Production-Grade ${cleanTopic} Engineered in India`,
      recommendedCta: "Chat on WhatsApp Now",
      smoChannelFocus: "WhatsApp Direct, LinkedIn & Instagram Reels",
      localizationNotes: "Feature IST direct HQ support, GST/DPDP readiness, and rapid ROI benchmarks.",
    },
  ];
}

function makeSubMenu(params: {
  id: string;
  label: string;
  url: string;
  icon: string;
  desc: string;
  accent?: "sky" | "emerald" | "violet";
  sortOrder: number;
  keywords: string[];
  aiContent?: string;
  suggestions?: string[];
  seoTitle?: string;
  seoDescription?: string;
}): SiteSubMenuItem {
  const focusKw = params.keywords[0] || params.label;
  return {
    id: params.id,
    label: params.label,
    url: params.url,
    icon: params.icon,
    desc: params.desc,
    accent: params.accent || "sky",
    isVisible: true,
    sortOrder: params.sortOrder,
    seoTitle: params.seoTitle || `${params.label} | XPERT WEB SOLUTION`,
    seoDescription:
      params.seoDescription ||
      `${params.desc}. Enterprise-grade ${params.label.toLowerCase()} services engineered for security, speed, and measurable ROI.`,
    aiContent:
      params.aiContent ||
      `Explore XPERT WEB SOLUTION's ${params.label} practice: ${params.desc}. Built with deterministic engineering, scalable cloud infrastructure, and end-to-end compliance.`,
    keywords: params.keywords,
    suggestions: params.suggestions || [
      `Add schema.org Service & FAQPage markup targeting "${focusKw}"`,
      `Include 2+ internal links from ${params.label} to /get-a-quote and /contact`,
      `Publish country-specific LinkedIn & X/Twitter SMO cards for US, UK, and India`,
    ],
    countryComparison: buildDefaultCountryComparison(params.label, focusKw),
    aiUpdatedAt: "2026-12-04T09:00:00.000Z",
  };
}

export const DEFAULT_NAV_MENUS: SiteMenuItem[] = [
  {
    id: "home",
    label: "Home",
    translationKey: "home",
    url: "/",
    icon: "Globe",
    badge: null,
    variant: "default",
    isVisible: true,
    sortOrder: 1,
    seoTitle: "XPERT WEB SOLUTION | Enterprise AI, Agentic Systems & Software Engineering",
    seoDescription:
      "Global software development and Agentic AI engineering company delivering custom ERPs, multi-agent AI swarms, and cloud applications.",
    aiContent:
      "Flagship landing hub positioning XPERT WEB SOLUTION as an engineering-first partner for Agentic AI, enterprise ERPs, and global software delivery.",
    keywords: ["Enterprise AI Development", "Custom Software Engineering", "Agentic AI Company", "Xpert Web Solution"],
    suggestions: [
      "Keep hero LCP image/text under 1.2s and surface clear primary CTAs above the fold",
      "Cross-link top 8 AI Solutions and 10 Core Services directly from homepage sections",
      "Sync OpenGraph image and Organization JSON-LD schema with SMO channels",
    ],
    countryComparison: buildDefaultCountryComparison("Enterprise AI & Software Engineering", "Enterprise AI Development"),
    submenus: [],
  },
  {
    id: "about",
    label: "About Us",
    translationKey: "about",
    url: "/about",
    icon: "Target",
    badge: null,
    variant: "default",
    dropdownHeader: "Company & Culture",
    isVisible: true,
    sortOrder: 2,
    seoTitle: "About XPERT WEB SOLUTION | Engineering Leadership & Global Delivery",
    seoDescription:
      "Learn about XPERT WEB SOLUTION's engineering ethos, 150+ global client deliveries, and software & AI career opportunities.",
    aiContent:
      "Showcases our engineering DNA, transparent agile delivery model, verified global client reviews, and open engineering roles.",
    keywords: ["About Xpert Web Solution", "Offshore Software Engineering Partner", "IT Company Vadodara"],
    suggestions: [
      "Highlight 150+ global deliveries and NDA/IP ownership guarantees",
      "Interlink Company Overview with Our Clients & Careers for lower bounce rate",
    ],
    countryComparison: buildDefaultCountryComparison("Software Engineering Partner", "Offshore Software Engineering"),
    submenus: [
      makeSubMenu({
        id: "about-overview",
        label: "Company Overview",
        url: "/about",
        icon: "Target",
        desc: "Our engineering ethos, mission & legacy",
        accent: "sky",
        sortOrder: 1,
        keywords: ["Software Development Company Overview", "Xpert Web Solution Mission", "Enterprise Engineering Partner"],
      }),
      makeSubMenu({
        id: "about-clients",
        label: "Our Clients & Reviews",
        url: "/our-clients",
        icon: "Users",
        desc: "Trusted by 150+ organizations globally",
        accent: "emerald",
        sortOrder: 2,
        keywords: ["Xpert Web Solution Reviews", "Enterprise Software Clients", "Global IT Case Studies"],
      }),
      makeSubMenu({
        id: "about-team",
        label: "Our Team",
        url: "/our-team",
        icon: "Users",
        desc: "Meet our top-rated AI & full-stack engineers",
        accent: "sky",
        sortOrder: 3,
        keywords: ["Xpert Web Solution Team", "Senior AI Engineers India", "Full-Stack Architects"],
      }),
      makeSubMenu({
        id: "about-career",
        label: "Careers & Hiring",
        url: "/career",
        icon: "Briefcase",
        desc: "Join our software & AI engineering team",
        accent: "violet",
        sortOrder: 4,
        keywords: ["Software Engineer Jobs Vadodara", "AI Developer Careers India", "Next.js Hiring"],
      }),
    ],
  },
  {
    id: "services",
    label: "Services",
    translationKey: "services",
    url: "/services",
    icon: "Code2",
    badge: null,
    variant: "default",
    dropdownHeader: "End-to-End Enterprise Services",
    dropdownViewAllLabel: "Explore Overview",
    isVisible: true,
    sortOrder: 3,
    seoTitle: "Enterprise Software & AI Development Services | XPERT WEB SOLUTION",
    seoDescription:
      "Full-lifecycle Agentic AI, custom software, Next.js web applications, mobile apps, ERP/CRM, Cloud DevOps, and API integration services.",
    aiContent:
      "10 end-to-end engineering practices tailored for high-growth startups and established enterprises seeking dependable execution.",
    keywords: ["Custom Software Development Services", "Enterprise Web & Mobile Apps", "ERP CRM Development"],
    suggestions: [
      "Ensure each service card links to its dedicated /services/[slug] SEO landing page",
      "Cross-link AI services to /ai-solutions/[slug] for topical authority",
    ],
    countryComparison: buildDefaultCountryComparison("Software Development Services", "Custom Software Development"),
    submenus: [
      makeSubMenu({ id: "svc-agentic-ai", label: "Agentic AI Development", url: "/services/agentic-ai", icon: "Bot", desc: "Autonomous goal-seeking agents & swarms", sortOrder: 1, keywords: ["Agentic AI Development", "Autonomous Agents", "LangGraph Services"] }),
      makeSubMenu({ id: "svc-ai-solutions", label: "Artificial Intelligence Solutions", url: "/ai-solutions", icon: "Cpu", desc: "Custom LLMs, vision & predictive models", sortOrder: 2, keywords: ["Artificial Intelligence Solutions", "Enterprise AI Engineering", "Custom LLM Models"] }),
      makeSubMenu({ id: "svc-ai-automation", label: "AI Business Automation", url: "/ai-solutions/intelligent-workflow-automation", icon: "Workflow", desc: "Automated enterprise workflows & recovery", sortOrder: 3, keywords: ["AI Business Automation", "Workflow Orchestration", "Process Automation"] }),
      makeSubMenu({ id: "svc-custom-software", label: "Custom Software Development", url: "/services/custom-software", icon: "Code2", desc: "Mission-critical bespoke platforms", sortOrder: 4, keywords: ["Custom Software Development", "Bespoke Enterprise Software", "Full Stack Engineering"] }),
      makeSubMenu({ id: "svc-web-dev", label: "Web Application Development", url: "/services/web-development", icon: "Globe", desc: "Next.js, React & modern cloud apps", sortOrder: 5, keywords: ["Web Application Development", "Next.js Development Company", "React Enterprise Apps"] }),
      makeSubMenu({ id: "svc-mobile", label: "Mobile Application Development", url: "/services#mobile-apps", icon: "Smartphone", desc: "Native iOS & Android cross-platform", sortOrder: 6, keywords: ["Mobile App Development", "React Native & Flutter", "iOS Android Apps"] }),
      makeSubMenu({ id: "svc-erp-crm", label: "ERP & CRM Development", url: "/services/erp-development", icon: "Building", desc: "End-to-end business operations suites", sortOrder: 7, keywords: ["ERP Development", "Custom CRM Software", "Enterprise Operations Suite"] }),
      makeSubMenu({ id: "svc-cloud-devops", label: "Cloud & DevOps Services", url: "/services#cloud-devops", icon: "Server", desc: "Multi-cloud architecture & CI/CD pipelines", sortOrder: 8, keywords: ["Cloud DevOps Services", "AWS GCP CI/CD", "Kubernetes Architecture"] }),
      makeSubMenu({ id: "svc-api", label: "API Integration", url: "/services#api-integration", icon: "Layers", desc: "Secure microservices & payment gateways", sortOrder: 9, keywords: ["API Integration Services", "Payment Gateway Integration", "REST GraphQL Microservices"] }),
      makeSubMenu({ id: "svc-support", label: "Website Maintenance & Support", url: "/services#support", icon: "LifeBuoy", desc: "24/7 SLA monitoring & continuous updates", sortOrder: 10, keywords: ["Website Maintenance Support", "24/7 SLA Monitoring", "Application Support"] }),
    ],
  },
  {
    id: "ai-solutions",
    label: "AI Solutions",
    translationKey: "aiSolutions",
    url: "/ai-solutions",
    icon: "Sparkles",
    badge: "AI",
    variant: "violet",
    dropdownHeader: "8 Core AI & Agentic AI Pillars",
    dropdownViewAllLabel: "View Dedicated AI Hub",
    isVisible: true,
    sortOrder: 4,
    seoTitle: "AI Solutions & Agentic AI Pillars | XPERT WEB SOLUTION",
    seoDescription:
      "8 dedicated AI solution architectures: Autonomous AI Agents, Multi-Agent Systems, AI Assistants, Chatbots, Enterprise RAG, Document Processing, Workflow Automation & Custom LLMs.",
    aiContent:
      "Comprehensive enterprise AI suite spanning 8 dedicated sub-pages—each engineered with production benchmarks, country-specific compliance, and SMO shareability.",
    keywords: ["Enterprise AI Solutions", "Agentic AI Pillars", "RAG & Multi-Agent Systems"],
    suggestions: [
      "Keep all 8 AI submenu items pointing to their individual SEO-optimized /ai-solutions/[slug] pages",
      "Include country-wise compliance links (US, UK, CA, AU, IN) on every AI pillar page",
      "Share newly published AI case benchmarks via LinkedIn & X/Twitter SMO cards",
    ],
    countryComparison: buildDefaultCountryComparison("Enterprise AI Solutions", "Enterprise AI Solutions"),
    submenus: AI_SOLUTIONS_PAGES.map((pillar, idx) =>
      makeSubMenu({
        id: `ai-${pillar.slug}`,
        label: pillar.title,
        url: `/ai-solutions/${pillar.slug}`,
        icon: pillar.icon,
        desc: pillar.navDesc,
        accent: "violet",
        sortOrder: idx + 1,
        keywords: [pillar.focusKeyword, ...pillar.secondaryKeywords.slice(0, 3)],
        aiContent: pillar.overview,
        seoTitle: pillar.metaTitle,
        seoDescription: pillar.metaDescription,
      })
    ),
  },
  {
    id: "products",
    label: "Products",
    translationKey: "products",
    url: "/products",
    icon: "Boxes",
    badge: null,
    variant: "default",
    dropdownHeader: "Enterprise Software Products",
    dropdownViewAllLabel: "Browse Catalog",
    isVisible: true,
    sortOrder: 5,
    seoTitle: "Enterprise Software Products | School ERP, Pharmacy ERP, CRM & POS",
    seoDescription:
      "Battle-tested enterprise software products including School ERP, Pharmacy Management ERP, Sales CRM, HRMS, Inventory, Accounting & Ecommerce platforms.",
    aiContent:
      "Ready-to-deploy and customizable vertical SaaS & ERP products engineered for healthcare, education, retail, and B2B distribution.",
    keywords: ["Pharmacy Management ERP", "School ERP Software", "Enterprise Sales CRM", "HRMS Payroll"],
    suggestions: [
      "Add product demo CTAs and GST/compliance highlights on each product detail card",
      "Cross-link Pharmacy ERP & Accounting suites to AI Document Processing for automated bill ingestion",
    ],
    countryComparison: buildDefaultCountryComparison("Enterprise ERP Products", "Enterprise ERP Software"),
    submenus: [
      makeSubMenu({ id: "prod-school", label: "School ERP System", url: "/products#school-erp", icon: "GraduationCap", desc: "Campus, admissions & fee management", sortOrder: 1, keywords: ["School ERP Software", "Campus Management System", "Student Fee Portal"] }),
      makeSubMenu({ id: "prod-pharmacy", label: "Pharmacy Management ERP", url: "/products#pharmacy-management", icon: "Pill", desc: "Batch, barcode & expiry tracking billing", sortOrder: 2, keywords: ["Pharmacy Management Software", "Medical Store Billing ERP", "Schedule H1 Tracking"] }),
      makeSubMenu({ id: "prod-crm", label: "Enterprise Sales CRM", url: "/products#crm", icon: "Users", desc: "Omnichannel lead funnels & pipeline", sortOrder: 3, keywords: ["Enterprise Sales CRM", "Lead Pipeline Software", "WhatsApp CRM Integration"] }),
      makeSubMenu({ id: "prod-hrms", label: "HRMS & Payroll Platform", url: "/products#hrms", icon: "Briefcase", desc: "Biometric attendance, leaves & payroll", sortOrder: 4, keywords: ["HRMS Payroll Software", "Employee Attendance System", "HR Management ERP"] }),
      makeSubMenu({ id: "prod-inventory", label: "Inventory & Supply Chain", url: "/products#inventory-management", icon: "Boxes", desc: "Multi-warehouse real-time sync", sortOrder: 5, keywords: ["Inventory Management Software", "Supply Chain ERP", "Multi-Warehouse Sync"] }),
      makeSubMenu({ id: "prod-accounting", label: "Bank Ledger & Accounting", url: "/products#accounting-software", icon: "Calculator", desc: "Bank ledger, P&L & GST filing", sortOrder: 6, keywords: ["Bank Ledger Software", "GST Accounting Software", "Enterprise Finance ERP"] }),
      makeSubMenu({ id: "prod-restaurant", label: "Restaurant POS & KOT", url: "/products#restaurant-pos", icon: "Utensils", desc: "Table ordering & kitchen display", sortOrder: 7, keywords: ["Restaurant POS Software", "KOT Kitchen Display", "Hospitality Billing"] }),
      makeSubMenu({ id: "prod-ecommerce", label: "Ecommerce & Multi-Vendor", url: "/products#ecommerce-platform", icon: "ShoppingCart", desc: "Scalable headless commerce", sortOrder: 8, keywords: ["Multi-Vendor Ecommerce Platform", "Headless Next.js Storefront", "B2B Commerce"] }),
    ],
  },
  {
    id: "projects",
    label: "Portfolio",
    translationKey: "portfolio",
    url: "/projects",
    icon: "Compass",
    badge: null,
    variant: "default",
    isVisible: true,
    sortOrder: 6,
    seoTitle: "Software & AI Portfolio Case Studies | XPERT WEB SOLUTION",
    seoDescription:
      "Explore delivered enterprise AI workflows, custom ERP platforms, fintech portals, and SaaS applications by XPERT WEB SOLUTION.",
    aiContent:
      "Verified portfolio of production deployments demonstrating measurable ROI, architectural scalability, and UI craftsmanship.",
    keywords: ["Software Development Portfolio", "AI Case Studies", "Enterprise Project Showcase"],
    suggestions: [
      "Pair every portfolio item with measurable ROI metrics and live architecture stack tags",
      "Link portfolio case studies directly to matching /services/[slug] and /ai-solutions/[slug] pages",
    ],
    countryComparison: buildDefaultCountryComparison("Software Engineering Portfolio", "Software Development Portfolio"),
    submenus: [],
  },
  {
    id: "insights",
    label: "Technology Insights",
    translationKey: "insights",
    url: "/insights",
    icon: "FileText",
    badge: null,
    variant: "default",
    isVisible: true,
    sortOrder: 7,
    seoTitle: "Technology Insights & AI Engineering Blog | XPERT WEB SOLUTION",
    seoDescription:
      "Deep technical guides on Agentic AI, multi-agent architectures, RAG retrieval, Next.js performance, and enterprise ERP modernization.",
    aiContent:
      "Editorial research and technical teardowns powering organic search authority and social media thought leadership across English, Hindi, and Gujarati.",
    keywords: ["AI Engineering Blog", "Agentic AI Architecture Guides", "Enterprise Tech Insights"],
    suggestions: [
      "Publish 3+ technical articles weekly with internal links to /ai-solutions/* pages",
      "Enable multilingual hreflang alternates (en, hi, gu) for broader organic reach",
    ],
    countryComparison: buildDefaultCountryComparison("AI & Software Tech Insights", "AI Engineering Blog"),
    submenus: [],
  },
  {
    id: "pricing",
    label: "Pricing",
    url: "/pricing",
    icon: "Layers",
    badge: null,
    variant: "default",
    isVisible: true,
    sortOrder: 8,
    seoTitle: "Pricing & Engagement Packages | XPERT WEB SOLUTION",
    seoDescription:
      "Transparent milestone-based project pricing, dedicated engineering pods, and managed cloud hosting & SLA maintenance packages.",
    aiContent:
      "Flexible engagement tiers designed for startups, mid-market companies, and global enterprises across USD, GBP, CAD, AUD, and INR.",
    keywords: ["Software Development Pricing", "Dedicated Developer Cost", "AI Development Packages"],
    suggestions: [
      "Display clear currency toggles and direct comparison with /get-a-quote AI Estimator",
      "Include transparent SLA deliverables and zero-hidden-licensing guarantees",
    ],
    countryComparison: buildDefaultCountryComparison("Software Engineering Pricing", "Software Development Pricing"),
    submenus: [],
  },
  {
    id: "contact",
    label: "Contact Us",
    translationKey: "contact",
    url: "/contact",
    icon: "MessageCircle",
    badge: null,
    variant: "default",
    isVisible: true,
    sortOrder: 9,
    seoTitle: "Contact XPERT WEB SOLUTION | Direct Engineering, Sales & HR Hotlines",
    seoDescription:
      "Reach XPERT WEB SOLUTION's Founder, Technical Support Desk, HR & Careers Hotline, and Official WhatsApp Support with direct person contacts.",
    aiContent:
      "Direct multi-line communication hub featuring verified contact person names, Primary Hotline, Technical Hotline, HR Hotline, and instant WhatsApp support.",
    keywords: ["Contact Xpert Web Solution", "Hire AI Engineers", "Software Consultation Hotline"],
    suggestions: [
      "Display all verified Contact Person Names and hotlines cleanly with click-to-call tel: and wa.me links",
      "Include LocalBusiness / ContactPoint JSON-LD schema synchronized with backend settings",
    ],
    countryComparison: buildDefaultCountryComparison("Contact Software Engineers", "Contact Software Development Company"),
    submenus: [],
  },
  {
    id: "get-a-quote",
    label: "AI Estimator",
    translationKey: "getQuote",
    url: "/get-a-quote",
    icon: "Sparkles",
    badge: null,
    variant: "cta",
    isVisible: true,
    sortOrder: 10,
    seoTitle: "Interactive AI Project Scope & Cost Estimator | XPERT WEB SOLUTION",
    seoDescription:
      "Calculate your custom software, ERP, or Agentic AI project timeline, architecture blueprint, and ROI projection in 60 seconds.",
    aiContent:
      "High-converting interactive estimator tool capturing project specifications and returning instant architectural & budget guidance.",
    keywords: ["AI Project Cost Estimator", "Software Quote Calculator", "App Development Estimate"],
    suggestions: [
      "Keep CTA prominent in desktop navbar and mobile drawer for maximum lead conversion",
      "Connect estimator submissions directly to CRM lead scoring and instant WhatsApp follow-up",
    ],
    countryComparison: buildDefaultCountryComparison("Software Cost Estimator", "Software Development Cost Estimator"),
    submenus: [],
  },
];
