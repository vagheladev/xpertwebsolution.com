import { Project } from "@/types";

export const PROJECTS: Project[] = [
  {
    id: "techno-it-solution",
    title: "Techno IT Solution Corporate Web Platform",
    slug: "techno-it-solution",
    clientIndustry: "IT & Technology Consulting",
    category: "Web Application",
    shortDescription:
      "Enterprise digital portal and client engagement system with sub-second page loads and modern architecture.",
    fullOverview:
      "Developed for Techno IT Solution, this high-performance corporate platform provides interactive service showcases, technical case studies, and integrated inquiry workflows engineered with Next.js and Tailwind CSS.",
    challenge:
      "The client's legacy portal had sluggish load times, weak mobile usability, and poor technical SEO indexing, resulting in high bounce rates and lost corporate leads.",
    solution:
      "We engineered a modern, ultra-responsive web platform with streaming SSR, dynamic case study indexing, and automated inquiry routing directly to the sales CRM.",
    keyFeatures: [
      "Sub-second Core Web Vitals across mobile and desktop",
      "Dynamic technology case study filter system",
      "Interactive project cost and timeline scoping calculator",
      "Automated lead capture with instant email notification",
      "Headless CMS integration for effortless content updates",
    ],
    techStack: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS", "Vercel Edge"],
    metrics: [
      { label: "Page Load Speed", value: "0.42s" },
      { label: "Mobile Conversions", value: "+46%" },
      { label: "SEO Score", value: "98/100" },
    ],
    featured: true,
    image: "/img/projects/techno-it.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "organic-food-store",
    title: "Organic Food & Grocery E-Commerce Platform",
    slug: "organic-food-store",
    clientIndustry: "E-Commerce & Digital Retail",
    category: "E-Commerce",
    shortDescription:
      "High-conversion e-commerce platform with real-time stock sync, accelerated cart checkout, and payment gateways.",
    fullOverview:
      "An end-to-end digital storefront for an organic grocery brand. Features lightning-fast category filtering, dynamic shopping cart persistence, multi-gateway payments (Stripe/Razorpay), and automated dispatch notifications.",
    challenge:
      "Legacy e-commerce store suffered from high cart abandonment on mobile devices and frequent out-of-stock ordering errors due to delayed inventory synchronization.",
    solution:
      "Re-platformed the storefront using a headless architecture with optimistic UI cart updates, instant client-side search, and real-time webhook-based inventory updates.",
    keyFeatures: [
      "Optimistic UI 1-click cart and accelerated checkout",
      "Real-time multi-warehouse inventory reservation",
      "Automated subscription recurring order engine",
      "Customer loyalty points and dynamic discount coupons",
      "Automated delivery dispatch SMS and WhatsApp updates",
    ],
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Stripe API", "PostgreSQL", "Redis"],
    metrics: [
      { label: "Checkout Drop-off", value: "-38%" },
      { label: "Cart Speed", value: "<180ms" },
      { label: "Repeat Orders", value: "+54%" },
    ],
    featured: true,
    image: "/img/projects/organic-food.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "beauty-spa-platform",
    title: "Serene Beauty & Spa Wellness Booking Platform",
    slug: "serene-beauty-spa",
    clientIndustry: "Hospitality & Wellness",
    category: "Web Application",
    shortDescription:
      "Luxury wellness booking engine with therapist scheduling, package subscriptions, and client portals.",
    fullOverview:
      "Engineered for high-end spa and wellness centers, this digital platform allows clients to book personalized treatments, choose preferred therapists, manage memberships, and receive automated appointment reminders.",
    challenge:
      "Phone-based reservations led to double-bookings, empty treatment slots during peak hours, and lack of customer retention tracking.",
    solution:
      "Created an interactive calendar booking system with real-time therapist room allocation, deposit payment capture, and automated SMS appointment reminders.",
    keyFeatures: [
      "Visual real-time appointment scheduler with therapist selection",
      "Automated SMS/Email booking confirmations and reminders",
      "VIP membership recurring billing and gift voucher engine",
      "Mobile-optimized client account portal and history",
      "Staff shift schedule and commission calculation module",
    ],
    techStack: ["Next.js", "React", "Tailwind CSS", "Node.js", "PostgreSQL", "Twilio API"],
    metrics: [
      { label: "No-Show Rate", value: "-72%" },
      { label: "Online Bookings", value: "84%" },
      { label: "Client Retention", value: "+39%" },
    ],
    featured: true,
    image: "/img/projects/beauty-spa.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "task-management-app",
    title: "Agile Task & Sprint Workflow App",
    slug: "task-workflow-app",
    clientIndustry: "Enterprise SaaS & Productivity",
    category: "Enterprise SaaS",
    shortDescription:
      "Collaborative project tracking system with interactive Kanban boards, sprint telemetry, and team workflows.",
    fullOverview:
      "A fast, responsive web application engineered for cross-functional software and product teams. Includes drag-and-drop Kanban boards, milestone burndown charts, real-time activity feeds, and GitHub/Slack integration.",
    challenge:
      "Disjointed tools led to scattered documentation, inaccurate sprint velocity estimates, and missed deliverable deadlines across distributed teams.",
    solution:
      "Engineered a unified workspace using WebSockets for real-time collaboration, sub-100ms UI drag transitions, and automated status syncing across teams.",
    keyFeatures: [
      "Drag-and-drop interactive Kanban & Gantt sprint timelines",
      "Real-time WebSocket presence and multi-user live editing",
      "Automated sprint burndown velocity reports",
      "Granular team role permissions and audit trails",
      "Custom webhooks integrating with GitHub, GitLab, and Slack",
    ],
    techStack: ["React 19", "Next.js", "WebSockets", "Node.js", "PostgreSQL", "Tailwind CSS"],
    metrics: [
      { label: "Sprint Velocity", value: "+31%" },
      { label: "Sync Latency", value: "<45ms" },
      { label: "Team Adoption", value: "98%" },
    ],
    featured: true,
    image: "/img/projects/task-manager.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "hospital-hms-system",
    title: "Hospital Management System (HMS) & Telemedicine",
    slug: "hospital-hms-system",
    clientIndustry: "Healthcare & Life Sciences",
    category: "Healthcare",
    shortDescription:
      "Comprehensive hospital operating system covering EHR patient charts, doctor appointments, and pharmacy billing.",
    fullOverview:
      "A complete healthcare operations suite deployed in multi-specialty clinics and hospitals. Coordinates patient registration, OPD/IPD admissions, doctor consultation queues, lab report uploads, and pharmacy inventory.",
    challenge:
      "Paper-based patient folders and disconnected billing systems created long patient wait times, billing discrepancies, and delayed emergency consultations.",
    solution:
      "Built a secure, role-based medical software suite ensuring HIPAA compliance, encrypted patient records, digital prescription generation, and automated insurance claims.",
    keyFeatures: [
      "Electronic Health Records (EHR) with ICD-10 medical coding",
      "OPD/IPD patient admission and bed occupancy visualization",
      "Doctor consultation queue with digital prescription pads",
      "Integrated pharmacy POS with batch and expiry tracking",
      "Telemedicine HD video consultations with secure in-call chat",
    ],
    techStack: ["Next.js", "TypeScript", "Python FastAPI", "PostgreSQL (Encrypted)", "WebRTC"],
    metrics: [
      { label: "Wait Times", value: "-58%" },
      { label: "Billing Accuracy", value: "99.9%" },
      { label: "Daily OPD Ingestion", value: "3,500+" },
    ],
    featured: true,
    image: "/img/projects/hospital-hms.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "school-erp-suite",
    title: "Adaptive School & Institute ERP Suite",
    slug: "school-institute-erp",
    clientIndustry: "Education & EdTech",
    category: "EdTech",
    shortDescription:
      "Unified educational institute operating system featuring fee management, biometric attendance, and student report cards.",
    fullOverview:
      "An enterprise-scale education ERP engineered for schools, colleges, and training institutes. Manages student admissions, fee payment gateway integration, biometric RFID student attendance, teacher timetables, and report cards.",
    challenge:
      "Manual fee accounting, paper report cards, and lack of parent communication led to fee collection delays and administrative bottlenecks during admission cycles.",
    solution:
      "Created an integrated cloud ERP with parent/student mobile apps, automated fee invoice generation with online payment links, and biometric attendance SMS alerts.",
    keyFeatures: [
      "Student admission lifecycle and digital document verification",
      "Automated fee collection with UPI, Net Banking, and Card gateways",
      "Biometric & RFID student attendance integration with parent SMS",
      "Online gradebook, exam schedule, and automated report card generator",
      "Library book cataloging and RFID borrowing management",
    ],
    techStack: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Redis", "Tailwind CSS"],
    metrics: [
      { label: "Fee On-Time Rate", value: "96.4%" },
      { label: "Admin Workload", value: "-65%" },
      { label: "Active Students", value: "25,000+" },
    ],
    featured: true,
    image: "/img/projects/school-erp.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "enterprise-crm-platform",
    title: "Omni-Channel CRM & Lead Automation Platform",
    slug: "omnichannel-crm-automation",
    clientIndustry: "Enterprise Sales & Marketing",
    category: "AI & Automation",
    shortDescription:
      "Smart customer relationship management system with automated lead enrichment, deal stages, and email sequences.",
    fullOverview:
      "A tailored CRM platform built to replace high-cost SaaS tools. Automates lead capture across web forms, WhatsApp, and phone calls, applies AI lead scoring, and triggers automated nurturing email sequences.",
    challenge:
      "Sales teams missed high-intent inbound leads due to slow manual assignment and lacked centralized visibility across active pipeline stages.",
    solution:
      "Engineered an automated lead routing engine with round-robin salesperson assignment, real-time activity timelines, and executive revenue forecasting.",
    keyFeatures: [
      "Multi-channel lead ingestion (Web, WhatsApp, Email, Phone)",
      "AI-driven lead qualification and priority scoring",
      "Visual drag-and-drop deal stage pipeline manager",
      "Automated email sequence drip campaigns and open tracking",
      "Executive revenue forecasting and sales rep KPI leaderboards",
    ],
    techStack: ["Next.js 15", "Python", "PostgreSQL", "Redis", "Tailwind CSS", "Chart.js"],
    metrics: [
      { label: "Lead Response Time", value: "<2 Mins" },
      { label: "Pipeline Velocity", value: "+44%" },
      { label: "Closed Deals", value: "+28%" },
    ],
    featured: false,
    image: "/img/projects/enterprise-crm.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "hrms-payroll-suite",
    title: "HRMS & Automated Payroll Management Suite",
    slug: "hrms-payroll-system",
    clientIndustry: "Human Resources & Enterprise Operations",
    category: "Enterprise SaaS",
    shortDescription:
      "Enterprise human resource management platform with biometric check-in sync, leave workflows, and 1-click payroll.",
    fullOverview:
      "A complete HRMS application engineered for mid-to-large enterprises. Handles employee onboarding, biometric time tracking, tax deductions, compliance filings, and 1-click bank salary disbursements.",
    challenge:
      "Manual monthly payroll calculations took 6 business days with high risk of tax withholding miscalculations and leave balance discrepancies.",
    solution:
      "Designed an automated payroll calculation engine integrating biometric machine logs, statutory PF/ESI/TDS tax deductions, and automated digital payslip delivery.",
    keyFeatures: [
      "Self-service employee portal for leave requests and payslips",
      "Biometric hardware API integration for real-time attendance",
      "Automated statutory tax deductions (TDS, PF, ESI, Gratuity)",
      "1-click batch direct bank transfer file generation",
      "Employee performance review and appraisal milestone tracker",
    ],
    techStack: ["Next.js", "Java Spring Boot", "PostgreSQL", "Docker", "Tailwind CSS"],
    metrics: [
      { label: "Payroll Processing", value: "30 Mins (was 6 days)" },
      { label: "Tax Filing Accuracy", value: "100%" },
      { label: "Active Employees", value: "8,500+" },
    ],
    featured: false,
    image: "/img/projects/hrms-payroll.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "restaurant-pos-engine",
    title: "Smart Restaurant POS & Kitchen Display Engine",
    slug: "restaurant-pos-engine",
    clientIndustry: "Food & Beverage / Hospitality",
    category: "Web Application",
    shortDescription:
      "High-speed point of sale terminal with Kitchen Order Ticket (KOT) sync, table layout map, and delivery integrations.",
    fullOverview:
      "Designed for busy restaurant chains and cafes. Features offline-capable fast checkout, touch-friendly order entry, kitchen display screens (KDS), split billing, and inventory recipe depletion.",
    challenge:
      "During peak meal rushes, paper order slips caused kitchen mix-ups, slow table turnover, and unrecorded ingredient wastage.",
    solution:
      "Developed a sub-second touch POS that routes order tickets instantly to respective kitchen stations over local network WebSockets even during internet drops.",
    keyFeatures: [
      "Offline-first PWA architecture with local database sync",
      "Real-time visual table management and seat occupancy map",
      "Direct Kitchen Display System (KDS) and thermal printer integration",
      "Dynamic split-billing, tips, and QR digital menu ordering",
      "Raw ingredient recipe mapping with automatic stock deduction",
    ],
    techStack: ["Next.js", "React PWA", "Node.js", "WebSockets", "IndexedDB", "PostgreSQL"],
    metrics: [
      { label: "Order Ticket Speed", value: "<0.8s" },
      { label: "Table Turnover", value: "+22%" },
      { label: "Stock Wastage", value: "-35%" },
    ],
    featured: false,
    image: "/img/projects/restaurant-pos.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "ai-neural-pipeline",
    title: "Neural Vector AI & Autonomous Agent Pipeline",
    slug: "ai-neural-pipeline",
    clientIndustry: "Applied AI & Automation",
    category: "AI & Automation",
    shortDescription:
      "Production-grade RAG and autonomous LLM agent workflow executing multi-step operations across enterprise systems.",
    fullOverview:
      "An advanced cognitive automation engine built for enterprise clients. Combines high-density vector retrieval with multi-agent tool execution to autonomously resolve customer tickets, reconcile accounting records, and generate verified reports.",
    challenge:
      "High-volume customer support tickets and document verification required human intervention, leading to 24-hour turnaround times and escalating support payroll.",
    solution:
      "Engineered an autonomous agent system using LangGraph and Qdrant vector storage with strict confidence thresholds and human approval safeguards.",
    keyFeatures: [
      "Autonomous tool-calling agent with external API execution",
      "Hybrid dense-sparse vector search across enterprise knowledge bases",
      "Strict hallucination prevention guards and schema output validation",
      "Human-in-the-loop review queue for edge-case queries",
      "Full cryptographic audit logging of all AI reasoning steps",
    ],
    techStack: ["Python", "FastAPI", "LangChain", "Qdrant Vector DB", "Next.js", "Claude 3.5"],
    metrics: [
      { label: "Resolution Speed", value: "14s (was 24h)" },
      { label: "Autonomous Rate", value: "86%" },
      { label: "Output Precision", value: "99.2%" },
    ],
    featured: false,
    image: "/img/projects/ai-neural.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "logistics-fleet-cloud",
    title: "LogiTrack Autonomous Fleet & Supply Chain",
    slug: "logitrack-fleet-automation",
    clientIndustry: "Logistics & Supply Chain",
    category: "Logistics",
    shortDescription:
      "Real-time fleet telemetry, predictive maintenance, and autonomous delivery route optimization engine.",
    fullOverview:
      "An enterprise-scale logistics management portal handling real-time GPS telemetry from 4,500+ commercial vehicles. Features automated dispatching algorithms that factor in live traffic, weather data, fuel economy, and driver rest mandates.",
    challenge:
      "Fragmented third-party GPS trackers and spreadsheet dispatching caused empty return legs, delayed shipments, and inefficient fuel usage across regional freight hubs.",
    solution:
      "We designed a high-concurrency event-driven platform capable of processing over 12,000 GPS events per second via Kafka and TimescaleDB, paired with an algorithmic routing engine.",
    keyFeatures: [
      "Dynamic multi-stop dispatch route optimization",
      "Real-time geo-fencing and automatic checkpoint logging",
      "Predictive engine wear analysis from OBD-II telemetry",
      "Driver mobile PWA with offline signature capture",
      "Executive fuel consumption and carbon footprint reporting",
    ],
    techStack: ["React", "Next.js", "Go Microservices", "Apache Kafka", "TimescaleDB", "Mapbox GL"],
    metrics: [
      { label: "Fuel Expenses", value: "-22%" },
      { label: "On-Time Deliveries", value: "98.7%" },
      { label: "Telemetry Speed", value: "12k evt/s" },
    ],
    featured: false,
    image: "/img/projects/logistics-fleet.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
  {
    id: "fintech-guard-engine",
    title: "FinOptix AI Anomaly & Fraud Guard",
    slug: "finoptix-fraud-detection",
    clientIndustry: "FinTech & Banking",
    category: "FinTech",
    shortDescription:
      "Sub-millisecond financial fraud detection engine and regulatory transaction surveillance suite.",
    fullOverview:
      "FinOptix delivers real-time risk scoring and anomaly detection for high-volume digital payment gateways. The architecture ingests transaction streams, evaluates statistical deviations against historical behavioral baselines, and flags suspicious activity within 15 milliseconds.",
    challenge:
      "Rising card-not-present fraud attempts and stringent anti-money laundering regulations demanded an automated system capable of evaluating thousands of payments per second without increasing checkout friction for genuine users.",
    solution:
      "Built a low-latency scoring pipeline utilizing in-memory Redis cluster caching, XGBoost classification models, and an interactive analyst investigation dashboard.",
    keyFeatures: [
      "Sub-15ms transaction risk scoring pipeline",
      "Graph database fraud-ring association visualization",
      "Customizable rule builder for compliance officers",
      "Automated SAR (Suspicious Activity Report) generation",
      "Multi-currency reconciliation and ledger verification",
    ],
    techStack: ["Next.js", "Python", "Redis Enterprise", "Neo4j Graph DB", "Docker", "Tailwind CSS"],
    metrics: [
      { label: "Fraud Reduction", value: "79%" },
      { label: "Scoring Latency", value: "<14ms" },
      { label: "False Positive Rate", value: "<0.08%" },
    ],
    featured: false,
    image: "/img/projects/fintech-guard.jpg",
    projectUrl: "https://www.xpertwebsolution.com/",
    liveStatus: "Active Production",
  },
];
