export interface SeoServiceItem {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  heroBadge: string;
  headline: string;
  subheadline: string;
  overview: string;
  capabilities: Array<{
    title: string;
    description: string;
    icon: string;
  }>;
  pillars: Array<{
    title: string;
    description: string;
  }>;
  techStack: string[];
  faqs: Array<{
    question: string;
    answer: string;
  }>;
  ctaText: string;
}

export const SEO_SERVICES: SeoServiceItem[] = [
  {
    slug: "agentic-ai",
    title: "Agentic AI Development Services",
    metaTitle: "Agentic AI Development Services | Autonomous Multi-Agent Systems",
    metaDescription:
      "Enterprise Agentic AI development: autonomous multi-agent systems, cyclic task graphs, tool-calling agents, and zero-hallucination enterprise automation.",
    focusKeyword: "Agentic AI Development",
    secondaryKeywords: ["Autonomous AI Agents", "Multi-Agent Swarms", "LangGraph Engineering", "Enterprise RAG"],
    heroBadge: "Next-Gen Autonomous Architecture",
    headline: "Engineering Autonomous Agentic Swarms for Enterprise Execution",
    subheadline:
      "Move beyond passive conversational chatbots to goal-directed autonomous agents that reason, plan, invoke APIs, and execute end-to-end operational workflows with human-in-the-loop governance.",
    overview:
      "At XPERT WEB SOLUTION, we architect production-grade Agentic AI ecosystems. By leveraging cyclic state machines (LangGraph), multi-agent coordination frameworks (CrewAI, AutoGen), and state-of-the-art foundation models (Claude 3.5 Sonnet, GPT-4o, Gemini 1.5 Pro), our agents independently solve complex operational bottlenecks, perform structured multi-step calculations, and interface directly with enterprise ERPs and databases.",
    capabilities: [
      {
        title: "Autonomous Multi-Agent Task Delegation",
        description:
          "Hierarchical supervisor and worker swarms where specialized subagents execute domain tasks in parallel and aggregate verified outputs.",
        icon: "Bot",
      },
      {
        title: "Dynamic Tool & Function Invocation",
        description:
          "Secure execution sandboxes where agents generate and execute SQL queries, trigger REST/GraphQL APIs, and mutate database states reliably.",
        icon: "Code",
      },
      {
        title: "Cyclic Memory & Stateful Task Graphs",
        description:
          "Persistent conversation and execution memory graphs with automated checkpointing, rollbacks, and recovery from non-deterministic failures.",
        icon: "GitBranch",
      },
      {
        title: "Human-in-the-Loop Governance",
        description:
          "Configurable policy gates and review approval checkpoints for high-stakes business operations, financial transfers, and sensitive records.",
        icon: "ShieldCheck",
      },
      {
        title: "Strict Zero-Hallucination Guardrails",
        description:
          "Deterministic verification filters, schema validation constraints, and citation anchors ensuring model outputs remain factually verifiable.",
        icon: "CheckCircle2",
      },
      {
        title: "Cost & Latency Optimized Token Routing",
        description:
          "Intelligent model cascades routing high-throughput cognitive subtasks to lightweight models while reserving frontier LLMs for complex reasoning.",
        icon: "Zap",
      },
    ],
    pillars: [
      {
        title: "Deterministic State Management",
        description: "Zero unbounded runaway loops: every agent execution graph is bounded by strict timeout limits, retry budgets, and state machines.",
      },
      {
        title: "Private VPC & Edge Deployment",
        description: "Zero data leakage: your model calls and proprietary context remain strictly inside your private cloud or on-premise hardware.",
      },
      {
        title: "Cryptographic Audit Trails",
        description: "Every agent thought, tool call, input payload, and output decision is logged immutably in tamper-evident relational audit tables.",
      },
    ],
    techStack: ["LangGraph", "Claude 3.5 Sonnet", "Python FastAPI", "Temporal.io", "Redis", "PostgreSQL pgvector", "Docker"],
    faqs: [
      {
        question: "What is the difference between a traditional chatbot and an Agentic AI system?",
        answer:
          "Traditional chatbots merely generate text responses based on prompts. Agentic AI systems possess autonomous agency: they break complex goals into sub-tasks, interact with external software tools, inspect responses, self-correct errors, and execute workflows to completion.",
      },
      {
        question: "Can agentic workflows connect to our legacy enterprise database and ERP?",
        answer:
          "Yes. We engineer secure API adaptors and read/write connectors that interface safely with SAP, Oracle, custom MySQL/PostgreSQL databases, and third-party SaaS tools using scoped credentials.",
      },
      {
        question: "How do you prevent agents from hallucinating or executing rogue commands?",
        answer:
          "We enforce multi-tier guardrails: JSON schema validation on every tool call, human approval gates for critical actions, read-only permissions where mutations are not required, and hard execution depth limits.",
      },
    ],
    ctaText: "Schedule an Agentic Architecture Consultation",
  },
  {
    slug: "ai-automation",
    title: "Enterprise AI Automation Services",
    metaTitle: "Enterprise AI Automation Services | Workflow & Document Automation",
    metaDescription:
      "Transform business operations with end-to-end AI automation services: intelligent document extraction, automated reconciliation, and API orchestration.",
    focusKeyword: "AI Automation Services",
    secondaryKeywords: ["Intelligent Document Processing", "Workflow Automation", "Robotic Process Automation", "Business Process Automation"],
    heroBadge: "Operational Efficiency Engineered",
    headline: "Automate Repetitive Business Workflows with Cognitive Precision",
    subheadline:
      "Eliminate manual data re-keying, document transcription bottlenecks, and manual reconciliations with intelligent automation pipelines that run 24/7.",
    overview:
      "XPERT WEB SOLUTION transforms manual back-office tasks into streamlined, autonomous pipelines. From unstructured invoice extraction and multi-bank ledger reconciliations to automated candidate resume parsing and customer inquiry routing, our cognitive automation solutions slash cycle times by up to 90% while upholding 99.8% extraction accuracy.",
    capabilities: [
      {
        title: "Intelligent Document Processing (IDP)",
        description:
          "Extract structured data from unstructured PDFs, scanned receipts, contracts, and medical records with multi-modal vision models.",
        icon: "FileText",
      },
      {
        title: "Multi-Source Ledger Reconciliation",
        description:
          "Automatically ingest bank statements, payment gateway reports, and internal ERP ledgers to detect mismatches and balance books.",
        icon: "Layers",
      },
      {
        title: "Automated Inquiry Routing & Triage",
        description:
          "Classify incoming customer support tickets and business inquiries, extracting intent and urgency for instantaneous assignment.",
        icon: "Sparkles",
      },
      {
        title: "Event-Driven Webhook Orchestration",
        description:
          "Interconnect disparate cloud tools and databases into responsive, real-time event-driven pipelines that never drop a transaction.",
        icon: "Workflow",
      },
    ],
    pillars: [
      {
        title: "99.8% Extraction Reliability",
        description: "Multi-model consensus validation ensures extracted financial figures match mathematical balance totals before database commit.",
      },
      {
        title: "Zero Headcount Proportionality",
        description: "Scale transaction volume tenfold without hiring matching back-office data entry personnel.",
      },
      {
        title: "SOC-2 Ready Security Standards",
        description: "Encrypted data pipelines with strict in-transit and at-rest hashing, ensuring zero unauthorized retention.",
      },
    ],
    techStack: ["Node.js", "Python", "FastAPI", "Next.js", "AWS Textract", "OpenAI Vision", "RabbitMQ", "MySQL"],
    faqs: [
      {
        question: "How long does it take to implement an AI automation pipeline?",
        answer:
          "A targeted automation workflow (such as automated invoice parsing or bank ledger reconciliation) typically deploys to production within 2 to 3 weeks.",
      },
      {
        question: "What happens if a document has poor scan quality or handwriting?",
        answer:
          "Our pipelines employ multi-modal vision models with confidence scoring. If extraction confidence dips below your threshold, the item is flagged for a quick 1-click human review.",
      },
    ],
    ctaText: "Automate Your Enterprise Operations",
  },
  {
    slug: "custom-software",
    title: "Custom Software Development Services",
    metaTitle: "Custom Software Development Services | Enterprise Software Engineering",
    metaDescription:
      "Enterprise custom software engineering: mission-critical SaaS platforms, high-throughput microservices, real-time analytics, and secure cloud architectures.",
    focusKeyword: "Custom Software Development",
    secondaryKeywords: ["Bespoke Software Engineering", "Cloud Native Software", "Enterprise SaaS Development", "Custom Business Applications"],
    heroBadge: "Bespoke Enterprise Systems",
    headline: "Mission-Critical Software Architectures Built for Global Scale",
    subheadline:
      "We build resilient, tailor-made digital products and enterprise platforms engineered to solve unique operational complexities that off-the-shelf software cannot address.",
    overview:
      "Every high-growth business reaches a point where generic SaaS subscriptions become restrictive, expensive, and unscalable. XPERT WEB SOLUTION engineers bespoke software platforms crafted precisely to your organizational workflows. From complex multi-tenant SaaS products to enterprise asset management suites, we deliver clean, modular code bases designed for decades of reliability.",
    capabilities: [
      {
        title: "Full-Lifecycle Software Engineering",
        description: "From architectural scoping and database modeling to cloud deployment, automated testing, and ongoing SLA maintenance.",
        icon: "Cpu",
      },
      {
        title: "Microservices & Distributed Systems",
        description: "Decoupled service architectures with independent scalability, asynchronous queues, and fault-tolerant failovers.",
        icon: "Boxes",
      },
      {
        title: "High-Throughput Relational Databases",
        description: "Optimized MySQL and PostgreSQL architectures with indexing strategies capable of handling millions of transactional records.",
        icon: "Database",
      },
      {
        title: "Enterprise Role-Based Access Control (RBAC)",
        description: "Granular permission hierarchies, multi-tenant workspace isolation, and single sign-on (SSO) integration.",
        icon: "ShieldAlert",
      },
    ],
    pillars: [
      {
        title: "100% IP Ownership",
        description: "You own all source code, database architectures, and design assets. Zero vendor lock-in or recurring per-user software licensing.",
      },
      {
        title: "Sub-Second Latency Benchmarks",
        description: "Engineered with optimized server components, caching layers, and database indices for ultra-fast response times.",
      },
      {
        title: "Production CI/CD Pipelines",
        description: "Automated test coverage, Docker containerization, and zero-downtime deployment pipelines.",
      },
    ],
    techStack: ["Next.js", "TypeScript", "Node.js", "MySQL", "PostgreSQL", "Docker", "Tailwind CSS", "Redis"],
    faqs: [
      {
        question: "Do we own the full source code and intellectual property?",
        answer: "Yes, 100%. Upon delivery and milestones, all intellectual property, source repositories, and deployment configurations are transferred to you.",
      },
      {
        question: "Can your team modernize or rebuild our existing legacy system?",
        answer: "Absolutely. We specialize in zero-downtime database migrations and phased feature cut-overs from legacy monoliths to modern Next.js/Node.js stacks.",
      },
    ],
    ctaText: "Discuss Your Custom Software Project",
  },
  {
    slug: "pharmacy-erp",
    title: "Cloud Pharmacy ERP Software Development",
    metaTitle: "Cloud Pharmacy ERP Software | Billing, Expiry & Batch Management",
    metaDescription:
      "Next-generation cloud Pharmacy ERP software: automated batch & expiry tracking, Schedule H1 drug compliance, multi-branch POS, and wholesale billing.",
    focusKeyword: "Pharmacy ERP Software",
    secondaryKeywords: ["Pharmacy Management System", "Medical Store Billing Software", "Batch Expiry Tracking", "Pharma Inventory Software"],
    heroBadge: "Specialized Healthcare Retail Tech",
    headline: "Compliant, High-Speed Cloud ERP Engineered for Modern Pharmacies",
    subheadline:
      "Empower your pharmacy retail chain or medical wholesale operation with automated batch expiry prevention, Schedule H1 compliance registers, and instant barcode billing.",
    overview:
      "Pharmaceutical retail and distribution require millimeter-precision inventory control, stringent regulatory record-keeping, and rapid counter checkout. XPERT WEB SOLUTION's Pharmacy ERP platform combines lightning-fast keyboard-first POS checkout with automated supplier purchase reconciliation, batch-level profit tracking, and proactive expiry alerts that prevent unsellable inventory losses.",
    capabilities: [
      {
        title: "Intelligent Batch & Expiry Management",
        description: "First-Expiry-First-Out (FEFO) dispensing logic with automated color-coded alerts for near-expiry medications.",
        icon: "Calendar",
      },
      {
        title: "Barcode-Powered High-Speed Billing",
        description: "Keyboard-first counter POS billing: process prescriptions, print GST tax invoices, and accept UPI/card payments in seconds.",
        icon: "ShoppingCart",
      },
      {
        title: "Statutory Schedule H & H1 Drug Registers",
        description: "Automated digital maintenance of restricted drug sales, doctor prescription records, and patient contact logs.",
        icon: "FileCheck",
      },
      {
        title: "Multi-Store Central Inventory Sync",
        description: "Unified warehouse stock control with automatic inter-branch transfers and consolidated financial reporting.",
        icon: "Building",
      },
    ],
    pillars: [
      {
        title: "Zero Lost Expiry Inventory",
        description: "Proactive 90-day expiry notifications allow seamless supplier credit note returns before stock becomes unsellable.",
      },
      {
        title: "Keyboard-First Speed",
        description: "Cashiers complete retail bills in under 15 seconds using ergonomic keyboard shortcuts without touching a mouse.",
      },
      {
        title: "Cloud + Local Offline Fallback",
        description: "Maintain counter billing continuity even during internet connectivity disruptions with local cached reconciliation.",
      },
    ],
    techStack: ["Next.js", "TypeScript", "MySQL 8", "Node.js", "Thermal Printer Drivers", "Barcode Scanners"],
    faqs: [
      {
        question: "Does the Pharmacy ERP handle GST and drug tax invoicing?",
        answer: "Yes. It supports multi-slab GST tax rates (0%, 5%, 12%, 18%), HSN codes, and auto-generates GSTR-1 and GSTR-3B tax reports.",
      },
      {
        question: "Can it support a multi-branch chain of medical stores?",
        answer: "Yes. Our cloud architecture centrally syncs all branch stores, enabling real-time stock lookups, branch-to-branch transfers, and consolidated owner analytics.",
      },
    ],
    ctaText: "Request a Live Pharmacy ERP Demo",
  },
  {
    slug: "erp-development",
    title: "Enterprise ERP Software Development",
    metaTitle: "Enterprise ERP Software Development | Custom Cloud ERP Systems",
    metaDescription:
      "Custom ERP software development for manufacturing, retail, and healthcare: unified inventory, financial ledgers, HRMS, and supply chain automation.",
    focusKeyword: "ERP Software Development",
    secondaryKeywords: ["Custom ERP Systems", "Enterprise Resource Planning", "Cloud ERP Solutions", "Manufacturing ERP"],
    heroBadge: "Unified Business Operations",
    headline: "Unify Your Financials, Supply Chain & Operations in One Platform",
    subheadline:
      "Eliminate fragmented spreadsheets and siloed legacy applications with a modern, custom ERP tailored to your enterprise workflows.",
    overview:
      "Standard ERP suites often force businesses to alter their proven processes to match rigid software templates. XPERT WEB SOLUTION crafts customized Enterprise Resource Planning (ERP) systems that mirror your exact operational logic. From bill-of-materials manufacturing pipelines and warehouse logistics to automated double-entry accounting ledgers and employee payroll, we unify your entire business ecosystem.",
    capabilities: [
      {
        title: "Real-Time Inventory & Supply Chain",
        description: "Multi-location warehouse tracking, automated reorder triggers, purchase order workflows, and vendor performance scoring.",
        icon: "Boxes",
      },
      {
        title: "Double-Entry Financial Accounting",
        description: "Automated general ledgers, accounts receivable/payable, multi-currency invoicing, bank reconciliation, and cash flow forecasting.",
        icon: "Calculator",
      },
      {
        title: "Integrated HRMS & Payroll Automation",
        description: "Employee onboarding, biometric attendance logging, leave approval hierarchies, and automated salary slip generation.",
        icon: "Users",
      },
      {
        title: "Executive Analytics & BI Dashboards",
        description: "Interactive KPI scorecards, gross margin analyses, operational bottleneck detection, and scheduled PDF/Excel reports.",
        icon: "BarChart",
      },
    ],
    pillars: [
      {
        title: "Modular Component Architecture",
        description: "Deploy core modules first (e.g. Invoicing & Inventory) and seamlessly add manufacturing or HR modules as you grow.",
      },
      {
        title: "Zero Per-Seat Licensing Fees",
        description: "Unlimited users, branches, and workstations with one owned cloud infrastructure deployment.",
      },
      {
        title: "Strict Data Confidentiality",
        description: "Self-hosted on your own dedicated cloud server with automated off-site daily database backups.",
      },
    ],
    techStack: ["Next.js", "Node.js", "MySQL 8", "TypeScript", "Tailwind CSS", "Redis", "Docker"],
    faqs: [
      {
        question: "Can we migrate data from our existing Tally or Excel spreadsheets?",
        answer: "Yes. We execute sanitized data import scripts that migrate your historical ledger entries, party masters, and inventory SKUs seamlessly.",
      },
      {
        question: "Is the custom ERP accessible on smartphones and tablets?",
        answer: "Yes. Our ERP interfaces are fully responsive and optimized for mobile, tablet, and desktop viewports with role-restricted access.",
      },
    ],
    ctaText: "Plan Your Custom ERP Architecture",
  },
  {
    slug: "ai-chatbots",
    title: "AI Chatbot & Conversational AI Development",
    metaTitle: "AI Chatbot Development Services | Conversational AI & WhatsApp Bots",
    metaDescription:
      "Enterprise conversational AI & chatbot engineering: context-grounded customer service agents, WhatsApp bot integrations, and CRM-connected assistants.",
    focusKeyword: "AI Chatbot Development",
    secondaryKeywords: ["Conversational AI", "WhatsApp Business Bot", "Customer Support AI", "LLM Chatbot Integration"],
    heroBadge: "24/7 Intelligent Support",
    headline: "Deploy Omnichannel Conversational AI That Delights Customers",
    subheadline:
      "Deliver instant, accurate, and context-aware customer support on your website, WhatsApp, and mobile apps with custom enterprise AI assistants.",
    overview:
      "Customer expectations for instant resolution have never been higher. XPERT WEB SOLUTION engineers intelligent conversational AI assistants that resolve up to 80% of customer support tickets autonomously. Grounded strictly in your product catalogs, documentation, and CRM data, our bots speak multiple languages, understand complex natural intent, and escalate smoothly to human staff when necessary.",
    capabilities: [
      {
        title: "Context-Grounded Knowledge Base (RAG)",
        description: "Chatbots that answer questions strictly using your documentation, eliminating generic answers and preventing hallucinations.",
        icon: "BookOpen",
      },
      {
        title: "WhatsApp & Omnichannel Integration",
        description: "Deploy identical conversational intelligence across your web application, WhatsApp Business API, Telegram, and mobile apps.",
        icon: "MessageSquare",
      },
      {
        title: "Autonomous Action Execution",
        description: "Empower bots to verify order status, update account details, book appointments, and capture qualified leads directly into your CRM.",
        icon: "Zap",
      },
      {
        title: "Multilingual Fluency",
        description: "Native multilingual communication across English, Hindi, Gujarati, Spanish, and over 40 global languages.",
        icon: "Globe",
      },
    ],
    pillars: [
      {
        title: "Sub-Second Response Latency",
        description: "Streamed responses with lightning-fast initial token generation ensure conversational interactions feel instantaneous.",
      },
      {
        title: "Human Escalation Handoff",
        description: "Smart sentiment analysis detects customer frustration and transfers chats seamlessly with full conversation context.",
      },
      {
        title: "CRM & Database Sync",
        description: "Every qualified conversation captures lead attributes, contact details, and intent directly into your sales pipeline.",
      },
    ],
    techStack: ["Next.js", "OpenAI / Claude API", "LangChain", "Vector Embeddings", "Meta WhatsApp Cloud API", "WebSocket"],
    faqs: [
      {
        question: "Can the chatbot answer questions about our specific products and pricing?",
        answer: "Yes. We vectorize your product catalogs, pricing sheets, and FAQs so the bot provides exact, factual answers grounded in your data.",
      },
      {
        question: "Can it integrate with WhatsApp Business?",
        answer: "Yes. We configure official Meta WhatsApp Cloud API webhooks so customers can interact directly through their preferred WhatsApp messaging app.",
      },
    ],
    ctaText: "Build Your Enterprise AI Chatbot",
  },
  {
    slug: "dedicated-developers",
    title: "Hire Dedicated Software Developers",
    metaTitle: "Hire Dedicated Software Developers | Full Stack & AI Engineers",
    metaDescription:
      "Hire vetted dedicated full-stack developers, AI engineers, and cloud architects: flexible engagement models, agile sprints, and seamless team augmentation.",
    focusKeyword: "Hire Dedicated Developers",
    secondaryKeywords: ["Dedicated Software Engineers", "Hire AI Developers", "Staff Augmentation", "Remote Developers India"],
    heroBadge: "Elite Engineering Talent",
    headline: "Scale Your Technical Velocity with Vetted Dedicated Engineers",
    subheadline:
      "Augment your in-house team with senior full-stack developers, AI specialists, and cloud architects committed 100% to your product goals.",
    overview:
      "Hiring and onboarding top-tier software engineers can take months. XPERT WEB SOLUTION provides pre-vetted, highly disciplined dedicated engineers who integrate into your sprint cycles from day one. Whether you need full-time Next.js frontend masters, Node.js backend architects, or AI agent developers, our talent brings deep technical rigor and proactive communication.",
    capabilities: [
      {
        title: "Next.js & React Frontend Engineers",
        description: "Architects proficient in modern Next.js App Router, TypeScript, Tailwind CSS, SSR/SSG caching, and Core Web Vitals optimization.",
        icon: "Code2",
      },
      {
        title: "Backend & Distributed Systems Architects",
        description: "Node.js, Python FastAPI, MySQL, PostgreSQL, Redis, and high-throughput microservice engineering.",
        icon: "Server",
      },
      {
        title: "AI & LLM Integration Specialists",
        description: "Hands-on expertise in LangGraph, CrewAI, RAG vector pipelines, embedding optimization, and agent tool execution.",
        icon: "Brain",
      },
      {
        title: "DevOps & Cloud Infrastructure Specialists",
        description: "Docker, Kubernetes, Linux server hardening, Nginx load balancing, and automated GitHub Actions CI/CD pipelines.",
        icon: "Cloud",
      },
    ],
    pillars: [
      {
        title: "Direct Slack & Git Integration",
        description: "Your dedicated developers participate directly in your daily standups, pull request reviews, and sprint planning.",
      },
      {
        title: "Zero Overhead Costs",
        description: "We handle payroll, employee benefits, modern workstations, and high-speed infrastructure so you focus purely on roadmap delivery.",
      },
      {
        title: "Flexible Engagement Models",
        description: "Scale team headcount up or down smoothly with transparent monthly billing and no locked-in long-term retention penalties.",
      },
    ],
    techStack: ["React", "Next.js", "Node.js", "TypeScript", "Python", "MySQL", "AWS", "Docker"],
    faqs: [
      {
        question: "How quickly can a dedicated developer begin working on our project?",
        answer: "Typically within 3 to 5 business days after scoping alignment and NDA execution.",
      },
      {
        question: "Can we interview and select developers before engagement?",
        answer: "Yes. You review candidate code portfolios, conduct technical evaluation interviews, and select the exact engineers who match your tech stack.",
      },
    ],
    ctaText: "Hire Vetted Dedicated Developers Today",
  },
  {
    slug: "web-development",
    title: "Enterprise Web Application Development",
    metaTitle: "Enterprise Web Application Development | Next.js & React SaaS",
    metaDescription:
      "High-performance web application development: Next.js App Router, reactive React platforms, distributed databases, and lightning-fast Core Web Vitals.",
    focusKeyword: "Web Application Development",
    secondaryKeywords: ["Next.js Web Development", "Enterprise Web Apps", "Custom SaaS Applications", "Full Stack Web Development"],
    heroBadge: "High-Performance Digital Platforms",
    headline: "Architecting Lightning-Fast, High-Converting Web Platforms",
    subheadline:
      "We design and engineer enterprise web applications that combine stunning interactive UI aesthetics with sub-second page loads and high search engine visibility.",
    overview:
      "Modern web applications must balance dynamic user experiences, bulletproof security, and superior organic search discoverability. XPERT WEB SOLUTION engineers enterprise Next.js and React web applications built with server components, incremental static regeneration (ISR), and optimized relational databases. The result is a platform that delights visitors, converts leads, and scales effortlessly.",
    capabilities: [
      {
        title: "Modern Next.js App Router Architecture",
        description: "Leverage React Server Components, streaming SSR, and edge middleware for unparalleled rendering performance.",
        icon: "Monitor",
      },
      {
        title: "Interactive & Responsive UI Design",
        description: "Pixel-perfect, mobile-first interfaces crafted with Tailwind CSS, Framer Motion, and accessible design principles.",
        icon: "Layout",
      },
      {
        title: "Enterprise API & Payment Integrations",
        description: "Flawless integration with Stripe, Razorpay, PayPal, CRM platforms, and transactional communication webhooks.",
        icon: "CreditCard",
      },
      {
        title: "Search Engine & Speed Optimization",
        description: "100/100 Google Lighthouse benchmarks, automated Schema.org JSON-LD generation, and dynamic multilingual hreflang tagging.",
        icon: "Search",
      },
    ],
    pillars: [
      {
        title: "Sub-Second First Contentful Paint",
        description: "Optimized asset bundles, responsive WebP image pipelines, and edge-cached server rendering for near-zero load times.",
      },
      {
        title: "Rock-Solid Application Security",
        description: "Enforced CSRF protection, sanitized SQL parameters, rate-limiting headers, and secure cookie sessions.",
      },
      {
        title: "Built-In Scalability",
        description: "Engineered to effortlessly handle spikes from tens of thousands of simultaneous concurrent visitors.",
      },
    ],
    techStack: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS", "Node.js", "MySQL", "Docker", "Nginx"],
    faqs: [
      {
        question: "Why do you use Next.js for web application development?",
        answer: "Next.js offers the optimal combination of server-side rendering for top-tier SEO, static generation for speed, and rich React client interactivity.",
      },
      {
        question: "Will our web application be optimized for mobile devices and tablets?",
        answer: "Yes, every component is engineered with a mobile-first philosophy to ensure flawless operation across all smartphone and tablet screens.",
      },
    ],
    ctaText: "Start Your Web Application Project",
  },
];
