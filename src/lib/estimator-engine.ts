import { RecommendedArchitecture, RoiProjection } from "@/types/crm";

export interface EstimatorInput {
  industry: string;
  solutionType: string;
  selectedFeatures: string[];
  timelinePreference: string;
}

export interface EstimatorCalculationResult {
  architecture: RecommendedArchitecture;
  roi: RoiProjection;
  ballparkCostMin: number;
  ballparkCostMax: number;
  currency: string;
  estimatedDays: number;
  timelineText: string;
}

export function calculateProjectEstimate(input: EstimatorInput): EstimatorCalculationResult {
  const { industry, solutionType, selectedFeatures, timelinePreference } = input;

  // Base pricing tiers in INR
  let baseCostMin = 180000;
  let baseCostMax = 320000;
  let baseDaysMin = 21;
  let baseDaysMax = 35;

  const solLower = solutionType.toLowerCase();
  const indLower = industry.toLowerCase();

  // Multiplier by solution type
  if (solLower.includes("agentic") || solLower.includes("autonomous")) {
    baseCostMin = 380000;
    baseCostMax = 750000;
    baseDaysMin = 35;
    baseDaysMax = 60;
  } else if (solLower.includes("pharmacy") || solLower.includes("erp")) {
    baseCostMin = 320000;
    baseCostMax = 650000;
    baseDaysMin = 30;
    baseDaysMax = 50;
  } else if (solLower.includes("rag") || solLower.includes("chatbot") || solLower.includes("vector")) {
    baseCostMin = 260000;
    baseCostMax = 480000;
    baseDaysMin = 25;
    baseDaysMax = 45;
  } else if (solLower.includes("web") || solLower.includes("mobile") || solLower.includes("next.js")) {
    baseCostMin = 180000;
    baseCostMax = 380000;
    baseDaysMin = 20;
    baseDaysMax = 40;
  } else if (solLower.includes("hosting") || solLower.includes("cloud") || solLower.includes("amc")) {
    baseCostMin = 95000;
    baseCostMax = 190000;
    baseDaysMin = 10;
    baseDaysMax = 20;
  }

  // Feature add-ons
  const featureCount = selectedFeatures.length;
  const featureCostPerUnit = 25000;
  const featureDaysPerUnit = 3;

  let totalCostMin = baseCostMin + featureCount * featureCostPerUnit;
  let totalCostMax = baseCostMax + featureCount * (featureCostPerUnit * 1.5);
  let totalDaysMin = baseDaysMin + featureCount * featureDaysPerUnit;
  let totalDaysMax = baseDaysMax + featureCount * (featureDaysPerUnit * 1.5);

  // Timeline preference adjustment
  if (timelinePreference.includes("Rapid") || timelinePreference.includes("< 4")) {
    totalDaysMin = Math.max(14, Math.round(totalDaysMin * 0.7));
    totalDaysMax = Math.max(28, Math.round(totalDaysMax * 0.75));
    // Rush sprint allocation
    totalCostMin = Math.round(totalCostMin * 1.15);
    totalCostMax = Math.round(totalCostMax * 1.15);
  } else if (timelinePreference.includes("Enterprise") || timelinePreference.includes("3 - 6")) {
    totalDaysMin = Math.round(totalDaysMin * 1.3);
    totalDaysMax = Math.round(totalDaysMax * 1.4);
    totalCostMin = Math.round(totalCostMin * 1.2);
    totalCostMax = Math.round(totalCostMax * 1.25);
  }

  // Round to thousands
  totalCostMin = Math.round(totalCostMin / 1000) * 1000;
  totalCostMax = Math.round(totalCostMax / 1000) * 1000;

  const usdMin = Math.round(totalCostMin / 86);
  const usdMax = Math.round(totalCostMax / 86);

  // Generate Blueprint Title
  let blueprintTitle = `${industry} ${solutionType} Engine`;
  if (solLower.includes("agentic")) {
    blueprintTitle = `Enterprise Autonomous Agentic Decision Pipeline for ${industry}`;
  } else if (solLower.includes("pharmacy") || solLower.includes("erp")) {
    blueprintTitle = `High-Compliance Cloud ERP & Supply Orchestration Suite (${industry})`;
  } else if (solLower.includes("rag")) {
    blueprintTitle = `Proprietary Vector RAG Knowledge Infrastructure (${industry})`;
  }

  // Layers
  const presentationTech = ["Next.js 15 (App Router)", "TypeScript", "Tailwind CSS", "React Server Components", "PWA Offline Readiness"];
  if (selectedFeatures.some(f => f.toLowerCase().includes("mobile"))) {
    presentationTech.push("React Native / Expo Cross-Platform App");
  }

  const appLayerTech = ["Node.js / Express or Python FastAPI", "Zod Schema Validation", "Redis Caching Layer"];
  if (solLower.includes("agentic") || solLower.includes("rag")) {
    appLayerTech.push("LangGraph Multi-Agent Orchestrator", "Claude 3.5 Sonnet / OpenAI Assistants", "Temporal Workflow Worker");
  }

  const dataLayerTech = ["MySQL 8.0 / PostgreSQL Relational DB", "Prisma ORM", "Redis Memory Cache"];
  if (solLower.includes("rag") || solLower.includes("ai")) {
    dataLayerTech.push("pgvector / Qdrant Hybrid Semantic Vector DB");
  }

  const compliance = [
    "Enterprise Role-Based Access Control (RBAC)",
    "Cryptographic Audit Logging of Database Changes",
    "Cloudflare Enterprise DDoS & Web Application Firewall",
    "Automated Automated Daily Backups with Point-in-Time Recovery",
  ];

  if (indLower.includes("health") || indLower.includes("pharmacy")) {
    compliance.push(
      "Schedule H & M Drug Inventory Compliance",
      "GST E-Invoicing & E-Way Bill Integration",
      "Batch Expiry & Temperature Quarantine Locks"
    );
  } else if (indLower.includes("fintech") || indLower.includes("bank")) {
    compliance.push(
      "PCI-DSS Tier-1 Compliant Tokenization",
      "End-to-End AES-256 Envelope Encryption",
      "Two-Factor Authentication & IP Whitelisting"
    );
  } else if (indLower.includes("logistics")) {
    compliance.push(
      "Real-time GPS Telemetry & Geo-fencing",
      "Driver Proof-of-Delivery Signature Cryptography"
    );
  }

  const architecture: RecommendedArchitecture = {
    blueprintTitle,
    summary: `Engineered specifically for ${industry} enterprises requiring production-grade ${solutionType}. Designed with high-modularity, clean architecture, low technical debt, and zero-downtime scalability.`,
    layers: [
      {
        layer: "Client & Presentation Tier",
        technologies: presentationTech,
        purpose: "Sub-400ms Core Web Vitals, reactive dashboard interfaces, and accessible mobile interfaces.",
      },
      {
        layer: "Business Logic & Workflow Engine",
        technologies: appLayerTech,
        purpose: "Event-driven microservices, asynchronous message queues, and autonomous validation gates.",
      },
      {
        layer: "Persistence & Structured Data Tier",
        technologies: dataLayerTech,
        purpose: "ACID transactions, structured entity relationships, and sub-10ms query caches.",
      },
      {
        layer: "Security, Compliance & Observability",
        technologies: compliance,
        purpose: "Regulatory adherence, multi-tenant safety, and real-time error logging with Sentry.",
      },
    ],
    dataStore: dataLayerTech,
    securityCompliance: compliance,
    aiCapabilities: solLower.includes("ai") || solLower.includes("agent") || solLower.includes("rag")
      ? [
          "Dynamic Context Window Management",
          "Automated Tool Calling & Third-Party API Execution",
          "Human-in-the-Loop Approval Checkpoints",
          "Zero-Hallucination Guardrails with Source Citations",
        ]
      : undefined,
    estimatedDays: { min: totalDaysMin, max: totalDaysMax },
    estimatedCostInr: { min: totalCostMin, max: totalCostMax },
    estimatedCostUsd: { min: usdMin, max: usdMax },
    suggestedTimeline: `${Math.round(totalDaysMin / 7)} to ${Math.round(totalDaysMax / 7)} Weeks`,
    devMilestones: [
      {
        phase: "Phase 1: Architecture & Data Modeling",
        weeks: "Weeks 1 - 2",
        deliverables: [
          "System Architecture Blueprint & Database Schema",
          "Interactive Figma UI Prototype & Flow Validation",
          "Security & RBAC Matrix Approval",
        ],
      },
      {
        phase: "Phase 2: Core Engineering & Integrations",
        weeks: `Weeks 3 - ${Math.round(totalDaysMin / 7) - 1}`,
        deliverables: [
          "API Endpoints & Database Migrations",
          "Selected Feature Modules Implementation",
          "Third-Party Gateways (Payment, WhatsApp, SMS, ERP)",
        ],
      },
      {
        phase: "Phase 3: QA, Security Hardening & Go-Live",
        weeks: `Week ${Math.round(totalDaysMin / 7)} - ${Math.round(totalDaysMax / 7)}`,
        deliverables: [
          "Automated Load Testing & Security Audit",
          "Data Migration & Staff Onboarding Runbook",
          "Production Deployment & 30-Day Hypercare Warranty",
        ],
      },
    ],
  };

  // ROI Projections
  const weeklyHours = Math.round(15 + featureCount * 4 + (solLower.includes("agentic") ? 18 : 8));
  const annualSavingsMin = Math.round(weeklyHours * 52 * 650); // average ₹650/hr senior analyst cost
  const annualSavingsMax = Math.round(annualSavingsMin * 1.6);
  const paybackPeriod = Number((totalCostMin / (annualSavingsMin / 12)).toFixed(1));

  const roi: RoiProjection = {
    weeklyHoursSaved: weeklyHours,
    estimatedAnnualSavingsInr: `₹${(annualSavingsMin / 100000).toFixed(1)} Lakhs - ₹${(annualSavingsMax / 100000).toFixed(1)} Lakhs`,
    paybackPeriodMonths: Math.max(2.5, Math.min(6.5, paybackPeriod)),
    operationalEfficiencyGain: `${Math.min(85, 45 + featureCount * 5)}% Turnaround Speed Increase`,
  };

  return {
    architecture,
    roi,
    ballparkCostMin: totalCostMin,
    ballparkCostMax: totalCostMax,
    currency: "INR",
    estimatedDays: Math.round((totalDaysMin + totalDaysMax) / 2),
    timelineText: `${Math.round(totalDaysMin / 7)} - ${Math.round(totalDaysMax / 7)} Weeks`,
  };
}
