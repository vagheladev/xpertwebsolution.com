import { CompanyInfo } from "@/types";
import { SITE_CONFIG } from "@/config/site";

export const COMPANY_INFO: CompanyInfo = {
  name: SITE_CONFIG.name,
  tagline: SITE_CONFIG.tagline,
  website: SITE_CONFIG.url,
  contactNumber: SITE_CONFIG.phoneRaw,
  contactNumberDisplay: SITE_CONFIG.phone,
  email: SITE_CONFIG.email,
  salesEmail: SITE_CONFIG.email,
  skype: "vagheladev",
  whatsappNumber: SITE_CONFIG.whatsappNumber,
  whatsappUrl: SITE_CONFIG.whatsappUrl,
  location: SITE_CONFIG.address,
  address: SITE_CONFIG.address,
  workingHours: SITE_CONFIG.workingHours,
  socials: {
    facebook: SITE_CONFIG.socials.facebook,
    twitter: SITE_CONFIG.socials.twitter,
    linkedin: SITE_CONFIG.socials.linkedin,
    instagram: SITE_CONFIG.socials.instagram,
    youtube: SITE_CONFIG.socials.youtube,
    skype: "skype:vagheladev?chat",
    github: SITE_CONFIG.socials.github,
  },
};

export const CORE_VALUES = [
  {
    title: "Architectural Rigor",
    description:
      "We design systems from first principles with modularity, maintainable Next.js & TypeScript architecture, and predictable scalability.",
    icon: "ShieldCheck",
  },
  {
    title: "AI with Purpose",
    description:
      "We build production-grade AI integrations and autonomous workflows that create measurable business efficiency, avoiding superficial AI gimmicks.",
    icon: "Cpu",
  },
  {
    title: "Clean, Maintainable Code",
    description:
      "Every line is typed, tested, documented, and structured for long-term maintainability so internal engineering teams can comfortably own it.",
    icon: "Code2",
  },
  {
    title: "Client Transparency",
    description:
      "Direct engineer-to-client communication, bi-weekly milestone demos, shared Git workflows, and zero hidden technical surprises.",
    icon: "FileCheck",
  },
];

export const DEVELOPMENT_PROCESS = [
  {
    step: "01",
    title: "Technical Discovery & Scoping",
    description:
      "We analyze business goals, workflow bottlenecks, data security requirements, and system integration points to produce an unambiguous technical blueprint.",
    deliverables: ["Architecture Design Document", "Scope & Milestone Roadmap", "Data Model & API Contracts"],
  },
  {
    step: "02",
    title: "Prototype & AI Model Feasibility",
    description:
      "For AI and complex logic, we validate prompt pipelines, vector index strategies, and fine-tuning viability with working interactive proofs-of-concept.",
    deliverables: ["Interactive Prototype", "AI Evaluation Benchmark", "UX/UI Design System"],
  },
  {
    step: "03",
    title: "Agile Sprint Engineering",
    description:
      "Iterative bi-weekly sprints developing frontend interfaces, resilient backend microservices/monoliths, automated test suites, and database migrations.",
    deliverables: ["Bi-Weekly Deployments", "Staging Environment Access", "Unit & Integration Tests"],
  },
  {
    step: "04",
    title: "Security, Load & Acceptance Testing",
    description:
      "Rigorous end-to-end testing including OWASP security audits, rate-limiting verification, responsive QA across devices, and performance profiling.",
    deliverables: ["Security Audit Checklist", "Performance Lighthouse Score 95+", "Cross-Device QA Report"],
  },
  {
    step: "05",
    title: "Production Deployment & Knowledge Transfer",
    description:
      "Zero-downtime deployment to production cloud infrastructure (AWS/Vercel/GCP), CI/CD pipeline automation, and comprehensive documentation handover.",
    deliverables: ["CI/CD Production Deployment", "Admin & Dev Documentation", "Post-Launch Warranty Support"],
  },
];

export const INDUSTRIES_SERVED = [
  {
    name: "Enterprise & Corporate Automation",
    description: "Streamlining business operations, automated document parsing, ERP systems, and internal tooling.",
    icon: "Building2",
    highlights: ["Custom ERPs", "Workflow Automation", "Legacy Migration"],
  },
  {
    name: "Healthcare & Life Sciences",
    description: "HIPAA-aligned patient management, clinical assistance tools, lab integration, and telemedicine systems.",
    icon: "HeartPulse",
    highlights: ["EMR/EHR Integrations", "Patient Portals", "Diagnostic Support Tools"],
  },
  {
    name: "FinTech & Financial Services",
    description: "High-security transaction workflows, risk assessment models, reconciliation tools, and customer portals.",
    icon: "TrendingUp",
    highlights: ["Secure API Gateways", "Audit Logging", "Compliance Architecture"],
  },
  {
    name: "Education & EdTech",
    description: "Adaptive learning management systems, institute administration suites, and interactive digital classrooms.",
    icon: "GraduationCap",
    highlights: ["LMS Development", "Student Analytics", "Exam & Evaluation Engines"],
  },
  {
    name: "E-Commerce & Digital Retail",
    description: "Headless commerce architecture, dynamic catalog indexing, intelligent search, and checkout optimization.",
    icon: "ShoppingBag",
    highlights: ["Headless Next.js Storefronts", "Inventory Sync", "AI Recommendation"],
  },
  {
    name: "Logistics & Supply Chain",
    description: "Real-time fleet tracking, automated dispatch routing, inventory prediction, and warehouse portals.",
    icon: "Truck",
    highlights: ["Route Optimization", "Live GPS Telemetry", "Supplier Dashboards"],
  },
];
