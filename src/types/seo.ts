import { z } from "zod";

// =========================================================================
// SEO & ORGANIC GROWTH - SEPARATE DATA TYPES & ZOD SCHEMAS
// =========================================================================

export type SearchIntent = "informational" | "commercial" | "transactional" | "navigational";
export type KeywordStatus = "active" | "tracking" | "ranking" | "paused";
export type AuditSeverity = "critical" | "warning" | "recommendation" | "passed";
export type RedirectStatus = 301 | 302;

export interface SeoPageRecord {
  id: number;
  page_key: string;
  locale: string;
  path: string;
  meta_title: string;
  meta_description: string;
  canonical_url: string | null;
  focus_keyword: string | null;
  secondary_keywords: string[] | null;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  twitter_card: string | null;
  robots_index: boolean;
  robots_follow: boolean;
  schema_type: string;
  custom_schema: any | null;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export const SeoPageSchema = z.object({
  page_key: z.string().min(1, "Page key is required"),
  locale: z.enum(["en", "hi", "gu"]).default("en"),
  path: z.string().min(1, "Path is required"),
  meta_title: z.string().min(5, "Meta title must be at least 5 characters").max(70, "Keep title under 70 characters for SERP display"),
  meta_description: z.string().min(20, "Meta description must be at least 20 characters").max(160, "Keep description under 160 characters for SERP display"),
  canonical_url: z.string().url("Must be a valid URL").optional().nullable(),
  focus_keyword: z.string().optional().nullable(),
  secondary_keywords: z.array(z.string()).optional().nullable(),
  og_title: z.string().optional().nullable(),
  og_description: z.string().optional().nullable(),
  og_image: z.string().optional().nullable(),
  twitter_card: z.string().default("summary_large_image"),
  robots_index: z.boolean().default(true),
  robots_follow: z.boolean().default(true),
  schema_type: z.string().default("WebPage"),
  custom_schema: z.any().optional().nullable(),
  is_published: z.boolean().default(true),
});

export interface SeoKeywordRecord {
  id: number;
  keyword: string;
  search_intent: SearchIntent;
  target_country: string;
  target_language: string;
  target_page: string | null;
  priority: number;
  status: KeywordStatus;
  notes: string | null;
  last_reviewed_at: string;
  created_at: string;
  updated_at: string;
}

export const SeoKeywordSchema = z.object({
  keyword: z.string().min(2, "Keyword must be at least 2 characters"),
  search_intent: z.enum(["informational", "commercial", "transactional", "navigational"]).default("commercial"),
  target_country: z.string().default("IN"),
  target_language: z.string().default("en"),
  target_page: z.string().optional().nullable(),
  priority: z.number().int().min(1).max(5).default(1),
  status: z.enum(["active", "tracking", "ranking", "paused"]).default("active"),
  notes: z.string().optional().nullable(),
});

export interface SeoRedirectRecord {
  id: number;
  source_url: string;
  destination_url: string;
  http_status: RedirectStatus;
  is_active: boolean;
  hit_count: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export const SeoRedirectSchema = z.object({
  source_url: z.string().min(1, "Source URL is required").regex(/^\//, "Source URL must start with '/'"),
  destination_url: z.string().min(1, "Destination URL is required"),
  http_status: z.union([z.literal(301), z.literal(302)]).default(301),
  is_active: z.boolean().default(true),
  notes: z.string().optional().nullable(),
});

export interface SeoAuditRun {
  id: number;
  run_timestamp: string;
  total_pages_checked: number;
  passed_checks: number;
  warnings_count: number;
  critical_count: number;
  score: number;
  audit_summary: Record<string, any>;
}

export interface SeoAuditIssue {
  id: number;
  run_id: number;
  page_url: string;
  issue_type: string;
  severity: AuditSeverity;
  description: string;
  recommendation: string | null;
  created_at: string;
}

export interface SeoIntegrationRecord {
  id: number;
  provider: "google_search_console" | "google_analytics_4";
  property_id: string | null;
  property_name: string | null;
  client_id: string | null;
  is_connected: boolean;
  last_synced_at: string | null;
  sync_status: string;
  last_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface SeoConversionEvent {
  id: number;
  event_name: string;
  page_path: string;
  traffic_source: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  payload: any | null;
  created_at: string;
}

export interface SeoRobotsConfig {
  allow: string[];
  disallow: string[];
  crawlDelay?: number;
  sitemapUrl: string;
  customRules?: string;
  isStaging?: boolean;
}

export interface SeoSitemapEntry {
  url: string;
  lastModified?: string | Date;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  locale?: string;
  alternates?: {
    languages?: Record<string, string>;
  };
}
