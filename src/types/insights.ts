import { z } from "zod";

export type ArticleStatus =
  | "draft"
  | "pending_review"
  | "approved"
  | "scheduled"
  | "published"
  | "rejected";

export type ArticleLocale = "en" | "hi" | "gu";

export interface ArticleFaqItem {
  id?: number;
  question: string;
  answer: string;
  order_index?: number;
}

export interface ArticleInternalLinkItem {
  id?: number;
  anchor_text: string;
  target_url: string;
  service_slug?: string | null;
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string; // Longform markdown or HTML
  topic_id: number | null;
  category: string;
  read_time: string;
  cover_image: string;
  cover_image_alt: string;
  author_name: string;
  author_role: string;
  reviewed_by: string;
  reviewer_role: string;
  status: ArticleStatus;
  rejection_reason: string | null;
  scheduled_at: string | null;
  published_at: string | null;
  primary_service_slug: string | null;
  target_audience: string | null;
  views_count: number;
  created_at: string;
  updated_at: string;
  faqs?: ArticleFaqItem[];
  internal_links?: ArticleInternalLinkItem[];
  translations?: ArticleTranslation[];
}

export interface ArticleTranslation {
  id: number;
  article_id: number;
  locale: ArticleLocale;
  title: string;
  summary: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface ArticleAiDraft {
  id: number;
  topic_id: number | null;
  topic_title: string;
  category: string;
  raw_prompt: string | null;
  generated_outline: Record<string, any> | null;
  generated_sections: Record<string, any> | null;
  status: "generating" | "completed" | "failed";
  created_at: string;
}

export interface ArticleSettings {
  id: number;
  weekly_cadence: number;
  default_reviewer: string;
  require_editorial_approval: boolean;
  auto_generate_drafts: boolean;
  enable_hi_translation: boolean;
  enable_gu_translation: boolean;
  default_cta_title: string;
  default_cta_description: string;
  default_cta_button_text: string;
  default_cta_url: string;
  updated_at: string;
}

export const ArticleSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  slug: z.string().min(3, "Slug is required").regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens"),
  summary: z.string().min(20, "Summary must be at least 20 characters"),
  content: z.string().min(50, "Article content must be at least 50 characters"),
  topic_id: z.number().optional().nullable(),
  category: z.string().min(2, "Category is required"),
  read_time: z.string().default("6 min read"),
  cover_image: z.string().default("/img/insights/agentic-ai.svg"),
  cover_image_alt: z.string().default("Technical architecture diagram"),
  author_name: z.string().default("Xpert Web Solution Research Team"),
  author_role: z.string().default("Senior Technical Architect"),
  reviewed_by: z.string().default("Devsinh Vaghela"),
  reviewer_role: z.string().default("Founder & Project Lead"),
  status: z.enum(["draft", "pending_review", "approved", "scheduled", "published", "rejected"]).default("draft"),
  rejection_reason: z.string().optional().nullable(),
  scheduled_at: z.string().optional().nullable(),
  primary_service_slug: z.string().optional().nullable(),
  target_audience: z.string().optional().nullable(),
  faqs: z.array(z.object({
    question: z.string().min(5),
    answer: z.string().min(10),
  })).optional(),
  internal_links: z.array(z.object({
    anchor_text: z.string().min(2),
    target_url: z.string().min(1),
    service_slug: z.string().optional().nullable(),
  })).optional(),
});

export type ArticleInput = z.infer<typeof ArticleSchema>;

export interface GenerateArticleOptions {
  topicId?: number;
  customTopicTitle?: string;
  category?: string;
  targetAudience?: string;
  industryFocus?: "general" | "healthcare_pharmacy" | "manufacturing" | "retail" | "finance" | "logistics";
  targetServiceSlug?: string;
  includeCodeSnippet?: boolean;
  generateCoverImage?: boolean;
}

export interface GeneratedArticleData {
  title: string;
  slug: string;
  summary: string;
  content: string; // Structured Markdown
  category: string;
  read_time: string;
  target_audience: string;
  primary_service_slug: string | null;
  reviewed_by: string;
  reviewer_role: string;
  cover_image: string;
  cover_image_alt: string;
  faqs: Array<{ question: string; answer: string }>;
  internal_links: Array<{ anchor_text: string; target_url: string; service_slug?: string | null }>;
}
