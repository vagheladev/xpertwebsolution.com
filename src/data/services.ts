import { Service } from "@/types";

export const SERVICES: Service[] = [
  {
    id: "generative-ai-agentic-workflows",
    title: "Generative AI & Autonomous Agentic Workflows",
    category: "ai",
    shortDescription:
      "Self-directed AI agents that execute complex multi-step tasks, invoke enterprise APIs, and automate operational bottlenecks.",
    fullDescription:
      "We build production-ready autonomous agentic architectures using LangGraph, CrewAI, and Claude 3.5 Sonnet. Our agents read emails, extract structured entities, execute database mutations, reconcile discrepancies across ERP systems, and escalate edge cases through human-in-the-loop review gates.",
    iconName: "BrainCircuit",
    image: "/img/services/generative-ai.jpg",
    capabilities: [
      "Autonomous Multi-Agent Task Delegation",
      "Dynamic Function Calling & API Invocation",
      "Stateful Memory Graphs & Cyclic Execution",
      "Human-in-the-Loop Review & Sign-Off Checkpoints",
      "Cryptographic Audit Logging of Model Reasoning",
      "Cost-Optimized Batch Token Routing",
    ],
    businessBenefits: [
      "24/7 autonomous workflow execution without operational fatigue",
      "85% reduction in manual cross-tool data transcription",
      "Seamless integration between legacy ERPs and modern software",
      "Linear capability scaling without exponential headcount costs",
    ],
    techStack: ["LangGraph", "Claude 3.5", "OpenAI Assistants", "Temporal.io", "Python FastAPI", "Redis"],
    featured: true,
  },
  {
    id: "enterprise-rag-vector-engineering",
    title: "Enterprise RAG & Proprietary Knowledge Engineering",
    category: "ai",
    shortDescription:
      "Context-grounded Retrieval-Augmented Generation architectures with strict zero-hallucination policies and private VPC security.",
    fullDescription:
      "Turn your organization's unstructured documents, contracts, and databases into a secure, instantaneous conversational intelligence engine. We vectorize proprietary repositories into high-density vector databases and enforce hybrid semantic-keyword ranking with strict privacy boundaries.",
    iconName: "Cpu",
    image: "/img/services/enterprise-rag.jpg",
    capabilities: [
      "Hybrid Vector + BM25 Sparse Search Retrieval",
      "Context-Boundary Semantic Chunking & Metadata Tagging",
      "Automated Re-ranking & Context Compression",
      "Multi-Tenant Partitioned Vector Storage",
      "PII Scrubbing & Regulatory Redaction Guards",
      "Sub-200ms Query Inference Latencies",
    ],
    businessBenefits: [
      "Instant, verified answers grounded strictly in company documentation",
      "Zero model hallucinations via rigorous citation guards",
      "Data confidentiality with on-premise or private AWS/Azure VPC deployment",
      "90% reduction in research time for legal, finance, and technical teams",
    ],
    techStack: ["Qdrant", "Pinecone", "LlamaIndex", "HuggingFace", "PostgreSQL pgvector", "Python"],
    featured: true,
  },
  {
    id: "custom-llm-fine-tuning-inference",
    title: "Custom LLM Fine-Tuning & Local Inference Engineering",
    category: "ai",
    shortDescription:
      "Domain-adapted open-source LLMs fine-tuned on proprietary data, deployed on dedicated GPU clusters for full data sovereignty.",
    fullDescription:
      "When public cloud AI models are unsuitable due to privacy, compliance, or recurring API expenses, we fine-tune open-weights models (Llama 3, Mistral, Qwen) using LoRA and QLoRA. We deploy them on dedicated private cloud or on-premise hardware using vLLM for high-throughput inference.",
    iconName: "Terminal",
    image: "/img/services/llm-finetuning.jpg",
    capabilities: [
      "Supervised Fine-Tuning (SFT) & Direct Preference Optimization (DPO)",
      "Quantization (AWQ / GPTQ) for Minimal VRAM Footprints",
      "vLLM & TensorRT-LLM Continuous Batching Serving",
      "Private Air-Gapped GPU Cluster Deployment",
      "Domain-Specific Vocabulary & Tokenizer Customization",
      "Automated Benchmark Evaluation Suites",
    ],
    businessBenefits: [
      "100% data sovereignty with zero third-party API exposure",
      "60-80% savings on recurring token billing at enterprise scale",
      "Sub-15ms time-to-first-token inference speed",
      "Complete ownership of proprietary model weights as intellectual property",
    ],
    techStack: ["PyTorch", "vLLM", "HuggingFace PEFT", "NVIDIA CUDA", "Docker", "Triton Server"],
    featured: true,
  },
  {
    id: "fullstack-nextjs15-modernization",
    title: "Full-Stack Next.js 15 & Scalable Web Architecture",
    category: "web",
    shortDescription:
      "Ultra-fast web platforms engineered with Next.js 15 App Router, React 19, Server Components, and Edge global caching.",
    fullDescription:
      "We replace sluggish monolithic web portals and legacy WordPress CMS stacks with cutting-edge Next.js 15 headless architectures. Featuring sub-second Core Web Vitals, progressive streaming SSR with Suspense, and edge-computed personalization.",
    iconName: "Globe",
    image: "/img/services/nextjs-web.jpg",
    capabilities: [
      "React Server Components & Server Actions Architecture",
      "Streaming SSR with Granular Suspense Boundaries",
      "Edge Middleware for Instant Geo-Routing & Auth",
      "Tailwind CSS Design Systems & Micro-Interactions",
      "Headless CMS Integration (Sanity, Strapi, Payload)",
      "Perfect 95+ Core Web Vitals Lighthouse Optimization",
    ],
    businessBenefits: [
      "Sub-400ms time to interactive (TTI) worldwide",
      "Higher conversion rates from frictionless mobile experiences",
      "Immunity from common CMS security vulnerabilities",
      "Global CDN edge caching handling tens of thousands of concurrent visitors",
    ],
    techStack: ["Next.js 15", "React 19", "TypeScript", "Tailwind CSS", "Vercel Edge", "tRPC"],
    featured: true,
  },
  {
    id: "computer-vision-multimodal-ocr",
    title: "Computer Vision & Multi-Modal Document Extraction",
    category: "ai",
    shortDescription:
      "Automated invoice processing, ID verification, industrial defect scanning, and multi-modal sensory analysis.",
    fullDescription:
      "Extract structured data from complex tables, handwritten invoices, and shipping bills with 99%+ precision. We develop multi-modal vision pipelines that combine deep learning OCR with LLM schema validators to convert physical paperwork into automated database entries.",
    iconName: "Sparkles",
    image: "/img/services/computer-vision.jpg",
    capabilities: [
      "Multi-Modal Vision LLM Parsing (GPT-4o / Claude 3.5 Sonnet)",
      "High-Accuracy Table & Spatial Key-Value Extraction",
      "Automated 3-Way Matching for Invoices & Purchase Orders",
      "ID Verification & Document Fraud Detection",
      "Industrial Camera Image Anomaly & Defect Scanning",
      "Batch Multi-Page PDF Processing Pipeline",
    ],
    businessBenefits: [
      "Instant automated invoice matching and ERP ingestion",
      "Elimination of manual document verification backlog",
      "Zero manual data entry errors into accounting software",
      "Real-time fraud identification on submitted documents",
    ],
    techStack: ["OpenCV", "Tesseract", "Vision Transformers", "FastAPI", "Python", "Docker"],
    featured: false,
  },
  {
    id: "enterprise-saas-cloud-erp",
    title: "Enterprise SaaS & Custom Cloud ERP Systems",
    category: "enterprise",
    shortDescription:
      "Mission-critical operations portals, custom ERP suites, multi-tenant SaaS platforms, and internal tools.",
    fullDescription:
      "We engineer custom enterprise resource planning platforms that connect procurement, inventory, assembly line tracking, HRMS, and accounting into one synchronized real-time control room. Built for high-volume transactions, role-based security, and strict audit compliance.",
    iconName: "Building2",
    image: "/img/services/cloud-erp.jpg",
    capabilities: [
      "Granular Role-Based & Attribute-Based Access Control (RBAC/ABAC)",
      "Multi-Tenant SaaS Data Partitioning",
      "Enterprise Single Sign-On (SAML 2.0 / OAuth2 / Okta)",
      "High-Volume Data Grids with Virtualized Scrolling",
      "Immutable Cryptographic Audit Trail Logging",
      "Legacy Database Synchronization & ETL Pipelines",
    ],
    businessBenefits: [
      "Replaces multiple costly per-seat SaaS subscriptions with proprietary IP",
      "Unified operational visibility across all departments",
      "Automated compliance reporting ready for regulatory audits",
      "Scalable infrastructure capable of managing millions of transaction records",
    ],
    techStack: ["Next.js", "Java Spring Boot", "Go", "PostgreSQL", "Kafka", "Docker"],
    featured: false,
  },
  {
    id: "healthcare-regulated-software",
    title: "Healthcare & Regulated Industry Software",
    category: "enterprise",
    shortDescription:
      "HIPAA-aligned digital health portals, HL7/FHIR EHR interoperability, telemedicine, and clinical assistance tools.",
    fullDescription:
      "Software for healthcare and regulated industries requires rigorous architectural discipline. We design digital health solutions that respect patient confidentiality, encrypt Protected Health Information (PHI) at rest and in transit, and connect seamlessly to legacy hospital EHRs.",
    iconName: "HeartPulse",
    image: "/img/services/healthcare-software.jpg",
    capabilities: [
      "HIPAA & GDPR Architectural Compliance",
      "HL7 / FHIR Standards Integration with Major EHRs",
      "Sub-Second WebRTC Encrypted Telemedicine Video Rooms",
      "Clinical Progress Note Synthesis & ICD-10 Coding",
      "Pharmacy E-Prescription & Expiry Batch Management",
      "Encrypted Multi-Factor Clinical Sign-Off Trails",
    ],
    businessBenefits: [
      "Guaranteed audit readiness for healthcare regulatory authorities",
      "68% reduction in physician clinical documentation hours",
      "Zero patient data leaks with end-to-end cryptographic boundaries",
      "Seamless communication between outpatient clinics and hospital labs",
    ],
    techStack: ["Next.js", "Python FastAPI", "PostgreSQL (Encrypted)", "WebRTC", "Docker", "AWS Health"],
    featured: false,
  },
  {
    id: "database-distributed-api-architecture",
    title: "Database Architecture, Sharding & Distributed APIs",
    category: "cloud",
    shortDescription:
      "High-throughput REST, GraphQL & gRPC APIs, distributed database sharding, and sub-10ms in-memory cache clusters.",
    fullDescription:
      "The foundation of every resilient digital platform is its data layer. We design normalized database schemas, write distributed query optimization plans, configure Redis enterprise clusters, and construct resilient API gateways that handle surges in peak traffic with zero degradation.",
    iconName: "Database",
    image: "/img/services/database-api.jpg",
    capabilities: [
      "Relational (PostgreSQL) Sharding & Partitioning",
      "High-Velocity Time-Series Telemetry (TimescaleDB)",
      "Sub-10ms In-Memory Caching Strategies with Redis",
      "gRPC & Protocol Buffers Internal Microservice Fabric",
      "GraphQL Federation & Unified API Gateways",
      "Automated Disaster Recovery & Replication Clustering",
    ],
    businessBenefits: [
      "Sub-50ms API response times even during 10x traffic surges",
      "Zero data loss with automated cross-region replication",
      "Substantial cloud infrastructure cost reduction through indexing",
      "Clear, type-safe OpenAPI contracts for internal developer teams",
    ],
    techStack: ["PostgreSQL", "Redis Enterprise", "TimescaleDB", "GraphQL", "gRPC", "Docker"],
    featured: false,
  },
  {
    id: "cloud-devops-sre-security",
    title: "Cloud Infrastructure, DevOps & 24/7 SRE Support",
    category: "cloud",
    shortDescription:
      "Immutable Terraform infrastructure-as-code, zero-downtime CI/CD pipelines, container orchestration, and 24/7 SRE monitoring.",
    fullDescription:
      "We design automated cloud infrastructure with proactive error monitoring and recovery across AWS, Google Cloud, and private datacenters. From Kubernetes clusters and auto-scaling serverless functions to zero-trust networks and automated vulnerability scanning, we keep your digital products online 24/7/365.",
    iconName: "ShieldCheck",
    image: "/img/services/cloud-devops.jpg",
    capabilities: [
      "Infrastructure-as-Code (IaC) with Terraform & Ansible",
      "Docker Containerization & Kubernetes (EKS/GKE) Orchestration",
      "Automated GitHub Actions CI/CD with Preview Deployments",
      "24/7 SRE Monitoring with Prometheus & Grafana Telemetry",
      "Zero-Trust Cloudflare Network Architecture & WAF Protection",
      "Automated OWASP Security Audits & Vulnerability Patching",
    ],
    businessBenefits: [
      "99.99% high-availability service level uptime guarantees",
      "Instant rollback capabilities in the event of deployment issues",
      "30-50% savings on unnecessary idle cloud infrastructure billing",
      "Comprehensive disaster recovery playbooks and operational runbooks",
    ],
    techStack: ["AWS", "Terraform", "Docker", "Kubernetes", "GitHub Actions", "Cloudflare"],
    featured: false,
  },
];
