export interface TechItem {
  name: string;
  category: "AI & Machine Learning" | "Frontend Architecture" | "Backend & Microservices" | "Databases & Storage" | "Cloud & DevOps";
  level: string;
  description: string;
}

export const TECH_STACK: TechItem[] = [
  // AI & Machine Learning
  { name: "Agentic AI & Swarms", category: "AI & Machine Learning", level: "Production", description: "Multi-agent autonomous goal execution, dynamic tool orchestration, and memory loops." },
  { name: "OpenAI & Anthropic Claude", category: "AI & Machine Learning", level: "Production", description: "Enterprise RAG, function calling, reasoning models, and strict output schemas." },
  { name: "LangChain & LangGraph", category: "AI & Machine Learning", level: "Production", description: "Stateful agent graphs, cyclical reflection pipelines, and human-in-the-loop triggers." },
  { name: "pgvector & Vector Databases", category: "AI & Machine Learning", level: "Production", description: "Dense vector embeddings, hybrid keyword reranking, and sub-10ms similarity search." },
  { name: "PyTorch & HuggingFace", category: "AI & Machine Learning", level: "Production", description: "Domain model adaptation, fine-tuning, and optimized on-premise inference." },
  { name: "Document OCR & Vision LLMs", category: "AI & Machine Learning", level: "Production", description: "Multi-modal invoice, bill of lading, and handwriting structured extraction." },

  // Frontend Architecture
  { name: "Next.js 15 (App Router)", category: "Frontend Architecture", level: "Production", description: "React Server Components, streaming SSR, Edge middleware, and sub-second navigation." },
  { name: "React 19 & TypeScript", category: "Frontend Architecture", level: "Production", description: "Strict static typing, concurrent hooks, server actions, and component reusability." },
  { name: "JavaScript (Modern ESNext)", category: "Frontend Architecture", level: "Production", description: "High-performance vanilla and asynchronous browser scripting standards." },
  { name: "Tailwind CSS", category: "Frontend Architecture", level: "Production", description: "Utility-first, responsive, zero-runtime styling with custom dark design tokens." },
  { name: "Framer Motion", category: "Frontend Architecture", level: "Production", description: "GPU-accelerated micro-interactions, smooth page transitions, and interactive physics." },
  { name: "WebSockets & Real-Time Sync", category: "Frontend Architecture", level: "Production", description: "Sub-50ms bidirectional state synchronization for dashboards and live collaborative tools." },

  // Backend & Microservices
  { name: "Node.js & Express", category: "Backend & Microservices", level: "Production", description: "High-throughput asynchronous event loops, API gateways, and microservices." },
  { name: "Python & FastAPI", category: "Backend & Microservices", level: "Production", description: "High-performance asynchronous REST endpoints for AI, data pipelines, and scientific math." },
  { name: "PHP (Modern 8.x & Laravel)", category: "Backend & Microservices", level: "Production", description: "Enterprise web backends, high-speed monolithic platforms, and resilient API architectures." },
  { name: "Go (Golang)", category: "Backend & Microservices", level: "Production", description: "Ultra-low-latency network services, worker pools, and parallel concurrency." },
  { name: "RESTful & GraphQL APIs", category: "Backend & Microservices", level: "Production", description: "Strict OpenAPI / Swagger contracts, rate limiting, and type-safe payloads." },
  { name: "Microservices Architecture", category: "Backend & Microservices", level: "Production", description: "Decoupled domain services communicating via fast JSON and internal message buses." },

  // Databases & Storage
  { name: "PostgreSQL & pgvector", category: "Databases & Storage", level: "Production", description: "ACID-compliant relational engine with JSONB indexes and AI vector embeddings." },
  { name: "MySQL & MariaDB", category: "Databases & Storage", level: "Production", description: "Battle-tested relational storage, high-speed read replicas, and clustered indexing." },
  { name: "Redis Enterprise", category: "Databases & Storage", level: "Production", description: "In-memory caching, pub/sub messaging queues, distributed rate limiters, and sessions." },
  { name: "MongoDB", category: "Databases & Storage", level: "Production", description: "High-flexibility document storage for dynamic catalogs and unstructured event feeds." },
  { name: "Prisma & Drizzle ORM", category: "Databases & Storage", level: "Production", description: "End-to-end type-safe schema migrations, relation queries, and automated seeding." },

  // Cloud & DevOps
  { name: "Linux Server Administration", category: "Cloud & DevOps", level: "Production", description: "Ubuntu/Debian server hardening, systemd daemon management, UFW firewall, and Nginx." },
  { name: "Docker Containerization", category: "Cloud & DevOps", level: "Production", description: "Lightweight, reproducible multi-stage Docker builds and docker-compose configurations." },
  { name: "Cloud Platforms (AWS & GCP)", category: "Cloud & DevOps", level: "Production", description: "Scalable compute, managed databases, object storage, VPC networks, and CloudWatch." },
  { name: "High-Speed NVMe Cloud Hosting", category: "Cloud & DevOps", level: "Production", description: "Dedicated NVMe SSD server instances, 99.95% uptime SLAs, and automated daily backups." },
  { name: "CI/CD & Automated Testing", category: "Cloud & DevOps", level: "Production", description: "GitHub Actions automated pipelines, zero-downtime deployment, and test validation." },
];
