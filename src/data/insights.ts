export interface InsightArticle {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  date: string;
  readTime: string;
  author: string;
  authorRole: string;
  image: string;
  tags: string[];
  featured?: boolean;
  content?: string[];
}

export const INSIGHTS: InsightArticle[] = [
  {
    id: "agentic-ai-swarms-enterprise-2025",
    slug: "agentic-ai-swarms-enterprise-2025",
    title: "Architecting Autonomous Multi-Agent Swarms for Complex Enterprise Workflows",
    summary:
      "A deep dive into decomposing monolithic business processes into cooperative agent graphs with state persistence, JSON schema tool calling, and human-in-the-loop escalation.",
    category: "Agentic AI",
    date: "November 2024",
    readTime: "7 min read",
    author: "Senior AI Architect",
    authorRole: "Xpert Web Solution",
    image: "/img/insights/agentic-ai.jpg",
    tags: ["Agentic AI", "LangGraph", "Tool Calling", "Autonomous Systems"],
    featured: true,
    content: [
      "Traditional deterministic software breaks down when confronted with unstructured, non-linear workflows. Enter Agentic AI: systems that combine reasoning models with executable tools to iteratively solve multifaceted business goals.",
      "In our client deployments across logistics and fintech, we have seen that single-agent architectures frequently stall when context windows expand. By implementing a multi-agent swarm architecture — separating roles into Ingestion Agents, Verification Agents, and Execution Agents — errors drop by over 80%.",
      "Crucially, enterprise production systems must enforce deterministic tool calling schemas. When an agent calls an ERP or banking API, responses must adhere strictly to JSON Schema standards, backed by cryptographic audit logging.",
    ],
  },
  {
    id: "zero-hallucination-enterprise-rag",
    slug: "zero-hallucination-enterprise-rag",
    title: "Zero-Hallucination Enterprise RAG: Hybrid Vector Search & Re-Ranking Pipelines",
    summary:
      "How to combine pgvector dense embeddings with BM25 sparse keyword search and cross-encoder re-ranking to deliver grounded, fully auditable answers from 100,000+ internal documents.",
    category: "Enterprise AI & RAG",
    date: "October 2024",
    readTime: "6 min read",
    author: "Core ML Engineer",
    authorRole: "Xpert Web Solution",
    image: "/img/insights/enterprise-rag.jpg",
    tags: ["RAG", "pgvector", "Vector Search", "LLMs", "Enterprise AI"],
    featured: true,
    content: [
      "Naive retrieval-augmented generation (RAG) fails in production because raw vector similarity often pulls semantically similar text that misses critical numerical parameters, dates, or negative clauses.",
      "Our enterprise RAG stack leverages a dual-retrieval pipeline: dense vector embeddings via OpenAI or BGE models combined with BM25 lexical keyword matching directly in PostgreSQL using pgvector.",
      "Results are then passed through a cross-encoder re-ranker before being fed into the LLM context window. Every generated answer includes exact file and line citation tokens, providing 100% auditability for legal and financial compliance.",
    ],
  },
  {
    id: "nextjs-15-turbopack-enterprise-scale",
    slug: "nextjs-15-turbopack-enterprise-scale",
    title: "Scaling Next.js App Router for High-Concurrency Multi-Tenant Enterprise Platforms",
    summary:
      "Engineering sub-second page delivery using React Server Components, Streaming SSR, Edge Middleware tenant routing, and optimized PostgreSQL connection pooling.",
    category: "Web Engineering",
    date: "September 2024",
    readTime: "5 min read",
    author: "Principal Full-Stack Architect",
    authorRole: "Xpert Web Solution",
    image: "/img/insights/nextjs-architecture.jpg",
    tags: ["Next.js", "React", "TypeScript", "Performance", "Cloud Architecture"],
    featured: true,
    content: [
      "Modern enterprise web platforms cannot afford heavy client-side JavaScript bundles that choke mobile devices. Next.js App Router and React Server Components allow us to render complex data tables and analytics on the server while streaming interactive islands to the client.",
      "By isolating database queries to server components and utilizing edge caching headers, time-to-first-byte (TTFB) drops below 120ms globally.",
      "Furthermore, multi-tenant sub-domain routing handled inside Edge Middleware completely eliminates application-level tenant resolution overhead.",
    ],
  },
];
