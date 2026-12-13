import { queryDb, executeDb } from "@/lib/db";
import {
  Article,
  ArticleInput,
  ArticleSettings,
  ArticleFaqItem,
  ArticleInternalLinkItem,
  ArticleStatus,
} from "@/types/insights";

function formatMySqlDateTime(dateStr?: string | Date | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 19).replace("T", " ");
}

/**
 * Initializes all 6 MySQL tables for AI Blog & Technology Insights System.
 */
export async function initInsightsTables(): Promise<void> {
  // 1. articles
  await executeDb(`
    CREATE TABLE IF NOT EXISTS articles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      slug VARCHAR(255) NOT NULL UNIQUE,
      title VARCHAR(255) NOT NULL,
      summary TEXT NOT NULL,
      content LONGTEXT NOT NULL,
      topic_id INT NULL,
      category VARCHAR(100) NOT NULL,
      read_time VARCHAR(50) NOT NULL DEFAULT '6 min read',
      cover_image VARCHAR(255) NOT NULL,
      cover_image_alt VARCHAR(255) NOT NULL,
      author_name VARCHAR(100) NOT NULL DEFAULT 'Xpert Web Solution Research Team',
      author_role VARCHAR(100) NOT NULL DEFAULT 'Senior Technical Architect',
      reviewed_by VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela',
      reviewer_role VARCHAR(100) NOT NULL DEFAULT 'Founder & Project Lead',
      status ENUM('draft', 'pending_review', 'approved', 'scheduled', 'published', 'rejected') NOT NULL DEFAULT 'draft',
      rejection_reason TEXT NULL,
      scheduled_at DATETIME NULL,
      published_at DATETIME NULL,
      primary_service_slug VARCHAR(150) NULL,
      target_audience VARCHAR(255) NULL,
      views_count INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_status (status),
      INDEX idx_category (category),
      INDEX idx_published (published_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 2. article_translations
  await executeDb(`
    CREATE TABLE IF NOT EXISTS article_translations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      article_id INT NOT NULL,
      locale ENUM('en', 'hi', 'gu') NOT NULL,
      title VARCHAR(255) NOT NULL,
      summary TEXT NOT NULL,
      content LONGTEXT NOT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_article_locale (article_id, locale),
      CONSTRAINT fk_article_trans FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 3. article_faqs
  await executeDb(`
    CREATE TABLE IF NOT EXISTS article_faqs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      article_id INT NOT NULL,
      question VARCHAR(255) NOT NULL,
      answer TEXT NOT NULL,
      order_index INT NOT NULL DEFAULT 0,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_article_faqs FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 4. article_internal_links
  await executeDb(`
    CREATE TABLE IF NOT EXISTS article_internal_links (
      id INT AUTO_INCREMENT PRIMARY KEY,
      article_id INT NOT NULL,
      anchor_text VARCHAR(255) NOT NULL,
      target_url VARCHAR(255) NOT NULL,
      service_slug VARCHAR(100) NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_article_links FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 5. article_ai_drafts
  await executeDb(`
    CREATE TABLE IF NOT EXISTS article_ai_drafts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      topic_id INT NULL,
      topic_title VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      raw_prompt TEXT NULL,
      generated_outline JSON NULL,
      generated_sections JSON NULL,
      status VARCHAR(50) NOT NULL DEFAULT 'completed',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // 6. article_settings
  await executeDb(`
    CREATE TABLE IF NOT EXISTS article_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      weekly_cadence INT NOT NULL DEFAULT 3,
      default_reviewer VARCHAR(100) NOT NULL DEFAULT 'Devsinh Vaghela, Founder & Project Lead',
      require_editorial_approval TINYINT(1) NOT NULL DEFAULT 1,
      auto_generate_drafts TINYINT(1) NOT NULL DEFAULT 1,
      enable_hi_translation TINYINT(1) NOT NULL DEFAULT 1,
      enable_gu_translation TINYINT(1) NOT NULL DEFAULT 1,
      default_cta_title VARCHAR(255) NOT NULL DEFAULT 'Ready to Engineer Your Enterprise AI or ERP Solution?',
      default_cta_description TEXT NOT NULL,
      default_cta_button_text VARCHAR(100) NOT NULL DEFAULT 'Schedule Architecture Consultation',
      default_cta_url VARCHAR(255) NOT NULL DEFAULT '/contact',
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
  `);

  // Seed default settings row if not present
  const settingsRows = await queryDb<any>("SELECT id FROM article_settings LIMIT 1");
  if (settingsRows.length === 0) {
    await executeDb(`
      INSERT INTO article_settings (
        id, weekly_cadence, default_reviewer, require_editorial_approval,
        auto_generate_drafts, enable_hi_translation, enable_gu_translation,
        default_cta_title, default_cta_description, default_cta_button_text, default_cta_url
      ) VALUES (
        1, 3, 'Devsinh Vaghela, Founder & Project Lead', 1,
        1, 1, 1,
        'Ready to Engineer Your Enterprise AI or ERP Solution?',
        'Consult directly with our project leads and AI engineers to design fault-tolerant, scalable software architectures tailored to your business goals.',
        'Schedule Architecture Consultation', '/contact'
      )
    `);
  }

  // Seed existing static insights if table is empty
  const articlesCount = await queryDb<any>("SELECT COUNT(*) as count FROM articles");
  if (articlesCount[0]?.count === 0) {
    const seedArticles = [
      {
        slug: "agentic-ai-swarms-enterprise-2025",
        title: "Architecting Autonomous Multi-Agent Swarms for Complex Enterprise Workflows",
        summary: "A deep dive into decomposing monolithic business processes into cooperative agent graphs with state persistence, JSON schema tool calling, and human-in-the-loop escalation.",
        content: `## Executive Summary
Traditional deterministic software breaks down when confronted with unstructured, non-linear workflows. Enter Agentic AI: systems that combine reasoning models with executable tools to iteratively solve multifaceted business goals.

## The Problem & Business Impact
In client deployments across logistics and fintech, single-agent architectures frequently stall as context windows expand. Without memory isolation and cyclic graphs, agents hallucinate parameters or loop indefinitely.

## Technical Architecture & State Graph
By implementing a multi-agent swarm architecture—separating responsibilities into Ingestion Agents, Verification Agents, and Execution Agents—errors drop by over 80%.

\`\`\`python
# LangGraph State Graph Definition
from typing import TypedDict, Annotated, List
from langgraph.graph import StateGraph, END

class AgentState(TypedDict):
    task: str
    context: List[str]
    is_valid: bool
    output: str

workflow = StateGraph(AgentState)
workflow.add_node("ingest", ingestion_agent)
workflow.add_node("verify", verification_agent)
workflow.add_node("execute", execution_agent)
\`\`\`

## Real-World Industry Use Cases
- **Pharmacy & Healthcare:** Automated batch verification and Schedule H1 prescription reconciliation.
- **Supply Chain:** Discrepancy resolution between bills of lading and physical pallet scans.

## Key Architectural Takeaways
1. Implement cyclic state machines instead of single-pass prompts.
2. Enforce strict JSON Schema validation on every tool call.
3. Keep human-in-the-loop escalation gates for high-value financial actions.`,
        category: "Agentic AI",
        read_time: "7 min read",
        cover_image: "/img/insights/agentic-ai.svg",
        cover_image_alt: "Multi-Agent System Architecture Diagram",
        primary_service_slug: "agentic-ai",
        status: "published",
        published_at: "2024-11-15 10:00:00",
        faqs: [
          { question: "What is the difference between single-agent and multi-agent swarms?", answer: "Multi-agent swarms isolate context into domain-specific nodes, preventing context dilution and allowing targeted self-correction loops." },
          { question: "How is tool safety guaranteed in enterprise agentic deployments?", answer: "All agent actions pass through deterministic JSON schema validators and require cryptographic token authorization." }
        ],
        internal_links: [
          { anchor_text: "Agentic AI Development Services", target_url: "/services/agentic-ai", service_slug: "agentic-ai" },
          { anchor_text: "Custom Software Engineering", target_url: "/services/custom-software", service_slug: "custom-software" }
        ]
      },
      {
        slug: "zero-hallucination-enterprise-rag",
        title: "Zero-Hallucination Enterprise RAG: Hybrid Vector Search & Re-Ranking Pipelines",
        summary: "How to combine pgvector dense embeddings with BM25 sparse keyword search and cross-encoder re-ranking to deliver grounded, fully auditable answers from 100,000+ internal documents.",
        content: `## Executive Summary
Naive retrieval-augmented generation (RAG) fails in production because raw vector similarity often pulls semantically similar text that misses critical numerical parameters, dates, or negative clauses.

## The Problem
Dense vector search alone cannot guarantee precise keyword matching required by legal and pharmaceutical regulations. Exact product names, drug codes, and statutory clauses require lexical precision.

## The Solution: Hybrid Search + Cross-Encoder Re-Ranking
Our enterprise RAG stack leverages a dual-retrieval pipeline: dense vector embeddings via BGE models combined with BM25 lexical keyword matching directly in PostgreSQL using pgvector.

\`\`\`sql
-- Hybrid Vector + Lexical Search Query
SELECT doc_id, content,
  (0.6 * (1 - (embedding <=> :query_vector))) +
  (0.4 * ts_rank_cd(to_tsvector('english', content), plainto_tsquery(:query_text))) AS score
FROM enterprise_documents
ORDER BY score DESC LIMIT 20;
\`\`\`

## Actionable Takeaways
1. Never rely on vector search alone for compliance-critical workloads.
2. Implement cross-encoder re-ranking to filter out semantic noise.
3. Embed verified source citations into every generated answer token.`,
        category: "Enterprise AI & RAG",
        read_time: "6 min read",
        cover_image: "/img/insights/enterprise-rag.svg",
        cover_image_alt: "Hybrid RAG Pipeline Architecture",
        primary_service_slug: "ai-automation",
        status: "published",
        published_at: "2024-10-25 11:30:00",
        faqs: [
          { question: "Why does hybrid search outperform pure vector search?", answer: "Hybrid search combines semantic similarity with lexical exact matching, preventing missed product SKUs, dates, and negative clauses." }
        ],
        internal_links: [
          { anchor_text: "AI Automation & Workflows", target_url: "/services/ai-automation", service_slug: "ai-automation" }
        ]
      },
      {
        slug: "nextjs-15-turbopack-enterprise-scale",
        title: "Next.js 15 Turbopack Architecture: Benchmarking High-Concurrency Enterprise Portals",
        summary: "Comprehensive benchmarks and architecture patterns for scaling Next.js 15 App Router applications handling 10,000+ concurrent requests with sub-100ms TTFB.",
        content: `## Executive Summary
Next.js 15 with Turbopack and React 19 brings asynchronous request APIs, Partial Prerendering (PPR), and compiler optimizations that fundamentally alter how enterprise web applications handle load.

## Architectural Optimizations
By leveraging server components for heavy data hydration while keeping interactive widgets localized to client leaf components, JavaScript bundle size transmitted over the wire drops by 45%.

## Production Benchmarks
In stress testing our enterprise portal deployments, migrating to Next.js 15 dynamic IO and PPR resulted in:
- 40% reduction in Cold Start TTFB
- 65% faster local development builds with Turbopack
- 99.8% cache hit ratios on ISR pages

## Actionable Takeaways
1. Adopt Partial Prerendering for static shells with dynamic data streams.
2. Isolate client components strictly to interactive leaves.
3. Enforce strict connection pooling in database client layers.`,
        category: "Web Engineering",
        read_time: "5 min read",
        cover_image: "/img/insights/web-perf.svg",
        cover_image_alt: "Next.js 15 Performance Metrics",
        primary_service_slug: "web-development",
        status: "published",
        published_at: "2024-09-18 09:00:00",
        faqs: [
          { question: "What is Partial Prerendering (PPR)?", answer: "PPR combines a prerendered static shell with dynamic server-streamed data holes in a single HTTP response." }
        ],
        internal_links: [
          { anchor_text: "Next.js & Full-Stack Modernization", target_url: "/services/web-development", service_slug: "web-development" }
        ]
      }
    ];

    for (const art of seedArticles) {
      const artId = await createArticle({
        title: art.title,
        slug: art.slug,
        summary: art.summary,
        content: art.content,
        category: art.category,
        read_time: art.read_time,
        cover_image: art.cover_image,
        cover_image_alt: art.cover_image_alt,
        author_name: "Xpert Web Solution Research Team",
        author_role: "Senior Technical Architect",
        reviewed_by: "Devsinh Vaghela",
        reviewer_role: "Founder & Project Lead",
        status: art.status as ArticleStatus,
        published_at: art.published_at,
        primary_service_slug: art.primary_service_slug,
        faqs: art.faqs,
        internal_links: art.internal_links,
      });

      // Seed English translation
      await executeDb(`
        INSERT INTO article_translations (article_id, locale, title, summary, content)
        VALUES (?, 'en', ?, ?, ?)
        ON DUPLICATE KEY UPDATE title=VALUES(title), summary=VALUES(summary), content=VALUES(content)
      `, [artId, art.title, art.summary, art.content]);
    }
  }
}

// ============================================================================
// SETTINGS
// ============================================================================

export async function getArticleSettings(): Promise<ArticleSettings> {
  const rows = await queryDb<any>("SELECT * FROM article_settings WHERE id = 1 LIMIT 1");
  if (rows.length === 0) {
    return {
      id: 1,
      weekly_cadence: 3,
      default_reviewer: "Devsinh Vaghela, Founder & Project Lead",
      require_editorial_approval: true,
      auto_generate_drafts: true,
      enable_hi_translation: true,
      enable_gu_translation: true,
      default_cta_title: "Ready to Engineer Your Enterprise AI or ERP Solution?",
      default_cta_description: "Consult directly with our project leads and AI engineers to design fault-tolerant, scalable software architectures tailored to your business goals.",
      default_cta_button_text: "Schedule Architecture Consultation",
      default_cta_url: "/contact",
      updated_at: new Date().toISOString(),
    };
  }
  const r = rows[0];
  return {
    ...r,
    require_editorial_approval: Boolean(r.require_editorial_approval),
    auto_generate_drafts: Boolean(r.auto_generate_drafts),
    enable_hi_translation: Boolean(r.enable_hi_translation),
    enable_gu_translation: Boolean(r.enable_gu_translation),
  };
}

export async function updateArticleSettings(settings: Partial<ArticleSettings>): Promise<void> {
  await executeDb(`
    UPDATE article_settings SET
      weekly_cadence = COALESCE(?, weekly_cadence),
      default_reviewer = COALESCE(?, default_reviewer),
      require_editorial_approval = COALESCE(?, require_editorial_approval),
      auto_generate_drafts = COALESCE(?, auto_generate_drafts),
      enable_hi_translation = COALESCE(?, enable_hi_translation),
      enable_gu_translation = COALESCE(?, enable_gu_translation),
      default_cta_title = COALESCE(?, default_cta_title),
      default_cta_description = COALESCE(?, default_cta_description),
      default_cta_button_text = COALESCE(?, default_cta_button_text),
      default_cta_url = COALESCE(?, default_cta_url),
      updated_at = NOW()
    WHERE id = 1
  `, [
    settings.weekly_cadence ?? null,
    settings.default_reviewer ?? null,
    settings.require_editorial_approval !== undefined ? (settings.require_editorial_approval ? 1 : 0) : null,
    settings.auto_generate_drafts !== undefined ? (settings.auto_generate_drafts ? 1 : 0) : null,
    settings.enable_hi_translation !== undefined ? (settings.enable_hi_translation ? 1 : 0) : null,
    settings.enable_gu_translation !== undefined ? (settings.enable_gu_translation ? 1 : 0) : null,
    settings.default_cta_title ?? null,
    settings.default_cta_description ?? null,
    settings.default_cta_button_text ?? null,
    settings.default_cta_url ?? null,
  ]);
}

// ============================================================================
// ARTICLES CRUD
// ============================================================================

export async function getArticles(options?: {
  status?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ articles: Article[]; total: number }> {
  let whereSql = "1=1";
  const params: any[] = [];

  if (options?.status && options.status !== "all") {
    whereSql += " AND a.status = ?";
    params.push(options.status);
  }

  if (options?.category && options.category !== "all" && options.category !== "All") {
    whereSql += " AND a.category = ?";
    params.push(options.category);
  }

  if (options?.search && options.search.trim() !== "") {
    whereSql += " AND (a.title LIKE ? OR a.summary LIKE ?)";
    params.push(`%${options.search}%`, `%${options.search}%`);
  }

  const countRows = await queryDb<any>(`SELECT COUNT(*) as count FROM articles a WHERE ${whereSql}`, params);
  const total = countRows[0]?.count || 0;

  const limit = options?.limit || 50;
  const offset = options?.offset || 0;

  const rows = await queryDb<any>(`
    SELECT a.*
    FROM articles a
    WHERE ${whereSql}
    ORDER BY COALESCE(a.published_at, a.created_at) DESC
    LIMIT ? OFFSET ?
  `, [...params, limit, offset]);

  return { articles: rows, total };
}

export async function getArticleById(id: number): Promise<Article | null> {
  const rows = await queryDb<any>("SELECT * FROM articles WHERE id = ? LIMIT 1", [id]);
  if (rows.length === 0) return null;
  const article = rows[0];

  const faqs = await queryDb<ArticleFaqItem>(
    "SELECT id, question, answer, order_index FROM article_faqs WHERE article_id = ? ORDER BY order_index ASC",
    [id]
  );
  const internal_links = await queryDb<ArticleInternalLinkItem>(
    "SELECT id, anchor_text, target_url, service_slug FROM article_internal_links WHERE article_id = ? ORDER BY id ASC",
    [id]
  );
  const translations = await queryDb<any>(
    "SELECT * FROM article_translations WHERE article_id = ?",
    [id]
  );

  return {
    ...article,
    faqs,
    internal_links,
    translations,
  };
}

export async function getArticleBySlug(slug: string, locale: "en" | "hi" | "gu" = "en"): Promise<Article | null> {
  const rows = await queryDb<any>("SELECT * FROM articles WHERE slug = ? LIMIT 1", [slug]);
  if (rows.length === 0) return null;
  const article = rows[0];

  const faqs = await queryDb<ArticleFaqItem>(
    "SELECT id, question, answer, order_index FROM article_faqs WHERE article_id = ? ORDER BY order_index ASC",
    [article.id]
  );
  const internal_links = await queryDb<ArticleInternalLinkItem>(
    "SELECT id, anchor_text, target_url, service_slug FROM article_internal_links WHERE article_id = ? ORDER BY id ASC",
    [article.id]
  );

  // If localized request, check for translation override
  if (locale !== "en") {
    const trans = await queryDb<any>(
      "SELECT * FROM article_translations WHERE article_id = ? AND locale = ? LIMIT 1",
      [article.id, locale]
    );
    if (trans.length > 0) {
      article.title = trans[0].title;
      article.summary = trans[0].summary;
      article.content = trans[0].content;
    }
  }

  return {
    ...article,
    faqs,
    internal_links,
  };
}

export async function createArticle(input: ArticleInput & { published_at?: string | null }): Promise<number> {
  const result: any = await executeDb(`
    INSERT INTO articles (
      slug, title, summary, content, topic_id, category, read_time,
      cover_image, cover_image_alt, author_name, author_role,
      reviewed_by, reviewer_role, status, rejection_reason,
      scheduled_at, published_at, primary_service_slug, target_audience
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?
    )
  `, [
    input.slug,
    input.title,
    input.summary,
    input.content,
    input.topic_id || null,
    input.category,
    input.read_time || "6 min read",
    input.cover_image,
    input.cover_image_alt || "Technical Architecture Visual",
    input.author_name || "Xpert Web Solution Research Team",
    input.author_role || "Senior Technical Architect",
    input.reviewed_by || "Devsinh Vaghela",
    input.reviewer_role || "Founder & Project Lead",
    input.status || "draft",
    input.rejection_reason || null,
    formatMySqlDateTime(input.scheduled_at),
    formatMySqlDateTime(input.published_at || (input.status === "published" ? new Date().toISOString() : null)),
    input.primary_service_slug || null,
    input.target_audience || null,
  ]);

  const articleId = result.insertId;

  // Insert FAQs if provided
  if (input.faqs && input.faqs.length > 0) {
    for (let i = 0; i < input.faqs.length; i++) {
      const f = input.faqs[i];
      await executeDb(`
        INSERT INTO article_faqs (article_id, question, answer, order_index)
        VALUES (?, ?, ?, ?)
      `, [articleId, f.question, f.answer, i]);
    }
  }

  // Insert Internal Links if provided
  if (input.internal_links && input.internal_links.length > 0) {
    for (const link of input.internal_links) {
      await executeDb(`
        INSERT INTO article_internal_links (article_id, anchor_text, target_url, service_slug)
        VALUES (?, ?, ?, ?)
      `, [articleId, link.anchor_text, link.target_url, link.service_slug || null]);
    }
  }

  return articleId;
}

export async function updateArticle(
  id: number,
  updates: Partial<ArticleInput> & { status?: ArticleStatus; published_at?: string | null }
): Promise<void> {
  const current = await getArticleById(id);
  if (!current) throw new Error(`Article #${id} not found`);

  await executeDb(`
    UPDATE articles SET
      slug = COALESCE(?, slug),
      title = COALESCE(?, title),
      summary = COALESCE(?, summary),
      content = COALESCE(?, content),
      category = COALESCE(?, category),
      read_time = COALESCE(?, read_time),
      cover_image = COALESCE(?, cover_image),
      cover_image_alt = COALESCE(?, cover_image_alt),
      author_name = COALESCE(?, author_name),
      author_role = COALESCE(?, author_role),
      reviewed_by = COALESCE(?, reviewed_by),
      reviewer_role = COALESCE(?, reviewer_role),
      status = COALESCE(?, status),
      rejection_reason = ?,
      scheduled_at = ?,
      published_at = ?,
      primary_service_slug = COALESCE(?, primary_service_slug),
      target_audience = COALESCE(?, target_audience),
      updated_at = NOW()
    WHERE id = ?
  `, [
    updates.slug ?? null,
    updates.title ?? null,
    updates.summary ?? null,
    updates.content ?? null,
    updates.category ?? null,
    updates.read_time ?? null,
    updates.cover_image ?? null,
    updates.cover_image_alt ?? null,
    updates.author_name ?? null,
    updates.author_role ?? null,
    updates.reviewed_by ?? null,
    updates.reviewer_role ?? null,
    updates.status ?? null,
    updates.rejection_reason !== undefined ? (updates.rejection_reason ?? null) : (current.rejection_reason ?? null),
    formatMySqlDateTime(updates.scheduled_at !== undefined ? updates.scheduled_at : current.scheduled_at),
    formatMySqlDateTime(updates.published_at !== undefined ? updates.published_at : current.published_at),
    updates.primary_service_slug ?? null,
    updates.target_audience ?? null,
    id,
  ]);

  // Update FAQs if explicitly provided
  if (updates.faqs !== undefined) {
    await executeDb("DELETE FROM article_faqs WHERE article_id = ?", [id]);
    for (let i = 0; i < updates.faqs.length; i++) {
      const f = updates.faqs[i];
      await executeDb(`
        INSERT INTO article_faqs (article_id, question, answer, order_index)
        VALUES (?, ?, ?, ?)
      `, [id, f.question, f.answer, i]);
    }
  }

  // Update Internal Links if explicitly provided
  if (updates.internal_links !== undefined) {
    await executeDb("DELETE FROM article_internal_links WHERE article_id = ?", [id]);
    for (const link of updates.internal_links) {
      await executeDb(`
        INSERT INTO article_internal_links (article_id, anchor_text, target_url, service_slug)
        VALUES (?, ?, ?, ?)
      `, [id, link.anchor_text, link.target_url, link.service_slug || null]);
    }
  }
}

export async function deleteArticle(id: number): Promise<void> {
  await executeDb("DELETE FROM articles WHERE id = ?", [id]);
}

export async function incrementArticleViews(slug: string): Promise<void> {
  await executeDb("UPDATE articles SET views_count = views_count + 1 WHERE slug = ?", [slug]);
}

export async function getEditorialStats(): Promise<{
  total_articles: number;
  published_articles: number;
  pending_review_articles: number;
  draft_articles: number;
  scheduled_articles: number;
  total_views: number;
}> {
  const rows = await queryDb<any>(`
    SELECT
      COUNT(*) as total_articles,
      SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_articles,
      SUM(CASE WHEN status = 'pending_review' THEN 1 ELSE 0 END) as pending_review_articles,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as draft_articles,
      SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) as scheduled_articles,
      COALESCE(SUM(views_count), 0) as total_views
    FROM articles
  `);

  const r = rows[0] || {};
  return {
    total_articles: Number(r.total_articles || 0),
    published_articles: Number(r.published_articles || 0),
    pending_review_articles: Number(r.pending_review_articles || 0),
    draft_articles: Number(r.draft_articles || 0),
    scheduled_articles: Number(r.scheduled_articles || 0),
    total_views: Number(r.total_views || 0),
  };
}
